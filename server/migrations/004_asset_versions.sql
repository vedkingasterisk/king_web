alter table media add column supersedes uuid references media;
create index by_predecessor on media(supersedes);
