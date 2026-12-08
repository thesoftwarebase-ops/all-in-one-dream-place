// SERVER-ONLY ImageKit management (uploads, deletes).
// Never import this from a client component — the private key lives here.
// Delivery (public URLs) is separate: lib/media.js + NEXT_PUBLIC_MEDIA_URL.
//
// Credentials come from Dashboard -> Settings (MongoDB) and fall back to
// IMAGEKIT_* env vars so a fresh deploy works before the dashboard is used.
//
// COOLIFY SWAP PLAN: when media moves self-hosted, reimplement the
// exported functions below against your own server. Components and
// delivery URLs don't change.
import crypto from "node:crypto";
import { getMediaSettings } from "./media-settings.js";

if (typeof window !== "undefined") {
  throw new Error("lib/imagekit.js is server-only — do not import from client components");
}

const AUTH_EXPIRE_SECONDS = 10 * 60; // client-side upload auth params live 10 minutes
export const IMAGEKIT_UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";
const API_BASE = "https://api.imagekit.io/v1";

const ROOT_FOLDER = "all-in-one-dream-place";

// Merge order: Dashboard -> Settings wins, env is the fallback.
// Pure so it can be unit-tested without a database.
export function resolveImageKitConfig(stored = {}, env = process.env) {
  return {
    publicKey: stored.publicKey || env.IMAGEKIT_PUBLIC_KEY || "",
    privateKey: stored.privateKey || env.IMAGEKIT_PRIVATE_KEY || "",
    urlEndpoint: (stored.urlEndpoint || env.IMAGEKIT_URL_ENDPOINT || "").replace(/\/+$/, "")
  };
}

export async function getImageKitConfig() {
  const stored = await getMediaSettings();
  const { publicKey, privateKey, urlEndpoint } = resolveImageKitConfig(stored);
  if (!publicKey || !privateKey) {
    throw new Error("ImageKit keys are not configured — save them in Dashboard → Settings");
  }
  return { publicKey, privateKey, urlEndpoint };
}

// Basic auth for ImageKit's REST API is "<private key>:".
export function basicAuthHeader(privateKey) {
  return `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;
}

export function cleanFolder(folder) {
  const f = String(folder || `${ROOT_FOLDER}/uploads`)
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");
  if (f !== ROOT_FOLDER && !f.startsWith(`${ROOT_FOLDER}/`)) {
    throw new Error(`Folder must stay inside "${ROOT_FOLDER}"`);
  }
  return f;
}

// Auth params for direct browser -> ImageKit uploads.
// Client posts multipart to IMAGEKIT_UPLOAD_URL with: file, fileName,
// publicKey, token, expire, signature (+ folder, useUniqueFileName…).
// Signature = HMAC-SHA1(token + expire) keyed with the private key.
// The private key never leaves the server.
export async function signUpload({ folder } = {}) {
  const { publicKey, privateKey } = await getImageKitConfig();
  const clean = cleanFolder(folder);
  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + AUTH_EXPIRE_SECONDS;
  const signature = crypto.createHmac("sha1", privateKey).update(token + expire).digest("hex");
  return { publicKey, token, expire, signature, folder: clean, uploadUrl: IMAGEKIT_UPLOAD_URL };
}

// ImageKit deletes need a fileId; resolve it from the stored path
// ("folder/name.ext"). Folders are small (<=15 shots per service).
async function findFileId(filePath) {
  const { privateKey } = await getImageKitConfig();
  const folder = filePath.slice(0, filePath.lastIndexOf("/") + 1);
  const headers = { Authorization: basicAuthHeader(privateKey) };
  for (let page = 0; page < 10; page++) {
    const url = `${API_BASE}/files?path=${encodeURIComponent(folder)}&limit=100&skip=${page * 100}`;
    const res = await fetch(url, { headers });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || "ImageKit list failed");
    const files = Array.isArray(data) ? data : [];
    const hit = files.find((f) => f.type === "file" && f.filePath === filePath);
    if (hit) return hit.fileId;
    if (files.length < 100) return null;
  }
  return null;
}

// Delete by stored path. Idempotent: an asset already gone counts as success.
export async function deleteAsset(path) {
  const clean = String(path || "").replace(/^\/+/, "");
  if (!clean) throw new Error("Nothing to delete.");
  cleanFolder(clean); // path-traversal guard
  const { privateKey } = await getImageKitConfig();
  const filePath = `/${clean}`;
  const fileId = await findFileId(filePath);
  if (!fileId) return { alreadyGone: true };
  const res = await fetch(`${API_BASE}/files/batch/deleteByFileIds`, {
    method: "POST",
    headers: { Authorization: basicAuthHeader(privateKey), "Content-Type": "application/json" },
    body: JSON.stringify({ fileIds: [fileId] })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || "ImageKit delete failed");
  }
  return data;
}
