import type { Query } from "./importer";
export async function catalogStatus(db: Query, origin: string, cdn: string) {
  const { rows } = await db.query(
    `select w.path,w.state,
    s.head is not null and locate($1,s.head)>0
      and not regexp_like(concat(s.head,s.body),'https?://(localhost|127[.]0[.]0[.]1):','i')
      and (coalesce(json_unquote(json_extract(p.data,'$.cover')),'')='' or locate(concat($2,'/'),s.head)>0) as valid
    from wordpress_imports w left join published p on p.id=w.post
    left join snapshots s on s.post=p.id and s.version=p.live`,
    [origin, cdn],
  );
  return {
    paths: new Set(
      rows.filter((r) => r.valid && r.state === "imported").map((r) => r.path),
    ),
    pending: rows.filter((r) => !r.valid || r.state !== "imported").length,
    total: rows.length,
  };
}
