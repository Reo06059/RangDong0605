CREATE TABLE guestbook_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE wedding_wishes (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 280),
  created_at TEXT NOT NULL,
  session_id TEXT NOT NULL
);

CREATE INDEX wedding_wishes_recent ON wedding_wishes (created_at DESC, id DESC);
CREATE INDEX wedding_wishes_by_session ON wedding_wishes (session_id, created_at DESC);
