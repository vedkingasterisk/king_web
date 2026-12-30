// Produce private, single-use import files for a NEW Hostinger staging database.
// No remote connections or writes to either source. Never export credentials or sessions.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { parseEnv } from "node:util";
import { resolve, relative } from "node:path";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import mysql from "mysql2/promise";
import { lab } from "../server/mysql.ts";
import { render, mediaIds } from "../server/render.ts";

const base = resolve(process.env.MIGRATION_PRIVATE || ".");
const dest = resolve(base, "hostinger", "preflight");
assert(!dest.startsWith(process.cwd() + "/"));
const target = process.env.STAGING_DB;
assert(/^u[0-9]+_kastage$/.test(target));
const origin = parseEnv(readFileSync(base + "/hostinger/preview.env","utf8")).ORIGIN;
assert(/^https:\/\/[a-z0-9-]+\.hostingersite\.com$/.test(origin));
const cdn = origin + "/site-media";
process.umask(0o077);
mkdirSync(dest, {recursive:true});
const hash = input => createHash("sha256").update(input).digest("hex");
const guard = "USE `" + target + "`;\nSET NAMES utf8mb4;\nSET time_zone='+00:00';\n";
const ddl = readFileSync("migration/schema.sql","utf8")
 .replaceAll("utf8mb4_0900_bin","utf8mb4_nopad_bin")
 .replace(/DEFAULT \(LOWER\(CONCAT\(HEX\(RANDOM_BYTES.*$/gm, "DEFAULT (UUID_v4()),")
 .replace(/UNIQUE KEY current_address .*/, "article_post CHAR(36) CHARACTER SET ascii COLLATE ascii_bin GENERATED ALWAYS AS (CASE WHEN kind='article' THEN RTRIM(post) ELSE NULL END) PERSISTENT, UNIQUE KEY current_address (article_post),");
assert(!ddl.includes("RANDOM_BYTES")&&ddl.includes("article_post"));
const objects = `CREATE TABLE site_objects (
 object_key VARCHAR(700) CHARACTER SET utf8mb4 COLLATE utf8mb4_nopad_bin PRIMARY KEY,
 mime VARCHAR(130) NOT NULL, bytes INT UNSIGNED NOT NULL, checksum CHAR(64) CHARACTER SET ascii NOT NULL,
 is_public BOOLEAN NOT NULL DEFAULT 0, content LONGBLOB NOT NULL,
 CHECK (bytes=OCTET_LENGTH(content)), CHECK (is_public in (0,1))
) ENGINE=InnoDB;\n`;
writeFileSync(dest+"/01-schema.sql",guard+ddl+"\n"+objects);
if (process.argv.includes("--schema-only")) process.exit(0);
const wp = base+"/work/wp-preview";
const live = JSON.parse(readFileSync(dest+"/live-index.json"));
assert(!live.changed.length&&!live.removed.length&&!live.fresh.length);
const source = JSON.parse(readFileSync(wp+"/posts.json"));
const index = new Map(source.map(p=>[p.id,p]));
assert.equal(index.size,live.total);
for (const item of live.all) {
 const p=index.get(item.id);
 assert.equal(p.link,item.link); assert.equal(p.modified_gmt,item.modified_gmt);
}
async function readTables(label,names) {
 const settings=parseEnv(readFileSync(base+"/work/"+label+".env","utf8"));
 assert.equal(settings.MYSQL_DATABASE,"ka_"+label);
 const conn=await mysql.createConnection({...lab(settings),dateStrings:true,charset:"utf8mb4_bin"});
 try {
   await conn.query("SET time_zone='+00:00'");
   await conn.query("START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY");
   const output={};
   for (const name of names) output[name]=(await conn.query("SELECT * FROM `"+name+"`"))[0];
   return output;
 } finally { await conn.rollback();await conn.end() }
}
const main=await readTables("current",["sections","section_history","migrations","paths"]);
const data=await readTables("preview",["posts","paths","revisions","snapshots","media","variants","media_refs","terms","post_terms","wordpress_imports","wordpress_redirects"]);
for (const item of main.paths.filter(x=>x.kind==="static")) {
 if (!data.paths.some(p=>p.path===item.path)) data.paths.push(item);
}
delete main.paths;
assert(main.section_history.every(x=>!x.editor));
assert(data.posts.every(x=>!x.creator&&x.status==="published"&&x.live===1));
assert(data.revisions.every(x=>!x.editor));
assert(data.media.every(x=>!x.owner&&x.state==="ready"));
const imports=data.wordpress_imports, published=imports.filter(p=>p.state==="imported"),held=imports.filter(p=>p.state==="review");
assert.equal(imports.length,live.total);
assert.equal(new Set(imports.map(p=>p.wp_id)).size,live.total);
assert.equal(published.length,data.posts.length);
assert.equal(held.length+published.length,live.total);
for(const r of imports){
 const p=index.get(Number(r.wp_id));
 assert.equal(new URL(p.link).pathname,r.path);
 assert.equal(JSON.parse(r.source).content.rendered,p.content.rendered);
}
const assets=Object.fromEntries(data.media.map(m=>[m.id,{...m,files:data.variants.filter(v=>v.media===m.id)}]));
const released=new Set();
for (const row of data.snapshots) {
 const p=data.posts.find(p=>p.id===row.post);
 const source=index.get(Number(published.find(w=>w.post===p.id).wp_id));
 const a=JSON.parse(data.revisions.find(r=>r.post===p.id&&r.version===p.live).data);
 for(const id of mediaIds(a)){assert(assets[id]?.files.length);released.add(id)}
 const out=render(a,assets,false,new Date(source.date_gmt+'Z'),new Date(source.modified_gmt+'Z'),source.date.slice(0,10),{origin,cdn});
 assert.equal(out.html,row.body.replaceAll("/wp-preview-media/",cdn+"/"));
 assert(out.head.includes('href="'+origin+new URL(source.link).pathname+'"'));
 assert(!out.html.includes('/wp-preview-media/'));
 row.head=out.head;row.body=out.html;
}
const q=s=>"`"+s+"`";
const val=v=>v==null?"NULL":typeof v==="number"?String(v):"FROM_BASE64('"+Buffer.from(String(v)).toString("base64")+"')";
let text=guard+"START TRANSACTION;\n";
const counts={};
for(const [table,rows] of Object.entries({...main,...data})){
 counts[table]=rows.length;
 if(!rows.length)continue;
 const cols=Object.keys(rows[0]);
 const prefix="INSERT INTO "+q(table)+" ("+cols.map(q).join(",")+") VALUES ";
 let batch=[];
 for (const r of rows){
   batch.push("("+cols.map(c=>val(table==="posts"&&c==="live"?null:r[c])).join(",")+")");
   if(batch.length>=40||r===rows.at(-1)){text+=prefix+batch.join(",\n")+";\n";batch=[]}
 }
}
text+="UPDATE posts p JOIN wordpress_imports w ON w.post=p.id JOIN snapshots s ON s.post=p.id AND s.version=1 SET p.live=1 WHERE p.live IS NULL AND w.state='imported';\nCOMMIT;\n";
writeFileSync(dest+"/02-content.sql.gz",gzipSync(text));
console.log(counts,{held:held.length,rendered:published.length});
const manifest=[];
let batch=[],size=0,part=3;
function flush(){
 if(!batch.length)return;
 const file=String(part++).padStart(2,"0")+"-media.sql.gz";
 const sql=guard+"START TRANSACTION;\n"+batch.join("\n")+"\nCOMMIT;\n";
 writeFileSync(dest+"/"+file,gzipSync(sql,{level:2}));console.log(file,batch.length,size);
 batch=[];size=0;
}
function add(key,mime,file,pub,bytes,checksum){
 const b=readFileSync(file),digest=hash(b);
 if(bytes)assert.equal(b.length,Number(bytes));if(checksum)assert.equal(digest,checksum);
 if(size+b.length>42*1024*1024)flush();
 manifest.push({key,mime,bytes:b.length,sha256:digest,pub,part});
 batch.push("INSERT INTO site_objects (object_key,mime,bytes,checksum,is_public,content) VALUES ("+[val(key),val(mime),b.length,val(digest),Number(pub),"FROM_BASE64('"+b.toString("base64")+"')"].join(",")+");");
 size+=b.length;
}
for(const v of data.variants){
 const m=assets[v.media];assert(/^[a-f0-9]{64}$/.test(m.name));
 assert(/^[\da-f-]+\/1-(image.webp|stream.mp4)$/.test(v.key));
 add(v.key,v.mime,wp+"/variants/"+m.name+"/"+v.key.split("/")[1],released.has(m.id),v.bytes);
}
flush();
for(const m of data.media)add("original/"+m.id+"/"+m.version,m.mime,wp+"/files/"+m.name,false,m.bytes,m.checksum);
flush();
const types={webp:"image/webp",png:"image/png",gif:"image/gif",jpg:"image/jpeg",jpeg:"image/jpeg",svg:"image/svg+xml",mp4:"video/mp4",pdf:"application/pdf",avif:"image/avif",webm:"video/webm"};
for(const f of readdirSync("public",{recursive:true,withFileTypes:true})){
 if(!f.isFile()||f.name.startsWith("."))continue;
 const file=resolve(f.parentPath,f.name),key=relative("public",file),mime=types[f.name.split(".").at(-1).toLowerCase()];
 assert(mime,key);
 add("site/"+key,mime,file,false);
}
flush();
assert.equal(new Set(manifest.map(v=>v.key)).size,manifest.length);
const info={target,origin,counts,held:held.map(x=>x.wp_id),published:published.length,objects:manifest.length,bytes:manifest.reduce((s,v)=>s+v.bytes,0),manifest};
writeFileSync(dest+"/manifest.json",JSON.stringify(info,null,2));
console.log({objects:info.objects,bytes:info.bytes});
