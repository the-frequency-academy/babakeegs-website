CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  created TEXT NOT NULL,
  offering TEXT NOT NULL,
  label TEXT,
  minutes INTEGER NOT NULL DEFAULT 60,
  mode TEXT,
  date TEXT NOT NULL,
  start TEXT NOT NULL,
  weekend INTEGER NOT NULL DEFAULT 0,
  name TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'requested',
  source TEXT
);
CREATE INDEX IF NOT EXISTS bookings_date ON bookings (date, status);
