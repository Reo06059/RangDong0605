export const defaultWeddingSettings = {
  groomName: "Minh Quân",
  brideName: "Thu Hà",
  groomPhoto: "",
  bridePhoto: "",
  groomQr: "",
  brideQr: "",
  musicDrive: "",
  musicYoutube: "",
  groomFamily: {
    father: "Trần Văn Hùng",
    mother: "Hạm Thị Lan",
    address: "39 Ngõ 12 Đặng Văn Ngữ, Đống Đa, Hà Nội",
  },
  brideFamily: {
    father: "Nguyễn Văn Bình",
    mother: "Phan Thị Hương",
    address: "18 Ngõ 68 Chùa Bộc, Cầu Giấy, Hà Nội",
  },
  groomRole: "Trưởng Nam",
  brideRole: "Út Nữ",
  ceremonyDate: "2026-05-24",
  ceremonyTime: "09:00",
  ceremonyTitle: "Lễ thành hôn được cử hành tại tư gia",
  ceremonyNote: "(tức ngày 8 tháng 4 năm Bính Ngọ)",
  albumPhotos: [
    "https://i.ibb.co/Ps8QBQDn/1174458a-fd65-41ed-b86c-626e9366faa2.webp",
    "https://i.ibb.co/XfwfRSH0/46095f86-8b18-45e5-a976-29bca1a0e81e.webp",
    "https://i.ibb.co/RkPYXBrt/6e886222-ae30-4a61-aa29-6a516fe20973.webp",
    "https://i.ibb.co/3YjnZqRD/069d9196-89c0-46cd-909d-e639c4bedfed.webp",
    "https://i.ibb.co/TMTGfkd4/1ab169c9-002e-4823-b565-88098c57e4d9.webp",
    "https://i.ibb.co/W4KZ3ZVN/51b92bed-5553-4fd0-833f-80eafebedf91.webp",
    "https://i.ibb.co/q3mZVBh8/3d851ee4-2624-4e33-9c00-e82ae1507c91.webp",
    "https://i.ibb.co/SDdBhLCm/296d082d-c2bf-4510-a9e3-c7bdea13f850.webp",
  ],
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

export const albumPhotoLimit = 24;

export function withWeddingDefaults(saved = {}) {
  return {
    ...defaultWeddingSettings,
    ...saved,
    groomFamily: { ...defaultWeddingSettings.groomFamily, ...saved.groomFamily },
    brideFamily: { ...defaultWeddingSettings.brideFamily, ...saved.brideFamily },
    ceremonyNote: saved.ceremonyNote ?? (
      saved.ceremonyDate && saved.ceremonyDate !== defaultWeddingSettings.ceremonyDate
        ? ""
        : defaultWeddingSettings.ceremonyNote
    ),
  };
}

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
  if (!url) return null;
  const shareHost = url.hostname === "drive.google.com";
  const downloadLink = url.hostname === "drive.usercontent.google.com" && /^\/download\/?$/.test(url.pathname);
  if (!shareHost && !downloadLink) return null;

  const filePath = url.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([\w-]+)(?:\/|$)/);
  const canUseQuery = downloadLink || /^\/(?:open|uc|thumbnail)\/?$/.test(url.pathname);
  const id = filePath?.[1] ?? (canUseQuery ? url.searchParams.get("id") : null);
  const resourceKey = url.searchParams.get("resourcekey");
  return /^[\w-]{10,200}$/.test(id ?? "") && (!resourceKey || /^[\w-]{1,200}$/.test(resourceKey))
    ? { id, resourceKey }
    : null;
}

export function getDriveAudioDownloadUrl(value) {
  const file = driveFile(value);
  if (!file) return "";

  const query = new URLSearchParams({ id: file.id, export: "download", confirm: "t" });
  if (file.resourceKey) query.set("resourcekey", file.resourceKey);
  return `https://drive.usercontent.google.com/download?${query}`;
}

