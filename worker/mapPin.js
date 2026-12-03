import { getMapsQuery, getShortMapsUrl } from "../src/data/weddingSettings.js";

const redirectStatuses = new Set([301, 302, 303, 307, 308]);

function canonicalShortMapUrl(value) {
  const url = getShortMapsUrl(value);
  if (url) {
    url.search = "";
    url.hash = "";
  }
  return url;
}

async function followMapRedirects(url) {
  const signal = AbortSignal.timeout(1800);
  for (let hop = 0; hop < 3; hop += 1) {
    const response = await fetch(url.href, { method: "HEAD", redirect: "manual", signal });
    const location = response.headers.get("location");
    if (!redirectStatuses.has(response.status) || !location) return "";

    const destination = new URL(location, url);
    const query = getMapsQuery(destination.href);
    // Use the final Maps URL as data and never request it.
    if (query && query.length <= 2048 && !/[\u0000-\u001f\u007f]/.test(query)) return query;

    const next = canonicalShortMapUrl(destination.href);
    if (!next || next.href === url.href) return "";
    url = next;
  }
  return "";
}

export async function resolveShortMapQuery(pin, origin, context) {
  const url = canonicalShortMapUrl(pin);
  if (!url) return "";

  const cache = globalThis.caches?.default;
  const key = new URL("/api/_map-cache", origin);
  key.searchParams.set("pin", url.href);
  const cached = await cache?.match(key.href).catch(() => null);
  if (cached) return await cached.text().catch(() => "");

  const query = await followMapRedirects(url).catch(() => "");
  const saveCache = cache?.put(key.href, new Response(query, {
    headers: { "Cache-Control": `public, max-age=${query ? 86400 : 120}` },
  })).catch(() => {});
  if (saveCache && context) context.waitUntil(saveCache);
  else await saveCache;
  return query;
}
