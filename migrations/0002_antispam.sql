ALTER TABLE submissions ADD COLUMN ip_hash TEXT DEFAULT '';
ALTER TABLE submissions ADD COLUMN content_sha256 TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_submissions_ip_created ON submissions (ip_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_sha256 ON submissions (content_sha256);
