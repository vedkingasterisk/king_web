create table staff (
 id text primary key references "user"(id), role text not null check(role in ('owner','admin','publisher','editor')),
 active boolean not null default true, invited_by text references staff, created timestamptz default now()
);
create table audit(id bigserial primary key, actor text references staff, action text not null,target text, created timestamptz default now());
create table terms(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('author','category','tag','template')), name text not null, version integer default 1, theme jsonb, created timestamptz default now(),unique(kind,name));
create table posts(id uuid primary key default gen_random_uuid(), creator text references staff, version int not null default 0, live int, scheduled int, due timestamptz, published timestamptz, modified timestamptz, updated timestamptz default now(), status text not null default 'draft' check(status in ('draft','review','changes','approved','scheduled','published','unpublished','archived')));
create table revisions(post uuid references posts, version int, editor text references staff, data jsonb not null, created timestamptz default now(), primary key(post,version));
alter table posts add foreign key(id,live) references revisions(post,version),add foreign key(id,scheduled) references revisions(post,version);
create table comments(id bigserial primary key, post uuid references posts,version int,editor text references staff,comment text,created timestamptz default now(),foreign key(post,version) references revisions);
create table post_terms(post uuid,version int,term uuid references terms,primary key(post,version,term),foreign key(post,version) references revisions);
create table paths(path text primary key,post uuid references posts, kind text not null check(kind in ('static','legacy','article','redirect','reserved')),created timestamptz default now());
create unique index current_address on paths(post) where kind='article';
create table previews(token text primary key,post uuid,version int,expires timestamptz,creator text references staff, foreign key(post,version) references revisions);
create table legacy(path text primary key references paths, position int unique,listing jsonb not null,wp_id int,body text,source_date timestamptz,author_id int, state text default 'missing', report jsonb);
create table sections(name text primary key,version int default 1,live int,updated timestamptz default now());
create table section_history(name text references sections,version int,editor text references staff,data jsonb not null,created timestamptz default now(),primary key(name,version));
create table media(id uuid primary key default gen_random_uuid(),owner text references staff, source text unique,name text not null,mime text,bytes bigint,width int,height int,duration real,checksum text,alt text default '',caption text default '',rights text,focus int default 50,state text default 'staging',failure text, version int default 1,created timestamptz default now());
create table variants(media uuid references media,version int,key text primary key,width int,height int,bytes bigint,mime text);
create table media_refs(media uuid references media,post uuid,version int,primary key(media,post,version),foreign key(post,version) references revisions);
create table submissions(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('inquiry','application')),dedupe text unique,source text,details jsonb not null,assigned text references staff,status text default 'received',notes text default '',created timestamptz default now(),updated timestamptz default now());
create table attachments(submission uuid primary key references submissions on delete cascade, key text unique,mime text,bytes int);
create table jobs(id bigserial primary key,kind text not null,payload jsonb not null,unique_key text unique,state text default 'waiting',at timestamptz default now(),attempts int default 0,lease uuid,error text,updated timestamptz default now());
create index ready_jobs on jobs(state,at);
create table events(id uuid primary key,kind text not null,path text not null,visitor uuid,session uuid,channel text,device text,created timestamptz default now());
create index event_time on events(created,kind);
create index by_session on events(session,created);
create table daily(day date,kind text,path text,total bigint,primary key(day,kind,path));
create index inbox on submissions(kind,created);
create index archive on posts(published desc) where live is not null;
create index lookup_media on media(state,created);
create index versions_by_term on post_terms(term);
create index routes_by_post on paths(post);
create view published as select p.id,p.published,p.modified,a.path,r.data,p.live from posts p join revisions r on r.post=p.id and r.version=p.live join paths a on a.post=p.id and a.kind='article';
