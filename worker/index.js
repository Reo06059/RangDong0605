import { normalizeWeddingSettings, withWeddingDefaults } from "../src/data/weddingSettings.js";
import { serveDriveAudio } from "./driveAudio.js";
import { resolveShortMapQuery } from "./mapPin.js";
import { parseRsvp, queryRsvps, recordRsvp } from "./rsvp.js";
import { createRsvpWorkbook } from "./rsvpSpreadsheet.js";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const sessionLifetime = 30 * 24 * 60 * 60;
const wishColumns = "id, name, message, created_at AS createdAt";
const adminPageSize = 30;
const rsvpExportLimit = 5000;

function reply(data, status = 200, extraHeaders = {}) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extraHeaders },
  });
}

function sessionId(request) {
  const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)__Host-rangdong-guest=([^;]+)/);
  return uuid.test(cookie?.[1] ?? "") ? cookie[1] : null;
}

async function activeSession(request, db) {
  const id = sessionId(request);
  if (!id) return null;
  return await db.prepare("SELECT id FROM guestbook_sessions WHERE id = ? AND expires_at > ?")
    .bind(id, new Date().toISOString()).first("id");
}

async function replyWithGuestSession(data, session, db) {
  if (session) return reply(data);

  const newId = crypto.randomUUID();
  const expires = new Date(Date.now() + sessionLifetime * 1000).toISOString();
  await db.prepare("INSERT INTO guestbook_sessions (id, expires_at) VALUES (?, ?)")
    .bind(newId, expires).run();
  return reply(data, 200, {
    "Set-Cookie": `__Host-rangdong-guest=${newId}; Path=/; Max-Age=${sessionLifetime}; Secure; HttpOnly; SameSite=Strict`,
  });
}

async function listWishes(request, db) {
  const [{ results: wishes }, session] = await Promise.all([
    db.prepare(`SELECT ${wishColumns} FROM wedding_wishes ORDER BY created_at DESC, id DESC LIMIT 40`).all(),
    activeSession(request, db),
  ]);
  return replyWithGuestSession({ wishes }, session, db);
}

