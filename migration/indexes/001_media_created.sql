-- Optional, apply once after checking existing indexes. No data changes.
CREATE INDEX media_created_id ON media (created, id);
