import { check, hash, one, pool, tx, type Client } from "./core";
import { guard } from "./security";
import type { FastifyInstance } from "fastify";
import { z } from "zod";

export const partBytes = 4 * 1024 * 1024;
export function saveObject(key: string, content: Buffer, mime: string, c: Client = pool) {
  return c.query(
    "insert into site_objects(object_key,mime,bytes,checksum,content) values($1,$2,$3,$4,$5) on duplicate key update mime=$2,bytes=$3,checksum=$4,content=$5,is_public=0",
    [key,mime,content.length,hash(content),content]);
}
export async function loadObject(key: string, limit: number, c: Client = pool) {
  const row = await one("select content from site_objects where object_key=$1 and bytes<=$2",[key,limit],c);
  check(row, "Missing or oversized object",404);
  return row.content as Buffer;
}
export function deleteObject(key: string) {
  return pool.query("delete from site_objects where object_key=$1 and is_public=0",[key]);
}
export async function publishObject(key:string) {
  check(/^[a-f0-9-]{36}\/\d+-(image\.webp|\d+\.webp|stream\.mp4)$/.test(key),"Invalid public variant");
  await pool.query("update site_objects set is_public=1 where object_key=$1",[key]);
  check(await one("select 1 from site_objects where object_key=$1 and is_public=1",[key]),"Missing media");
}
export function dbStorageRoutes(app: FastifyInstance) {
  app.get("/site-media/:id/:file", async(req,res)=>{
    const {id,file} = req.params as {id:string,file:string};
    const key = z.uuid().parse(id)+"/"+file;
    const row = await one("select mime,bytes,checksum from site_objects where object_key=$1 and is_public=1",[key]);
    check(row && ["image/webp","video/mp4"].includes(row.mime),"Missing media",404);
    const etag = '"'+row.checksum+'"';
    res.type(row.mime).header("Cache-Control","public,max-age=31536000,immutable").header("ETag",etag).header("Accept-Ranges","bytes");
    if(req.headers["if-none-match"]===etag) return res.code(304).send();
    let start=0,end=row.bytes-1;
    if(req.headers.range){
      const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if(!range || (!range[1]&&!range[2])) return res.code(416).header("Content-Range","bytes */"+row.bytes).send();
      start=range[1]?Number(range[1]):Math.max(0,row.bytes-Number(range[2]));
      if(range[1]&&range[2]) end=Math.min(end,Number(range[2]));
      if(start>end) return res.code(416).header("Content-Range","bytes */"+row.bytes).send();
      res.code(206).header("Content-Range","bytes "+start+"-"+end+"/"+row.bytes);
    }
    const data=await one("select substring(content,$2,$3) chunk from site_objects where object_key=$1 and is_public=1 and checksum=$4",[key,start+1,end-start+1,row.checksum]);
    check(data,"Media changed",404);
    return res.send(data.chunk);
  });
  app.register(async scoped=>{
    scoped.addContentTypeParser("application/octet-stream",{parseAs:"buffer",bodyLimit:partBytes},(_req,body,done)=>done(null,body));
    scoped.put("/api/v1/uploads/:id/:piece",{bodyLimit:partBytes,preParsing:async (req,_res,payload)=>{await guard(req);return payload}},async(req,res)=>{
      const user=await guard(req);
      const {id,piece}=z.object({id:z.uuid(),piece:z.coerce.number().int().min(0).max(63)}).parse(req.params);
      const bytes=req.body;
      await tx(async c=>{
        const m=await one("select owner,state,bytes from media where id=$1 and source is null for update",[id],c);
        check(m && m.owner===user.id && ["staging","failed"].includes(m.state),"Invalid upload",403);
        check(Buffer.isBuffer(bytes) && bytes.length>0 && bytes.length===Math.min(partBytes,m.bytes-piece*partBytes),"Wrong upload size");
        await saveObject("part/"+id+"/"+piece,bytes,"application/octet-stream",c);
      });
      return res.code(204).send();
    });
  });
}
export async function uploadedParts(c:Client,id:string,bytes:number,action:string) {
  const prefix="part/"+id+"/";
  const keys=Array.from({length:Math.ceil(bytes/partBytes)},(_,i)=>prefix+i);
  if(action==="sign"){
    const done=(await c.query("select object_key from site_objects where object_key like $1",[prefix+"%"])).rows;
    return {part:partBytes,urls:keys.map((key,i)=>done.some(r=>r.object_key===key)?null:"/api/v1/uploads/"+id+"/"+i)};
  }
  if(action==="complete"){
    const parts:Buffer[]=[];
    for(const key of keys) parts.push(await loadObject(key,partBytes,c));
    const body=Buffer.concat(parts);
    check(body.length===bytes,"Incomplete upload");
    await saveObject("staging/"+id,body,"application/octet-stream",c);
  }
  if(action==="complete"||action==="cancel")await c.query("delete from site_objects where object_key like $1",[prefix+"%"]);
}
