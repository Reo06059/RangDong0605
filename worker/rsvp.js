const fields = new Set(["id", "name", "attending", "guests", "note"]);
const invalidText = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ufffe\uffff]/;
const rsvpColumns = "id, name, attending, guests, note, created_at AS createdAt";

export function parseRsvp(body, uuid) {
  if (!body || typeof body !== "object" || Array.isArray(body)
    || Object.keys(body).some(key => !fields.has(key))) return null;

  const { id, name, attending, guests, note = "" } = body;
  if (typeof id !== "string" || !uuid.test(id)
    || typeof name !== "string" || invalidText.test(name) || /[\t\r\n]/.test(name)
    || typeof attending !== "boolean" || !Number.isInteger(guests)
    || (attending ? guests < 1 || guests > 10 : guests !== 0)
    || typeof note !== "string" || invalidText.test(note)) return null;

  const trimmedName = name.trim();
  const trimmedNote = note.replace(/\r\n?/g, "\n").trim();
  if (!trimmedName || trimmedName.length > 60 || trimmedNote.length > 280) return null;
  return { id: id.toLowerCase(), name: trimmedName, attending, guests, note: trimmedNote };
}

export async function recordRsvp(db, session, response) {
  const { id, name, attending, guests, note } = response;
  const attendance = Number(attending);
  const now = new Date();
  const recentForGuest = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
  const recentForSite = new Date(now.getTime() - 60 * 1000).toISOString();
  const created = await db.prepare(`
    INSERT INTO wedding_rsvps (id, name, attending, guests, note, created_at, session_id)
    SELECT ?, ?, ?, ?, ?, ?, ?
    WHERE (SELECT count(*) FROM wedding_rsvps WHERE session_id = ? AND created_at >= ?) < 6
      AND (SELECT count(*) FROM wedding_rsvps WHERE created_at >= ?) < 120
    ON CONFLICT(id) DO NOTHING
    RETURNING id
  `).bind(id, name, attendance, guests, note, now.toISOString(), session,
    session, recentForGuest, recentForSite).first("id");
  if (created) return { data: { id }, status: 201 };

  const existing = await db.prepare("SELECT name, attending, guests, note FROM wedding_rsvps WHERE id = ?")
    .bind(id).first();
  if (!existing) {
    return { data: { error: "Trang vừa nhận nhiều xác nhận. Hãy thử lại sau vài phút." }, status: 429 };
  }
  if (existing.name !== name || existing.attending !== attendance
    || existing.guests !== guests || existing.note !== note) {
    return { data: { error: "Thông tin xác nhận đã thay đổi. Hãy thử gửi lại." }, status: 409 };
  }
  return { data: { id }, status: 200 };
}

export async function queryRsvps(db, cursor, limit) {
  const query = db.prepare(`
    SELECT ${rsvpColumns} FROM wedding_rsvps
    ${cursor ? "WHERE (created_at, id) < (?, ?)" : ""}
    ORDER BY created_at DESC, id DESC LIMIT ?
  `);
  const { results } = await (cursor ? query.bind(cursor.createdAt, cursor.id, limit) : query.bind(limit)).all();
  return results.map(row => ({ ...row, attending: row.attending === 1 }));
}
