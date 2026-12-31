import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  ListPartsCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  CopyObjectCommand,
  AbortMultipartUploadCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  env,
  hosted,
  check,
  pool,
  rows,
  one,
  hash,
  enqueue,
  tx,
  log,
  prod,
  type Client,
} from "./core";
import { randomUUID,createHmac } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";
import { z } from "zod";
import type { FastifyInstance } from "fastify";
import {saveObject,loadObject,publishObject,deleteObject,dbStorageRoutes,uploadedParts} from "./db-storage";
import { guard } from "./security";
const Bucket = env.PRIVATE_BUCKET!,
  cdn = env.PUBLIC_BUCKET!,
  part = 8 * 1024 * 1024,
  max = 256 * 1024 * 1024;
export const s3 = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: "auto",
  forcePathStyle: true,
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
  credentials: { accessKeyId: env.S3_ACCESS!, secretAccessKey: env.S3_SECRET! },
});
if (env.S3_GATE && !prod)
  s3.middlewareStack.add(
    (next) => async (args) => {
      (args.request as any).headers["x-local-gate"] = env.S3_GATE;
      return next(args);
    },
    { step: "build" },
  );
export const put = (Key: string, Body: Buffer, ContentType: string) =>
  hosted ? saveObject(Key,Body,ContentType) : s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
export const remove = (Key: string) =>
  hosted ? deleteObject(Key) : s3.send(new DeleteObjectCommand({ Bucket, Key }));
