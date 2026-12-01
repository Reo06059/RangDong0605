const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const sessionLifetime = 30 * 24 * 60 * 60;
const wishColumns = "id, name, message, created_at AS createdAt";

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

async function listWishes(request, db) {
  const [{ results: wishes }, id] = await Promise.all([
    db.prepare(`SELECT ${wishColumns} FROM wedding_wishes ORDER BY created_at DESC, id DESC LIMIT 40`).all(),
    activeSession(request, db),
  ]);

  if (id) return reply({ wishes });

  const newId = crypto.randomUUID();
  const expires = new Date(Date.now() + sessionLifetime * 1000).toISOString();
  await db.prepare("INSERT INTO guestbook_sessions (id, expires_at) VALUES (?, ?)")
    .bind(newId, expires).run();
  return reply({ wishes }, 200, {
    "Set-Cookie": `__Host-rangdong-guest=${newId}; Path=/; Max-Age=${sessionLifetime}; Secure; HttpOnly; SameSite=Strict`,
  });
}

async function readWish(request) {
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
      if (size > 4096) {
        await reader.cancel();
        return null;
      }
      json += decoder.decode(value, { stream: true });
    }

    const submitted = JSON.parse(json + decoder.decode());
    const id = typeof submitted?.id === "string" && submitted.id.toLowerCase();
    const name = typeof submitted?.name === "string" && submitted.name.trim();
    const message = typeof submitted?.message === "string" && submitted.message.trim();
    if (!id || !uuid.test(id) || !name || name.length > 60 || !message || message.length > 280) return null;
    return { id, name, message };
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

async function addWish(request, origin, db) {
  const source = request.headers.get("origin");
  const sameOrigin = source ? source === origin : request.headers.get("sec-fetch-site") === "same-origin";
  if (!sameOrigin) return reply({ error: "Hãy gửi lời chúc trực tiếp trên trang thiệp." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ error: "Dữ liệu lời chúc không đúng định dạng." }, 415);
  }

  const session = await activeSession(request, db);
  if (!session) return reply({ error: "Hãy tải lại sổ lời chúc rồi thử gửi lại." }, 403);

  const submitted = await readWish(request);
  if (!submitted) return reply({ error: "Nhập tên tối đa 60 ký tự và lời chúc tối đa 280 ký tự." }, 400);

  const { id, name, message } = submitted;
  const now = new Date();
  const since = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
  const wish = await db.prepare(`
    INSERT INTO wedding_wishes (id, name, message, created_at, session_id)
    SELECT ?, ?, ?, ?, ?
    WHERE (SELECT count(*) FROM wedding_wishes WHERE session_id = ? AND created_at >= ?) < 6
    ON CONFLICT(id) DO NOTHING
    RETURNING ${wishColumns}
  `).bind(id, name, message, now.toISOString(), session, session, since).first();

  if (wish) return reply({ wish }, 201);

  const existing = await db.prepare(`SELECT ${wishColumns} FROM wedding_wishes WHERE id = ?`).bind(id).first();
  if (!existing) return reply({ error: "Bạn vừa gửi nhiều lời chúc. Hãy thử lại sau vài phút." }, 429);
  if (existing.name !== name || existing.message !== message) {
    return reply({ error: "Lời chúc đã thay đổi. Hãy thử gửi lại." }, 409);
  }
  return reply({ wish: existing });
}

function serveAsset(asset, request) {
  const headers = new Headers({
    "Content-Type": asset.type,
    "Cache-Control": asset.immutable ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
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
    async fetch(request, env) {
      const { pathname, origin } = new URL(request.url);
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

      const asset = assets.get(pathname === "/" ? "/index.html" : pathname);
      if (asset && (request.method === "GET" || request.method === "HEAD")) {
        return serveAsset(asset, request);
      }
      return new Response("Không tìm thấy trang.", { status: 404 });
    },
  };
}
