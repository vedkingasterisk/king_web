import type { Query } from "./wordpress/importer";

export async function browse(db: Query, cdn: string, page: number, q = "", category = "", publishedCount?: number) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 20);
  const current = Math.min(100000, Math.max(1, Math.floor(page) || 1));
  const filtered = !!(words.length || category);
  const where = !filtered ? "from published p" : `from published p where ($1='' or exists(
        select 1 from post_terms pt join terms t on t.id=pt.term
        where pt.post=p.id and pt.version=p.live and t.kind='category' and t.name=$1))
      and not exists (select 1 from json_table($2,'$[*]' columns(word text path '$')) words
      where locate(words.word collate utf8mb4_bin,lower(concat_ws(' ',json_unquote(json_extract(p.data,'$.title')),json_unquote(json_extract(p.data,'$.excerpt')),json_unquote(json_extract(p.data,'$.category')),
          json_unquote(json_extract(p.data,'$.author')),json_unquote(json_extract(p.data,'$.tags')),json_unquote(json_extract(p.data,'$.additionalCategories')),
          regexp_replace(json_unquote(json_extract(p.data,'$.importedHtml')),'<[^>]*>',' '),json_extract(p.data,'$.doc.content'))))=0)`;
  const data = !filtered && publishedCount !== undefined
    ? {total: publishedCount, available: publishedCount} as Record<string, any>
    : (
    await db.query("select count(*) total," + (filtered ? "(select count(*) from published)" : "count(*)") + " available " + where, [
      category,
      words,
    ])
  ).rows[0];
  data.categories = (
    await db.query(`select distinct t.name from terms t join post_terms pt on pt.term=t.id
        join published p on p.id=pt.post and pt.version=p.live where t.kind='category' order by t.name`)
  ).rows.map((r) => r.name);
  const pages = Math.ceil(data.total / 6),
    selected = Math.max(1, Math.min(current, pages));
  data.posts = (
    await db.query(
      `select p.path url,json_unquote(json_extract(p.data,'$.title')) title,json_unquote(json_extract(p.data,'$.excerpt')) excerpt,
    coalesce(json_unquote(json_extract(p.data,'$.displayDate')),date_format(p.published,'%Y-%m-%d')) date,
    concat($3,'/',(select v.key from variants v where v.media=m.id and m.version=v.version and v.mime='image/webp' order by abs(v.width-768) limit 1)) image,m.alt
    from (select p.id,p.published ` +
        where +
        ` order by p.published desc,p.id limit 6 offset $4) subset
    join published p on p.id=subset.id
    left join media m on m.id=nullif(json_unquote(json_extract(p.data,'$.cover')),'')
    order by p.published desc,p.id`,
      [category, words, cdn, (selected - 1) * 6],
    )
  ).rows;
  return {
    posts: data.posts ?? [],
    total: data.total,
    available: data.available,
    categories: data.categories ?? [],
    pages,
    current: selected,
    start: (selected - 1) * 6,
    searching: !!(words.length || category),
  };
}

export async function related(db: Query, post: string) {
  return (
    await db.query(
      `select b.path,json_unquote(json_extract(b.data,'$.title')) as title
   from published a join published b on b.id<>a.id
   join post_terms x on x.post=a.id and x.version=a.live
   join post_terms y on y.post=b.id and y.version=b.live and y.term=x.term
   join terms t on t.id=x.term and t.kind in ('category','tag')
   where a.id=$1 group by b.path,json_unquote(json_extract(b.data,'$.title')),b.published
   order by count(*) desc,b.published desc,b.path limit 3`,
      [post],
    )
  ).rows;
}