export async function read(Key: string, limit = max) {
  if (hosted) return loadObject(Key,limit);
  const head = await s3.send(new HeadObjectCommand({ Bucket, Key }));
  check(
    head.ContentLength && head.ContentLength <= limit,
    "Size limit exceeded",
  );
  const r = await s3.send(
    new GetObjectCommand({ Bucket, Key, Range: "bytes=0-" + (limit - 1) }),
  );
  return Buffer.from(await r.Body!.transformToByteArray());
}
export const assetsFor = async (ids: string[], c: Client = pool) => {
  const list = await rows(
    "select m.id,m.alt,m.caption,m.focus,m.mime,json_arrayagg(json_object('media',v.media,'key',v.key,'width',v.width,'height',v.height,'bytes',v.bytes,'mime',v.mime,'version',v.version)) files from media m join variants v on v.media=m.id and v.version=m.version where m.id in (select item from json_table($1,'$[*]' columns(item char(36) path '$')) j) and m.state='ready' group by m.id,m.alt,m.caption,m.focus,m.mime",
    [ids],
    c,
  );
  return Object.fromEntries(list.map((m) => [m.id, m]));
};
export async function release(assets: Record<string, any>) {
  for (const m of Object.values(assets))
    for (const v of m.files)
      if(hosted) await publishObject(v.key);
      else await s3.send(
        new CopyObjectCommand({
          Bucket: cdn,
          Key: v.key,
          CopySource: Bucket + "/" + v.key,
          ContentType: v.mime,
          CacheControl: "public,max-age=31536000,immutable",
          MetadataDirective: "REPLACE",
        }),
      );
}
export async function processFile(id: string) {
  const m = await one(
    "select * from media where id=$1 and state='processing'",
    [id],
  );
  if (!m) return;
  const bytes = await read("staging/" + id, +m.bytes);
  check(bytes.length === +m.bytes, "Upload incomplete");
  const { mime } = (await fileTypeFromBuffer(bytes)) || {};
  check(
    mime &&
      [
        "image/webp",
        "image/png",
        "image/jpeg",
        "image/avif",
        "video/mp4",
      ].includes(mime),
    "Unsupported file signature",
  );
  const folder = await mkdtemp(tmpdir() + "/king-");
  const files: any[] = [];
  async function variant(
    name: string,
    data: Buffer,
    mime: string,
    width: number,
    height: number,
  ) {
    const key = id + "/" + m.version + "-" + name;
    await put(key, data, mime);
    files.push([id, m.version, key, width, height, data.length, mime]);
  }
  try {
    let image = bytes,
      duration: number | undefined;
    if (mime === "video/mp4" || env.SCANNER)
      await writeFile(folder + "/input", bytes);
    if (prod) check(env.SCANNER, "Scanner configuration required", 503);
    if (env.SCANNER)
      await promisify(execFile)(env.SCANNER, [folder + "/input"], {
        timeout: 60000,
      });
    if (mime === "video/mp4") {
      const ff = async (args: string[]) =>
        promisify(execFile)(
          env.FFMPEG || "ffmpeg",
          ["-nostdin", "-protocol_whitelist", "file", "-threads", "2", ...args],
          { timeout: 240000 },
        );
      const { stderr } = await ff([
        "-f",
        "mov",
        "-i",
        folder + "/input",
        "-map",
        "0:v:0",
        "-map",
        "0:a:0?",
        "-vf",
        "scale=min(1920\\,iw):-2",
        "-threads",
        "2",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-movflags",
        "+faststart",
        folder + "/web.mp4",
      ]);
      const time = stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
      check(time, "Unknown duration");
      duration = +time[1] * 3600 + +time[2] * 60 + +time[3];
      await ff([
        "-i",
        folder + "/web.mp4",
        "-frames:v",
        "1",
        folder + "/poster.png",
      ]);
      image = await readFile(folder + "/poster.png");
    }
    const pipeline = sharp(image, {
      limitInputPixels: 40000000,
      failOn: "error",
    }).rotate();
    const meta = await pipeline.metadata(),
      width = meta.autoOrient?.width || meta.width,
      height = meta.autoOrient?.height || meta.height;
    if (duration)
      await variant(
        "stream.mp4",
        await readFile(folder + "/web.mp4"),
        mime,
        width,
        height,
      );
    for (const w of new Set(
      [360, 768, 1280, 1920].map((w) => Math.min(w, width)),
    )) {
      const { data, info } = await pipeline
        .clone()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer({ resolveWithObject: true });
      await variant(w + ".webp", data, "image/webp", info.width, info.height);
    }
    await put("original/" + id + "/" + m.version, bytes, mime);
    await tx(async (c) => {
      for (const f of files)
        await c.query(
          "insert into variants values($1,$2,$3,$4,$5,$6,$7) /* deduplicate */",
          f,
        );
      await c.query(
        "update media set state='ready',checksum=$2,width=$3,height=$4,mime=$5,duration=$6,failure=null where id=$1 and state='processing'",
        [id, hash(bytes), width, height, mime, duration],
      );
    });
    await remove("staging/" + id);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
const meta = z.object({
  alt: z.string().max(350),
  caption: z.string().max(600).default(""),
  focus: z.int().min(0).max(100).default(50),
});
export function mediaRoutes(app: FastifyInstance) {
  if(hosted) dbStorageRoutes(app);
  app.get("/api/v1/media", async (req) => {
    await guard(req);
    const fields = `(select count(distinct post) from media_refs r where r.media=m.id) uses,
      (select group_concat(distinct collection separator ', ') from source_refs where source=m.source) collections,
      (select substring_index(substring_index(variants.key,'/',2),'/',-1) from variants
        where media=m.id and version=m.version and mime='image/webp' order by width limit 1) thumb`;
    const order = " order by m.created desc,m.id desc";
    if ((req.query as any).view !== "library")
      return rows("select m.*, " + fields + " from media m" + order);
    const { q, state, cursor } = z.object({
      q: z.string().max(1000).default(""),
      state: z.string().max(48).default(""),
      cursor: z.string().regex(/^(?:\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\.\d{6})?\|[a-f0-9-]{36}$/i).optional(),
    }).parse(req.query);
    const [created, id] = cursor?.split("|") ?? [];
    const args = [q.toLowerCase(), state, created, id];
    const where = " from media m where 1=1" +
      (state === "unused" ? " and m.state='ready' and not exists(select 1 from media_refs where media=m.id) and not exists(select 1 from source_refs where source=m.source)"
        : state ? " and m.state=$2" : "") +
      (q ? " and locate($1,lower(concat(m.name,' ',coalesce(m.alt,'null'))) collate utf8mb4_bin)>0" : "");
    const after = !cursor ? "" : created
      ? " and (m.created<$3 or (m.created=$3 and m.id<$4) or m.created is null)"
      : " and m.created is null and m.id<$4";
    const totals = await one("select count(*) total,coalesce(sum(m.bytes),0) bytes," +
      "exists(select 1 from media where state='processing') processing" + where, args);
    const items = await rows(
      "select m.id,m.source,m.name,m.mime,m.width,m.height,m.alt,m.caption,m.focus,m.state,m.failure,m.version," +
      "concat(coalesce(date_format(m.created,'%Y-%m-%d %H:%i:%s.%f'),''),'|',m.id) cursorKey," +
      fields + where + after + order + " limit 25", args);
    const next = items.length > 24 ? items[23].cursorKey : null;
    return { ...totals, items: items.slice(0, 24), next };
  });
  app.post("/api/v1/media", async (req) => {
    const u = await guard(req),
      b = meta
        .extend({
          name: z.string().min(1).max(200).regex(/^[^/\\\p{Cc}]+$/u, "Use a file name without directories"),
          supersedes: z.uuid().optional(),
          bytes: z.int().positive().max(max),
        })
        .parse(req.body);
    const old = b.supersedes
      ? await one(
          "select version,owner from media where id=$1 and state='ready'",
          [b.supersedes],
        )
      : null;
    if (b.supersedes)
      check(
        old && (old.owner === u.id || ["owner", "admin"].includes(u.role)),
        "Permission denied",
        403,
      );
    const id=randomUUID(); await pool.query(
      "insert into media(id,owner,name,alt,bytes,caption,focus,supersedes,version) values($9,$1,$2,$3,$4,$5,$6,$7,$8)",
      [
        u.id,
        b.name,
        b.alt,
        b.bytes,
        b.caption,
        b.focus,
        b.supersedes,
        (old?.version || 0) + 1,id,
      ],
    );
    return { id };
  });
  app.post("/api/v1/media/:id", async (req) => {
    const u = await guard(req),
      id = z.uuid().parse((req.params as any).id);
    const { action, uploadId } = z
      .object({
        action: z.enum([
          "sign",
          "complete",
          "trash",
          "restore",
          "metadata",
          "retry",
          "cancel",
        ]),
        uploadId: z.string().max(500).optional(),
      })
      .parse(req.body);
    return tx(async (c) => {
      const m = await one(
        "select * from media where id=$1 for update",
        [id],
        c,
      );
      check(
        m &&
          (!m.source || action === "metadata") &&
          (m.owner === u.id || ["owner", "admin"].includes(u.role)),
        "Permission denied",
        403,
      );
      const Key = "staging/" + id,
        bytes = +m.bytes;
      if (action === "metadata") {
        const b = meta.parse(req.body);
        await c.query(
          "update media set alt=$2,caption=$3,focus=$4 where id=$1",
          [id, b.alt, b.caption, b.focus],
        );
      } else if (action === "trash" || action === "restore") {
        check(
          m.state === (action === "trash" ? "ready" : "trash") &&
            !(await one("select 1 from media_refs where media=$1", [id], c)),
          "File in use or unavailable",
          409,
        );
        await c.query("update media set state=$2 where id=$1", [
          id,
          action === "trash" ? "trash" : "ready",
        ]);
      } else {
        check(
          ["staging", "failed"].includes(m.state),
          "Upload already processed",
          409,
        );
        let upload = uploadId,
          done: { ETag?: string; PartNumber?: number }[] = [];
        const localParts = env.S3_GATE && !prod && bytes > part;
        const partKeys = Array.from(
          { length: Math.ceil(bytes / part) },
          (_, i) => Key + "-" + (i + 1),
        );
        if (hosted) {
          check(!upload && m.owner===u.id,"Upload owner required",403);
          const result=await uploadedParts(c,id,bytes,action);
          if(result)return result;
        } else if (localParts) {
          check(!upload);
          if (action === "sign") {
            for (const [i, partKey] of partKeys.entries()) {
              const head = await s3
                .send(new HeadObjectCommand({ Bucket, Key: partKey }))
                .catch((e) => {
                  if (e.$metadata?.httpStatusCode !== 404) throw e;
                });
              if (head?.ContentLength === Math.min(part, bytes - i * part))
                done.push({ PartNumber: i + 1 });
            }
          } else if (action === "complete") {
            const blocks = [];
            for (const key of partKeys) blocks.push(await read(key, part));
            const body = Buffer.concat(blocks);
            check(body.length === bytes, "Incomplete upload");
            await put(Key, body, "application/octet-stream");
          }
          if (action === "complete" || action === "cancel")
            for (const key of partKeys) await remove(key);
        } else if (bytes > part && action !== "retry") {
          if (!upload) check(action === "sign", "Missing multipart upload ID");
          if (!upload)
            upload = (
              await s3.send(new CreateMultipartUploadCommand({ Bucket, Key }))
            ).UploadId;
          else
            done =
              (
                await s3.send(
                  new ListPartsCommand({ Bucket, Key, UploadId: upload }),
                )
              ).Parts || [];
        }
        if (action === "sign") {
          const urls = [];
          for (let i = 0; i < Math.ceil(bytes / part); i++) {
            const size = Math.min(part, bytes - i * part),
              number = i + 1;
            if (done.some((p) => p.PartNumber === number)) {
              urls.push(null);
              continue;
            }
            if (env.S3_GATE && !prod) {
              const path =
                  "/" + Bucket + "/" + (localParts ? partKeys[i] : Key),
                until = Date.now() + 600000,
                signature = createHmac("sha256", env.S3_GATE)
                  .update(
                    [
                      path,
                      until,
                      size,
                      upload ? number : undefined,
                      upload,
                    ].join("|"),
                  )
                  .digest("hex");
              urls.push(
                env.S3_ENDPOINT +
                  path +
                  "?" +
                  new URLSearchParams({
                    signature,
                    until: String(until),
                    size: String(size),
                    ...(upload
                      ? { uploadId: upload, partNumber: String(number) }
                      : {}),
                  }),
              );
            } else {
              const params = { Bucket, Key, ContentLength: size };
              urls.push(
                upload
                  ? await getSignedUrl(
                      s3,
                      new UploadPartCommand({
                        ...params,
                        UploadId: upload,
                        PartNumber: number,
                      }),
                      { expiresIn: 600 },
                    )
                  : await getSignedUrl(s3, new PutObjectCommand(params), {
                      expiresIn: 600,
                    }),
              );
            }
          }
          return { urls, uploadId: upload, part };
        }
        if (action === "cancel") {
          if (upload)
            await s3.send(
              new AbortMultipartUploadCommand({
                Bucket,
                Key,
                UploadId: upload,
              }),
            );
          else await remove(Key);
          await c.query("update media set state='cancelled' where id=$1", [id]);
        } else {
          if (upload && action !== "retry")
            await s3.send(
              new CompleteMultipartUploadCommand({
                Bucket,
                Key,
                UploadId: upload,
                MultipartUpload: {
                  Parts: done.map(({ ETag, PartNumber }) => ({
                    ETag,
                    PartNumber,
                  })),
                },
              }),
            );
          await c.query(
            "update media set state='processing',failure=null where id=$1",
            [id],
          );
          await enqueue(c, "media", { id });
        }
      }
      await log(c, u.id, "media " + action, id);
      return { id };
    });
  });
  app.get("/api/v1/media/:id", async (req, res) => {
    await guard(req);
    const id = z.uuid().parse((req.params as any).id);
    const item = await one(
      "select v.key from variants v join media m on m.id=v.media where v.media=$1 and m.state='ready' and v.version=m.version and v.mime='image/webp' order by v.width desc limit 1",
      [id],
    );
    check(item, "Unavailable media", 404);
    return res.redirect(
      "/api/v1/media/" + id + "/file/" + item.key.split("/")[1],
      302,
    );
  });
  app.get("/api/v1/media/:id/file/:file", async (req, res) => {
    await guard(req);
    const { id, file } = req.params as any;
    const v = await one(
      "select v.* from variants v join media m on m.id=v.media where m.id=$1 and v.key=$2 and m.state='ready'",
      [z.uuid().parse(id), id + "/" + file],
    );
    check(v, "Missing file", 404);
    return res.type(v.mime).send(Buffer.from(await read(v.key)));
  });
}
