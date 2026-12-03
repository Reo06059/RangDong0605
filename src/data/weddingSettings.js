export const defaultWeddingSettings = {
  groomName: "Minh Quân",
  brideName: "Thu Hà",
  groomPhoto: "",
  bridePhoto: "",
  ceremonyDate: "2026-05-24",
  ceremonyTime: "09:00",
  weddingDate: "2026-12-25",
  weddingTime: "17:30",
  venueName: "Tiệc Cưới Hoàng Gia 2",
  venueAddress: "Ngõ 74 P. Nguyễn Thị Định, Nhân Chính, Thanh Xuân, Hà Nội",
  mapPin: "",
  timeline: [
    { time: "17:30", label: "Đón khách" },
    { time: "18:30", label: "Khai tiệc" },
    { time: "18:45", label: "Rót rượu, cắt bánh" },
    { time: "19:00", label: "Phục vụ món chính" },
    { time: "21:00", label: "Kết thúc tiệc" },
  ],
};

const shortMapsHosts = new Set(["maps.app.goo.gl", "goo.gl"]);
const mapsHost = /^(?:www\.|maps\.)?google\.com(?:\.vn)?$/;
const weekdayDate = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "full",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("vi-VN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function getWeddingDate(date) {
  return new Date(`${date}T00:00:00Z`);
}

export function formatWeddingDate(date, format = "short") {
  if (format === "numeric") return date.split("-").reverse().join(" · ");
  return (format === "full" ? weekdayDate : shortDate).format(getWeddingDate(date));
}

function publicHttpsUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port) return url;
  } catch {
    // The caller can display a validation error for incomplete links.
  }
  return null;
}

function driveFile(value) {
  const url = publicHttpsUrl(value);
  if (url?.hostname !== "drive.google.com") return null;

  const filePath = url.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([\w-]+)(?:\/|$)/);
  const canUseQuery = /^\/(?:open|uc|thumbnail)\/?$/.test(url.pathname);
  const id = filePath?.[1] ?? (canUseQuery ? url.searchParams.get("id") : null);
  const resourceKey = url.searchParams.get("resourcekey");
  return /^[\w-]{10,200}$/.test(id ?? "") && (!resourceKey || /^[\w-]{1,200}$/.test(resourceKey))
    ? { id, resourceKey }
    : null;
}

export function getPortraitImageUrl(value) {
  const file = driveFile(value);
  if (!file) return "";

  const query = new URLSearchParams({ id: file.id, sz: "w1200" });
  if (file.resourceKey) query.set("resourcekey", file.resourceKey);
  return `https://drive.google.com/thumbnail?${query}`;
}

function coordinates(value) {
  const parts = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(value);
  if (!parts || Math.abs(Number(parts[1])) > 90 || Math.abs(Number(parts[2])) > 180) return "";
  return `${parts[1]},${parts[2]}`;
}

function googleMapsUrl(value) {
  const url = publicHttpsUrl(value);
  if (!url) return null;
  if (url.hostname === "maps.app.goo.gl" && /^\/[\w-]+\/?$/.test(url.pathname)) return url;
  if (url.hostname === "goo.gl" && /^\/maps\/[\w-]+\/?$/.test(url.pathname)) return url;
  if (mapsHost.test(url.hostname) && (/^\/maps(?:\/|$)/.test(url.pathname) || (
    url.hostname.startsWith("maps.") && url.pathname === "/" && url.searchParams.has("q")
  ))) return url;
  return null;
}

export function getWeddingMap({ mapPin, venueName, venueAddress }) {
  const url = googleMapsUrl(mapPin);
  let query = coordinates(mapPin);
  if (url && !shortMapsHosts.has(url.hostname)) {
    const point = url.pathname.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);
    const place = url.pathname.split("/place/")[1]?.split("/")[0];
    query = (point && coordinates(`${point[1]},${point[2]}`))
      || url.searchParams.get("query") || url.searchParams.get("q") || "";
    if (!query && place) {
      try {
        query = decodeURIComponent(place.replace(/\+/g, " "));
      } catch {
        query = "";
      }
    }
    if (!query && !place) query = coordinates(url.pathname.match(/@(-?[\d.]+,-?[\d.]+)/)?.[1] ?? "");
  }
  if (!mapPin) query = `${venueName}, ${venueAddress}`;

  const encoded = encodeURIComponent(query);
  return {
    embedUrl: url?.pathname === "/maps/embed" && url.searchParams.has("pb")
      ? url.href
      : encoded && `https://www.google.com/maps?q=${encoded}&output=embed`,
    directionsUrl: url?.href || `https://www.google.com/maps/search/?api=1&query=${encoded}`,
  };
}

function textField(value, label, max, required = true) {
  const text = typeof value === "string" ? value.trim() : "";
  if ((required && !text) || text.length > max || /[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error(`${label} cần có tối đa ${max} ký tự${required ? " và không được bỏ trống" : ""}.`);
  }
  return text;
}

function dateField(value, label) {
  if (typeof value !== "string" || !/^(?:19|20|21)\d{2}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${label} chưa hợp lệ.`);
  }
  const date = getWeddingDate(value);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} chưa hợp lệ.`);
  }
  return value;
}

function timeField(value, label) {
  if (typeof value !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new Error(`${label} chưa hợp lệ.`);
  }
  return value;
}

function photoField(value, label) {
  const text = textField(value, label, 1000, false);
  if (text && !driveFile(text)) throw new Error(`${label} cần dùng link chia sẻ của một tệp Google Drive.`);
  return text;
}

export function normalizeWeddingSettings(settings) {
  if (!settings || !Array.isArray(settings.timeline) || settings.timeline.length > 12) {
    throw new Error("Lịch trình được phép có tối đa 12 mục.");
  }

  const mapPin = textField(settings.mapPin, "Ghim Google Maps", 2048, false);
  const point = coordinates(mapPin);
  if (mapPin && !point && !googleMapsUrl(mapPin)) {
    throw new Error("Nhập link Google Maps hoặc tọa độ hợp lệ theo dạng vĩ độ, kinh độ.");
  }

  const weddingDate = dateField(settings.weddingDate, "Ngày tiệc cưới");
  const timeline = settings.timeline.map((item, index) => ({
    time: timeField(item?.time, `Giờ của mục ${index + 1}`),
    label: textField(item?.label, `Tên của mục ${index + 1}`, 80),
  }));
  timeline.sort((first, second) => first.time.localeCompare(second.time));

  return {
    groomName: textField(settings.groomName, "Tên chú rể", 65),
    brideName: textField(settings.brideName, "Tên cô dâu", 65),
    groomPhoto: photoField(settings.groomPhoto, "Ảnh chú rể"),
    bridePhoto: photoField(settings.bridePhoto, "Ảnh cô dâu"),
    ceremonyDate: dateField(settings.ceremonyDate || weddingDate, "Ngày làm lễ"),
    ceremonyTime: timeField(settings.ceremonyTime, "Giờ làm lễ"),
    weddingDate,
    weddingTime: timeField(settings.weddingTime, "Giờ tiệc cưới"),
    venueName: textField(settings.venueName, "Tên địa điểm", 120),
    venueAddress: textField(settings.venueAddress, "Địa chỉ", 200),
    mapPin: point || mapPin,
    timeline,
  };
}