export function getPortraitImageUrl(value) {
  const file = driveFile(value);
  if (!file) return "";

  const query = new URLSearchParams({ id: file.id, sz: "w1200" });
  if (file.resourceKey) query.set("resourcekey", file.resourceKey);
  return `https://drive.google.com/thumbnail?${query}`;
}

export function getAlbumImageUrl(value) {
  const url = publicHttpsUrl(value);
  if (!url) return "";
  return url.hostname === "drive.google.com" ? getPortraitImageUrl(value) : url.href;
}

export function getYoutubeVideoId(value) {
  const url = publicHttpsUrl(value);
  if (!url) return "";

  let id;
  if (url.hostname === "youtu.be" || url.hostname === "www.youtu.be") {
    id = url.pathname.match(/^\/([\w-]{11})\/?$/)?.[1];
  } else if (/^(?:(?:www|m|music)\.)?youtube\.com$/.test(url.hostname)) {
    id = url.pathname === "/watch"
      ? url.searchParams.get("v")
      : url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})\/?$/)?.[1];
  } else if (/^(?:www\.)?youtube-nocookie\.com$/.test(url.hostname)) {
    id = url.pathname.match(/^\/embed\/([\w-]{11})\/?$/)?.[1];
  }
  return typeof id === "string" && /^[\w-]{11}$/.test(id) ? id : "";
}

function coordinates(value) {
  const parts = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(value);
  if (!parts || Math.abs(Number(parts[1])) > 90 || Math.abs(Number(parts[2])) > 180) return "";
  return `${parts[1]},${parts[2]}`;
}

export function getShortMapsUrl(value) {
  const url = publicHttpsUrl(value);
  if (!url) return null;
  if (url.hostname === "maps.app.goo.gl" && /^\/[\w-]+\/?$/.test(url.pathname)) return url;
  if (url.hostname === "goo.gl" && /^\/maps\/[\w-]+\/?$/.test(url.pathname)) return url;
  return null;
}

function fullMapsUrl(value) {
  const url = publicHttpsUrl(value);
  if (!url) return null;
  if (mapsHost.test(url.hostname) && (/^\/maps(?:\/|$)/.test(url.pathname) || (
    url.hostname.startsWith("maps.") && url.pathname === "/" && url.searchParams.has("q")
  ))) return url;
  return null;
}

export function getMapsQuery(value) {
  const directPoint = coordinates(value);
  if (directPoint) return directPoint;

  const url = fullMapsUrl(value);
  if (!url) return "";

  const pin = url.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)(?=[!/]|$)/);
  if (pin) {
    const point = coordinates(`${pin[1]},${pin[2]}`);
    if (point) return point;
  }

  const search = url.searchParams.get("query")?.trim() || url.searchParams.get("q")?.trim();
  if (search) return search;

  const place = url.pathname.match(/\/(?:place|search)\/([^/@][^/]*)/)?.[1];
  if (place) {
    try {
      return decodeURIComponent(place.replace(/\+/g, " "));
    } catch {
      return "";
    }
  }
  return coordinates(url.pathname.match(/@(-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?)(?=[,/]|$)/)?.[1] ?? "");
}

