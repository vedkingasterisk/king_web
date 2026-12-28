create table snapshots(
 post uuid,version int,head text not null,body text not null,generated timestamptz default now(),
 primary key(post,version),foreign key(post,version) references revisions
);
create function prevent_revision_change() returns trigger language plpgsql as $$
begin
 raise exception 'Revision history is immutable';
end;
$$;
create trigger revision_guard before update or delete on revisions for each row execute function prevent_revision_change();
create trigger section_guard before update or delete on section_history for each row execute function prevent_revision_change();
create table source_refs(
 source text references media(source),collection text not null,position int not null,
 primary key(source,collection,position)
);
create index source_refs_lookup on source_refs(collection);
create table deliveries(media uuid references media,id text primary key,created timestamptz default now());
