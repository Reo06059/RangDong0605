import { getDriveAudioDownloadUrl } from "../src/data/weddingSettings.js";

const audioExtensions = {
  aac: "audio/aac",
  aif: "audio/aiff",
  aiff: "audio/aiff",
  flac: "audio/flac",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  oga: "audio/ogg",
  ogg: "audio/ogg",
  opus: "audio/ogg",
  wav: "audio/wav",
  webm: "audio/webm",
};
const audioTypes = new Set([
  ...Object.values(audioExtensions),
  "audio/mp3", "audio/m4a", "audio/opus", "audio/wave",
  "audio/x-aac", "audio/x-aiff", "audio/x-flac", "audio/x-m4a", "audio/x-wav",
]);
const redirectStatuses = new Set([301, 302, 303, 307, 308]);
const maxRedirects = 3;
const responseHeaders = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function safeLength(value) {
  if (!/^\d{1,16}$/.test(value ?? "")) return null;
  const length = Number(value);
  return Number.isSafeInteger(length) ? length : null;
}

function validRange(value) {
  const match = /^bytes=(\d{0,16})-(\d{0,16})$/i.exec(value);
  if (!match) return false;
  const first = safeLength(match[1]);
  const last = safeLength(match[2]);
  if ((match[1] && first === null) || (match[2] && last === null)) return false;
  return first !== null ? last === null || first <= last : last !== null;
}

function filename(disposition) {
  const extended = /(?:^|;\s*)filename\*=UTF-8'[^']*'([^;]*)/i.exec(disposition)?.[1];
  if (extended) {
    try {
      return decodeURIComponent(extended);
    } catch {
      // Use the regular filename if the optional extended filename is malformed.
    }
  }
  const regular = /(?:^|;\s*)filename=(?:"((?:[^"\\]|\\.)*)"|([^;]+))/i.exec(disposition);
  return regular?.[1]?.replace(/\\(.)/g, "$1") ?? regular?.[2] ?? "";
}

function audioType(headers) {
  const type = headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (audioTypes.has(type)) return type;
  if (type !== "application/octet-stream") return "";
  const extension = /\.([a-z0-9]+)$/i.exec(filename(headers.get("content-disposition") ?? "").trim())?.[1];
  return extension && Object.hasOwn(audioExtensions, extension.toLowerCase())
    ? audioExtensions[extension.toLowerCase()]
    : "";
}

function isAllowedDownload(url, originalId) {
  return url.protocol === "https:" && !url.username && !url.password && !url.port
    && (url.hostname === "drive.usercontent.google.com" && url.pathname === "/download"
      || url.hostname === "drive.google.com" && url.pathname === "/uc")
    && url.searchParams.getAll("id").length === 1 && url.searchParams.get("id") === originalId;
}

function discardBody(response) {
  void response.body?.cancel().catch(() => {});
}

async function fetchDownload(url, method, range) {
  const originalId = url.searchParams.get("id");
  const headers = { "Accept-Encoding": "identity" };
  if (range) headers.Range = range;

  const controller = new AbortController();
  // Bound redirects and response headers without cutting a playing track off midstream.
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      if (!isAllowedDownload(url, originalId)) return null;
      const response = await fetch(url.href, {
        method, headers, redirect: "manual", cache: "no-store", signal: controller.signal,
      });
      if (!redirectStatuses.has(response.status)) return response;

      discardBody(response);
      const location = response.headers.get("location");
      if (!location) return null;
      url = new URL(location, url);
    }
  } finally {
    clearTimeout(timeout);
  }
  return null;
}

function rangeLength(value) {
  const match = /^bytes (\d{1,16})-(\d{1,16})\/(\d{1,16})$/i.exec(value ?? "");
  if (!match) return null;
  const [first, last, total] = match.slice(1).map(safeLength);
  if (first === null || last === null || total === null || first > last || last >= total) return null;
  return last - first + 1;
}

function statusOnly(status, headers = {}) {
  return new Response(null, { status, headers: { ...responseHeaders, ...headers } });
}

export async function serveDriveAudio(request, selectedLink) {
  const url = getDriveAudioDownloadUrl(selectedLink);
  if (!url) return statusOnly(404);

  const range = request.method === "GET" ? request.headers.get("range") : null;
  if (range !== null && !validRange(range)) return statusOnly(400);

  const upstream = await fetchDownload(new URL(url), request.method, range).catch(() => null);
  if (!upstream) return statusOnly(502);

  const contentRange = upstream.headers.get("content-range");
  if (upstream.status === 416 && range && /^bytes \*\/\d{1,16}$/i.test(contentRange ?? "")) {
    discardBody(upstream);
    return statusOnly(416, { "Content-Range": contentRange });
  }

  const type = audioType(upstream.headers);
  const encoding = upstream.headers.get("content-encoding")?.toLowerCase();
  let length = safeLength(upstream.headers.get("content-length"));
  if (!type || (encoding && encoding !== "identity") || (upstream.status !== 200 && upstream.status !== 206)) {
    discardBody(upstream);
    return statusOnly(502);
  }

  const headers = new Headers({ ...responseHeaders, "Content-Type": type });
  if (upstream.status === 206) {
    const partialLength = rangeLength(contentRange);
    if (!range || partialLength === null || (length !== null && length !== partialLength)) {
      discardBody(upstream);
      return statusOnly(502);
    }
    length = partialLength;
    headers.set("Content-Range", contentRange);
  }
  if (upstream.status === 206 || upstream.headers.get("accept-ranges")?.toLowerCase() === "bytes") {
    headers.set("Accept-Ranges", "bytes");
  }
  if (length !== null) headers.set("Content-Length", length);
  if (request.method === "HEAD") {
    discardBody(upstream);
    return new Response(null, { status: upstream.status, headers });
  }
  if (!upstream.body) return statusOnly(502);

  // Workers derives Content-Length from the stream rather than a manually set header.
  const body = length !== null && typeof FixedLengthStream === "function"
    ? upstream.body.pipeThrough(new FixedLengthStream(length))
    : upstream.body;
  return new Response(body, { status: upstream.status, headers });
}