async function readJson(request, maxBytes) {
  const reader = request.body?.getReader();
  if (!reader) return null;

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let json = "";
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      json += decoder.decode(value, { stream: true });
    }

    return JSON.parse(json + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function hasJsonBody(request) {
  return request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
}

function sameOrigin(request, origin) {
  const source = request.headers.get("origin");
  return source ? source === origin : request.headers.get("sec-fetch-site") === "same-origin";
}

async function addWish(request, origin, db) {
  if (!sameOrigin(request, origin)) return reply({ error: "Hãy gửi lời chúc trực tiếp trên trang thiệp." }, 403);
  if (!hasJsonBody(request)) {
    return reply({ error: "Dữ liệu lời chúc không đúng định dạng." }, 415);
  }

  const session = await activeSession(request, db);
  if (!session) return reply({ error: "Hãy tải lại sổ lời chúc rồi thử gửi lại." }, 403);

  const submitted = await readJson(request, 4096);
  const id = typeof submitted?.id === "string" && submitted.id.toLowerCase();
  const name = typeof submitted?.name === "string" && submitted.name.trim();
  const message = typeof submitted?.message === "string" && submitted.message.trim();
  if (!id || !uuid.test(id) || !name || name.length > 60 || !message || message.length > 280) {
    return reply({ error: "Nhập tên tối đa 60 ký tự và lời chúc tối đa 280 ký tự." }, 400);
  }

  const now = new Date();
  const since = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
  const wish = await db.prepare(`
    INSERT INTO wedding_wishes (id, name, message, created_at, session_id)
    SELECT ?, ?, ?, ?, ?
    WHERE (SELECT count(*) FROM wedding_wishes WHERE session_id = ? AND created_at >= ?) < 6
      AND NOT EXISTS (SELECT 1 FROM removed_wedding_wish_ids WHERE id = ?)
    ON CONFLICT(id) DO NOTHING
    RETURNING ${wishColumns}
  `).bind(id, name, message, now.toISOString(), session, session, since, id).first();

  if (wish) return reply({ wish }, 201);

  const existing = await db.prepare(`SELECT ${wishColumns} FROM wedding_wishes WHERE id = ?`).bind(id).first();
  if (!existing) {
    const removed = await db.prepare("SELECT id FROM removed_wedding_wish_ids WHERE id = ?").bind(id).first("id");
    if (removed) return reply({ error: "Lời chúc này đã được xóa." }, 410);
    return reply({ error: "Bạn vừa gửi nhiều lời chúc. Hãy thử lại sau vài phút." }, 429);
  }
  if (existing.name !== name || existing.message !== message) {
    return reply({ error: "Lời chúc đã thay đổi. Hãy thử gửi lại." }, 409);
  }
  return reply({ wish: existing });
}

async function rsvpRequest(request, origin, db) {
  if (request.method === "GET") {
    return replyWithGuestSession({ ready: true }, await activeSession(request, db), db);
  }
  if (request.method !== "POST") {
    return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET, POST" });
  }
  if (!sameOrigin(request, origin)) {
    return reply({ error: "Hãy gửi xác nhận trực tiếp trên trang thiệp." }, 403);
  }
  if (!hasJsonBody(request)) {
    return reply({ error: "Dữ liệu xác nhận không đúng định dạng." }, 415);
  }

  const session = await activeSession(request, db);
  if (!session) return reply({ error: "Hãy tải lại trang thiệp rồi thử gửi xác nhận." }, 403);

  const body = parseRsvp(await readJson(request, 4096), uuid);
  if (!body) {
    return reply({ error: "Hãy kiểm tra tên, lựa chọn tham dự, số người và lời nhắn rồi thử lại." }, 400);
  }

  const { data, status } = await recordRsvp(db, session, body);
  return reply(data, status);
}

function adminSession(request, env) {
  // Sites dispatch supplies authenticated identity headers after sign-in.
  const authenticated = Boolean(request.headers.get("oai-authenticated-user-id")?.trim());
  const email = request.headers.get("oai-authenticated-user-email")?.trim().toLowerCase();
  const adminEmail = env.WEDDING_ADMIN_EMAIL?.trim().toLowerCase();
  return { authenticated, authorized: authenticated && Boolean(adminEmail) && email === adminEmail };
}

async function readWeddingSettings(db) {
  const row = await db.prepare("SELECT settings_json FROM wedding_settings WHERE id = 1").first();
  return row ? JSON.parse(row.settings_json) : null;
}

async function getWeddingSettings(db, origin, context) {
  const saved = await readWeddingSettings(db);
  if (!saved) return reply({ settings: null });

  const settings = withWeddingDefaults(saved);
  const mapQuery = await resolveShortMapQuery(settings.mapPin, origin, context);
  return reply(mapQuery ? { settings, mapQuery } : { settings });
}

async function saveWeddingSettings(request, db) {
  if (!hasJsonBody(request)) {
    return reply({ error: "Dữ liệu thiệp không đúng định dạng." }, 415);
  }
  const submitted = await readJson(request, 160_000);
  if (!submitted || typeof submitted !== "object" || Array.isArray(submitted)) {
    return reply({ error: "Không đọc được dữ liệu thiệp. Hãy kiểm tra thông tin rồi thử lại." }, 400);
  }

  const saved = await readWeddingSettings(db);
  let settings;
  try {
    settings = normalizeWeddingSettings({ ...saved, ...submitted });
  } catch (error) {
    return reply({ error: error.message }, 400);
  }

  await db.prepare(`
    INSERT INTO wedding_settings (id, settings_json) VALUES (1, ?)
    ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json
  `).bind(JSON.stringify(settings)).run();
  return reply({ settings });
}

function encodeCursor({ createdAt, id }) {
  return btoa(`${createdAt}|${id}`).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeCursor(value) {
  if (!/^[a-zA-Z0-9_-]{82}$/.test(value)) return null;
  const [createdAt, id] = atob(value.replace(/-/g, "+").replace(/_/g, "/")).split("|");
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(createdAt) && uuid.test(id ?? "")
    ? { createdAt, id }
    : null;
}

async function listAdminWishes(searchParams, db) {
  const before = searchParams.get("before");
  const cursor = before ? decodeCursor(before) : null;
  if (before && !cursor) return reply({ error: "Không đọc được vị trí trong sổ lời chúc." }, 400);

  const query = db.prepare(`
    SELECT ${wishColumns} FROM wedding_wishes
    ${cursor ? "WHERE (created_at, id) < (?, ?)" : ""}
    ORDER BY created_at DESC, id DESC LIMIT ?
  `);
  const { results } = await (cursor
    ? query.bind(cursor.createdAt, cursor.id, adminPageSize + 1)
    : query.bind(adminPageSize + 1)).all();
  const wishes = results.slice(0, adminPageSize);
  const nextCursor = results.length > adminPageSize ? encodeCursor(wishes.at(-1)) : null;
  return reply({ wishes, nextCursor });
}

async function listAdminRsvps(searchParams, db) {
  const before = searchParams.get("before");
  const cursor = before ? decodeCursor(before) : null;
  if (before && !cursor) return reply({ error: "Không đọc được vị trí trong danh sách xác nhận." }, 400);

  const results = await queryRsvps(db, cursor, adminPageSize + 1);
  const responses = results.slice(0, adminPageSize);
  const nextCursor = results.length > adminPageSize ? encodeCursor(responses.at(-1)) : null;
  return reply({ responses, nextCursor });
}

async function exportRsvps(db) {
  const responses = await queryRsvps(db, null, rsvpExportLimit + 1);
  if (responses.length > rsvpExportLimit) {
    return reply({ error: "Danh sách vượt quá 5.000 xác nhận. Hiện chưa thể tạo một tệp Excel cho toàn bộ danh sách." }, 413);
  }
  const workbook = createRsvpWorkbook(responses);
  return new Response(workbook, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="xac-nhan-tham-du.xlsx"',
      "Cache-Control": "no-store, private",
      "Content-Length": String(workbook.byteLength),
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function adminRequest(request, url, env) {
  const { pathname, origin, searchParams } = url;
  const { method } = request;
  const session = adminSession(request, env);
  if (pathname === "/api/admin/session") {
    if (method === "GET") return reply(session);
    return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET" });
  }

  if (!session.authenticated) return reply({ error: "Hãy đăng nhập để quản trị thiệp." }, 401);
  if (!session.authorized) return reply({ error: "Tài khoản này chưa có quyền quản trị thiệp." }, 403);
  if (method !== "GET" && request.headers.get("origin") !== origin) {
    return reply({ error: "Hãy thực hiện thay đổi trực tiếp trên trang quản trị." }, 403);
  }

  if (pathname === "/api/admin/wedding") {
    if (method === "PUT") return await saveWeddingSettings(request, env.DB);
    return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "PUT" });
  }

  if (pathname === "/api/admin/wishes") {
    if (method === "GET") return await listAdminWishes(searchParams, env.DB);
    return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET" });
  }

  if (pathname === "/api/admin/rsvps") {
    if (method === "GET") return await listAdminRsvps(searchParams, env.DB);
    return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET" });
  }

  if (pathname === "/api/admin/rsvps/export.xlsx") {
    if (method === "GET") return await exportRsvps(env.DB);
    return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET" });
  }

  const wishId = pathname.match(/^\/api\/admin\/wishes\/([^/]+)$/)?.[1]?.toLowerCase();
  if (uuid.test(wishId ?? "")) {
    if (method !== "DELETE") return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "DELETE" });
    // Keep only the identifier so a delayed retry cannot recreate the deleted message.
    await env.DB.batch([
      env.DB.prepare(`
        INSERT OR IGNORE INTO removed_wedding_wish_ids (id) SELECT id FROM wedding_wishes WHERE id = ?
      `).bind(wishId),
      env.DB.prepare("DELETE FROM wedding_wishes WHERE id = ?").bind(wishId),
    ]);
    return reply({ deleted: true });
  }

  return reply({ error: "Không tìm thấy nội dung cần chỉnh sửa." }, 404);
}

