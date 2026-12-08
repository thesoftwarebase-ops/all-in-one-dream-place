// Central media URL builder. Components must NOT build storage URLs.
// Delivery base = Dashboard -> Settings "URL endpoint", resolved at runtime:
// server components call getMediaBase(); client components read the same
// value from MediaBaseProvider. NEXT_PUBLIC_MEDIA_URL is the last-resort
// fallback for a fresh install where Settings has not been saved yet.
function envBase() {
  return (process.env.NEXT_PUBLIC_MEDIA_URL || "").replace(/\/+$/, "");
}

function baseOf(base) {
  return typeof base === "string" ? base.replace(/\/+$/, "") : envBase();
}

function isCloudinary(base) {
  return base.includes("cloudinary.com");
}

function isImageKit(base) {
  return base.includes("imagekit.io");
}

function alreadyHasUploadSegment(base) {
  return base.includes("/video/upload") || base.includes("/image/upload") || base.includes("/upload/");
}

function join(base, path) {
  const clean = String(path || "").replace(/^\/+/, "");
  if (!clean) return base || "/";
  if (!base) return `/${clean}`;
  return `${base}/${clean}`;
}

// Generic file (posters, local fallbacks)
export function mediaUrl(path, base) {
  return join(baseOf(base), path);
}

// Video delivery: leading "/" = local /public file, returned as-is.
// Otherwise prefixed with the resolved media base.
export function mediaVideo(path, base) {
  const clean = String(path || "");
  if (clean.startsWith("/")) return clean;
  const b = baseOf(base);
  const stripped = clean.replace(/^\/+/, "");
  if (!b) return `/${stripped}`;
  if (isCloudinary(b) && !alreadyHasUploadSegment(b)) {
    return `${b}/video/upload/${stripped}`;
  }
  return `${b}/${stripped}`;
}

// Poster frame pulled from the stored video itself.
// ImageKit: append /ik-thumbnail.jpg to the video path.
// Cloudinary: so_<seconds> transform (legacy bases only).
// Local /public videos return "" — pair them with a poster image instead.
export function mediaVideoPoster(videoPath, seconds = 1, base) {
  const raw = String(videoPath || "");
  if (!raw || raw.startsWith("/")) return "";
  const b = baseOf(base);
  if (!b) return "";
  const stripped = raw.replace(/^\/+/, "");
  if (isImageKit(b)) {
    return `${b}/${stripped}/ik-thumbnail.jpg`;
  }
  const clean = stripped.replace(/\.[a-z0-9]+$/i, "");
  if (!clean) return "";
  if (isCloudinary(b) && !alreadyHasUploadSegment(b)) {
    return `${b}/video/upload/so_${seconds}/${clean}.jpg`;
  }
  return "";
}

// Image delivery: leading "/" = local /public file, returned as-is.
export function mediaImage(path, base) {
  const raw = String(path || "");
  if (raw.startsWith("/")) return raw;
  const b = baseOf(base);
  const clean = String(path || "").replace(/^\/+/, "");
  if (!b) return `/${clean}`;
  if (isCloudinary(b) && !alreadyHasUploadSegment(b)) {
    return `${b}/image/upload/${clean}`;
  }
  return `${b}/${clean}`;
}
