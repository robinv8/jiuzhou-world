CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'inbox' CHECK (status IN ('inbox', 'pending', 'library', 'rejected')),
  place TEXT NOT NULL,
  lat REAL,
  lng REAL,
  shot_date TEXT DEFAULT '',
  credit TEXT DEFAULT '',
  story TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  call_slug TEXT DEFAULT '',
  rights_agreed INTEGER NOT NULL DEFAULT 1,
  r2_key TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  original_filename TEXT DEFAULT '',
  width INTEGER,
  height INTEGER,
  editor_note TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_submissions_status_created ON submissions (status, created_at DESC);

CREATE TABLE IF NOT EXISTS open_calls (
  slug TEXT PRIMARY KEY,
  title_zh TEXT NOT NULL,
  title_en TEXT NOT NULL,
  region_zh TEXT DEFAULT '',
  region_en TEXT DEFAULT '',
  summary_zh TEXT DEFAULT '',
  summary_en TEXT DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

INSERT OR IGNORE INTO open_calls (
  slug, title_zh, title_en, region_zh, region_en, summary_zh, summary_en, active, created_at
) VALUES (
  'tianmu',
  '今天的天目山',
  'Mount Tianmu today',
  '浙江 · 杭州 · 临安',
  'Lin’an, Hangzhou · Zhejiang',
  '想看看你近几年拍下的天目山色、古树下的小径，或山脚村庄的清晨。',
  'We’d love a recent view of Mount Tianmu’s peaks, a path beneath the old cedars, or a morning in a village at the foot of the mountain.',
  1,
  '2026-12-18T00:00:00Z'
);
