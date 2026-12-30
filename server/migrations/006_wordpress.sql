-- The source ledger is private. Public pages only read approved published revisions.
create table wordpress_imports(
  wp_id bigint primary key,
  path text not null unique,
  post uuid unique references posts,
  source_hash text not null,
  source jsonb not null,
  state text not null check(state in ('review','imported')),
  issues jsonb not null default '[]',
  updated timestamptz not null default now(),
  check ((state='imported') = (post is not null))
);
create table wordpress_redirects(
  path text primary key,
  destination text not null check(destination like '/%' and destination not like '//%')
);
create index wordpress_import_state on wordpress_imports(state);
create index post_terms_version on post_terms(post,version);