export function getWeddingMap({ mapPin, venueName, venueAddress }, mapQuery) {
  const url = fullMapsUrl(mapPin) ?? getShortMapsUrl(mapPin);
  const query = getMapsQuery(mapPin) || mapQuery || `${venueName}, ${venueAddress}`;
  const embed = new URLSearchParams({ q: query, output: "embed" });
  const search = new URLSearchParams({ api: "1", query });
  return {
    embedUrl: url?.pathname === "/maps/embed" && url.searchParams.has("pb")
      ? url.href
      : `https://www.google.com/maps?${embed}`,
    directionsUrl: url?.href || `https://www.google.com/maps/search/?${search}`,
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

function qrField(value, label) {
  const link = textField(value, label, 1500, false);
  if (link && !getAlbumImageUrl(link)) {
    throw new Error(`${label} cần dùng link chia sẻ tệp Google Drive hoặc link ảnh HTTPS.`);
  }
  return link;
}

function familyFields(family, side) {
  return {
    father: textField(family.father, `Tên bố ${side}`, 65, false),
    mother: textField(family.mother, `Tên mẹ ${side}`, 65, false),
    address: textField(family.address, `Địa chỉ ${side}`, 200, false),
  };
}

function albumFields(photos) {
  if (!Array.isArray(photos) || photos.length > albumPhotoLimit) {
    throw new Error(`Album chứa tối đa ${albumPhotoLimit} ảnh.`);
  }
  return photos.map((value, index) => {
    const label = `Link ảnh ${index + 1}`;
    const link = textField(value, label, 1500);
    if (!getAlbumImageUrl(link)) {
      throw new Error(`${label} cần dùng link chia sẻ tệp Google Drive hoặc link ảnh HTTPS.`);
    }
    return link;
  });
}

export function normalizeWeddingSettings(settings) {
  if (!settings || !Array.isArray(settings.timeline) || settings.timeline.length > 12) {
    throw new Error("Lịch trình được phép có tối đa 12 mục.");
  }

  const mapPin = textField(settings.mapPin, "Ghim Google Maps", 2048, false);
  const point = coordinates(mapPin);
  if (mapPin && !point && !fullMapsUrl(mapPin) && !getShortMapsUrl(mapPin)) {
    throw new Error("Nhập link Google Maps hoặc tọa độ hợp lệ theo dạng vĩ độ, kinh độ.");
  }

  const weddingDate = dateField(settings.weddingDate, "Ngày tiệc cưới");
  const timeline = settings.timeline.map((item, index) => ({
    time: timeField(item?.time, `Giờ của mục ${index + 1}`),
    label: textField(item?.label, `Tên của mục ${index + 1}`, 80),
  }));
  timeline.sort((first, second) => first.time.localeCompare(second.time));
  const details = withWeddingDefaults({ ...settings, ceremonyDate: settings.ceremonyDate || weddingDate });
  const musicDrive = textField(details.musicDrive, "Link nhạc Google Drive", 2048, false);
  if (musicDrive && !getDriveAudioDownloadUrl(musicDrive)) {
    throw new Error("Nhập link chia sẻ của một tệp âm thanh trên Google Drive.");
  }
  const musicYoutube = textField(details.musicYoutube, "Link nhạc YouTube", 2048, false);
  if (musicYoutube && !getYoutubeVideoId(musicYoutube)) {
    throw new Error("Nhập link của một video YouTube để dùng làm nhạc nền.");
  }

  return {
    groomName: textField(settings.groomName, "Tên chú rể", 65),
    brideName: textField(settings.brideName, "Tên cô dâu", 65),
    groomPhoto: photoField(settings.groomPhoto, "Ảnh chú rể"),
    bridePhoto: photoField(settings.bridePhoto, "Ảnh cô dâu"),
    groomQr: qrField(details.groomQr, "Mã QR nhà trai"),
    brideQr: qrField(details.brideQr, "Mã QR nhà gái"),
    musicDrive,
    musicYoutube,
    groomFamily: familyFields(details.groomFamily, "nhà trai"),
    brideFamily: familyFields(details.brideFamily, "nhà gái"),
    groomRole: textField(details.groomRole, "Vai vế chú rể", 65, false),
    brideRole: textField(details.brideRole, "Vai vế cô dâu", 65, false),
    ceremonyDate: dateField(settings.ceremonyDate || weddingDate, "Ngày làm lễ"),
    ceremonyTime: timeField(settings.ceremonyTime, "Giờ làm lễ"),
    ceremonyTitle: textField(details.ceremonyTitle, "Thông tin địa điểm làm lễ", 160, false),
    ceremonyNote: textField(details.ceremonyNote, "Ghi chú ngày làm lễ", 160, false),
    albumPhotos: albumFields(details.albumPhotos),
    weddingDate,
    weddingTime: timeField(settings.weddingTime, "Giờ tiệc cưới"),
    venueName: textField(settings.venueName, "Tên địa điểm", 120),
    venueAddress: textField(settings.venueAddress, "Địa chỉ", 200),
    mapPin: point || mapPin,
    timeline,
  };
}
