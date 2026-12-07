CREATE TABLE wedding_rsvps (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  attending INTEGER NOT NULL CHECK (attending IN (0, 1)),
  guests INTEGER NOT NULL CHECK (
    (attending = 1 AND guests BETWEEN 1 AND 10) OR
    (attending = 0 AND guests = 0)
  ),
  note TEXT NOT NULL CHECK (length(note) <= 280),
  created_at TEXT NOT NULL,
  session_id TEXT NOT NULL
);

CREATE INDEX wedding_rsvps_recent ON wedding_rsvps (created_at DESC, id DESC);
CREATE INDEX wedding_rsvps_by_session ON wedding_rsvps (session_id, created_at DESC);