function serveAsset(asset, request, extraHeaders = {}) {
  const headers = new Headers({
    "Content-Type": asset.type,
    "Cache-Control": asset.immutable ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  const bytes = Uint8Array.from(atob(asset.data), codepoint => codepoint.charCodeAt(0));
  headers.set("Content-Length", bytes.length);
  if (asset.type === "audio/mpeg") headers.set("Accept-Ranges", "bytes");
  if (request.method === "HEAD") return new Response(null, { headers });

  const range = request.headers.get("range");
  if (asset.type === "audio/mpeg") {
    if (range) {
      const match = range.match(/^bytes=(\d*)-(\d*)$/);
      const start = match?.[1] ? Number(match[1]) : Math.max(0, bytes.length - Number(match?.[2]));
      const end = match?.[1] && match[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
      if (!match || !Number.isSafeInteger(start) || start > end) {
        return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${bytes.length}` } });
      }
      headers.set("Content-Range", `bytes ${start}-${end}/${bytes.length}`);
      headers.set("Content-Length", end - start + 1);
      return new Response(bytes.subarray(start, end + 1), { status: 206, headers });
    }
  }
  return new Response(bytes, { headers });
}

export function createWorker(assets) {
  return {
    async fetch(request, env, context) {
      const url = new URL(request.url);
      const { pathname, origin } = url;
      if (pathname === "/api/wishes") {
        if (request.method !== "GET" && request.method !== "POST") {
          return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET, POST" });
        }

        try {
          if (request.method === "GET") return await listWishes(request, env.DB);
          return await addWish(request, origin, env.DB);
        } catch (error) {
          console.error("Guestbook database request failed:", error.message);
          return reply({ error: "Sổ lời chúc tạm thời chưa truy cập được. Hãy thử lại." }, 503);
        }
      }

      if (pathname === "/api/rsvp") {
        try {
          return await rsvpRequest(request, origin, env.DB);
        } catch (error) {
          console.error("RSVP database request failed:", error.message);
          return reply({ error: "Chưa thể gửi xác nhận dự tiệc. Hãy thử lại." }, 503);
        }
      }

      if (pathname === "/api/music/drive") {
        if (request.method !== "GET" && request.method !== "HEAD") {
          return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET, HEAD" });
        }
        try {
          const settings = await readWeddingSettings(env.DB);
          return await serveDriveAudio(request, settings?.musicDrive ?? "");
        } catch (error) {
          console.error("Wedding music request failed:", error.message);
          return reply({ error: "Chưa thể phát nhạc Google Drive." }, 503);
        }
      }

      if (pathname === "/api/wedding" || pathname.startsWith("/api/admin/")) {
        try {
          if (pathname.startsWith("/api/admin/")) return await adminRequest(request, url, env);
          if (request.method === "GET") return await getWeddingSettings(env.DB, origin, context);
          return reply({ error: "Phương thức không được hỗ trợ." }, 405, { Allow: "GET" });
        } catch (error) {
          console.error("Wedding settings request failed:", error.message);
          return reply({ error: "Chưa thể truy cập dữ liệu thiệp. Hãy thử lại." }, 503);
        }
      }

      const adminPage = pathname === "/quan-tri" || pathname === "/quan-tri/";
      const asset = assets.get(pathname === "/" || adminPage ? "/index.html" : pathname);
      if (asset && (request.method === "GET" || request.method === "HEAD")) {
        return serveAsset(asset, request, adminPage ? { "X-Robots-Tag": "noindex" } : {});
      }
      return new Response("Không tìm thấy trang.", { status: 404 });
    },
  };
}
