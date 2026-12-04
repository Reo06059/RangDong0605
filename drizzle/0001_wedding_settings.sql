CREATE TABLE wedding_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  settings_json TEXT NOT NULL CHECK (json_valid(settings_json))
);

CREATE TABLE removed_wedding_wish_ids (
  id TEXT PRIMARY KEY NOT NULL
);
