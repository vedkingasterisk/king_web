import type { Query } from "./wordpress/importer";

export async function browse(
  db: Query,
  cdn: string,
  page: number,
  q = "",
  category = "",
) {
  const words = q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 20);
  const current = Math.min(100000, Math.max(1, Math.floor(page) || 1));
  const {
    rows: [data],
  } = await db.query(
    `
    with matches as (
      select p.id,p.published from published p
      where ($1='' or exists(
        select 1 from post_terms pt join terms t on t.id=pt.term
        where pt.post=p.id and pt.version=p.live and t.kind='category' and t.name=$1))
      and not exists (select from unnest($2::text[]) word
        where strpos(lower(concat_ws(' ',p.data->>'title',p.data->>'excerpt',p.data->>'category',
          p.data->>'author',p.data->>'tags',p.data->>'additionalCategories',
          regexp_replace(p.data->>'importedHtml','<[^>]*>',' ','g'),p.data->'doc'->>'content')),word)=0)
    ), totals as (select count(*)::int as n from matches),
    page as (select * from matches order by published desc,id limit 6
             offset (select least($3::int-1,greatest(0,(n-1)/6))*6 from totals))
    select n as total,(select count(*)::int from published) as available,
      (select json_agg(distinct t.name order by t.name) from terms t join post_terms pt on pt.term=t.id
        join published p on p.id=pt.post and pt.version=p.live where t.kind='category') categories,
      (select json_agg(json_build_object('url',p.path,'title',p.data->>'title',
           'excerpt',p.data->>'excerpt','date',coalesce(p.data->>'displayDate',to_char(p.published at time zone 'UTC','YYYY-MM-DD')),
           'image',$4::text||'/'||image.key,'alt',image.alt)
           order by p.published desc,p.id)
       from page join published p using(id)
       left join lateral (select v.key,m.alt from media m join variants v on v.media=m.id and m.version=v.version
          where m.id=nullif(p.data->>'cover','')::uuid and v.mime='image/webp'
          order by abs(v.width-768) limit 1) image on true) as posts
    from totals`,
    [category, words, current, cdn],
  );
  const pages = Math.ceil(data.total / 6),
    selected = Math.max(1, Math.min(current, pages));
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
      `select b.path,b.data->>'title' as title
   from published a join published b on b.id<>a.id
   join post_terms x on x.post=a.id and x.version=a.live
   join post_terms y on y.post=b.id and y.version=b.live and y.term=x.term
   join terms t on t.id=x.term and t.kind in ('category','tag')
   where a.id=$1 group by b.path,b.data->>'title',b.published
   order by count(*) desc,b.published desc,b.path limit 3`,
      [post],
    )
  ).rows;
}
