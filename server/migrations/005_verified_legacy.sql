create table legacy_snapshots(
 path text primary key references legacy(path),
 source_hash text not null, head text not null, body text not null,
 modified timestamptz, verified timestamptz not null default now()
);
