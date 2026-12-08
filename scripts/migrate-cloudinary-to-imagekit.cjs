// One-time media migration: copies every asset under all-in-one-dream-place/
// from Cloudinary to ImageKit, preserving the exact folder + filename, so the
// relative paths stored in MongoDB keep working after NEXT_PUBLIC_MEDIA_URL is
// repointed at ImageKit. Idempotent: files already on ImageKit are skipped.
// Nothing is ever deleted from Cloudinary.
//
// Usage:
//   node scripts/migrate-cloudinary-to-imagekit.cjs --dry-run   (list only)
//   node scripts/migrate-cloudinary-to-imagekit.cjs             (copy)
//
// Keys: ImageKit = Dashboard -> Settings first, IMAGEKIT_* env fallback.
//       Cloudinary = CLOUDINARY_* in .env.local.
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const PREFIX = "all-in-one-dream-place/";
const UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";
const API_BASE = "https://api.imagekit.io/v1";

function loadEnv() {
  const out = {};
  try {
    const raw = fs
      .readFileSync(path.join(ROOT, ".env.local"), "utf8")
      .replace(/^\uFEFF/, "")
      .replace(/\r/g, "");
    for (const line of raw.split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) out[m[1]] = m[2].trim();
    }
  } catch {}
  return out;
}

function basic(user, secret = "") {
  return `Basic ${Buffer.from(`${user}:${secret}`).toString("base64")}`;
}

// "all-in-one-dream-place/services/abc123" + "webp"
//   -> { folder: "/all-in-one-dream-place/services/", fileName: "abc123.webp" }
function splitPublicId(publicId, format) {
  const name = format ? `${publicId}.${format}` : publicId;
  const slash = publicId.lastIndexOf("/");
  if (slash < 0) throw new Error(`Unexpected public_id: ${publicId}`);
  return {
    folder: `/${publicId.slice(0, slash + 1)}`,
    fileName: name.slice(slash + 1),
    filePath: `/${name}`
  };
}

async function listCloudinary(env, resourceType) {
  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const auth = basic(env.CLOUDINARY_API_KEY, env.CLOUDINARY_API_SECRET);
  const assets = [];
  let cursor = "";
  do {
    const url = new URL(`https://api.cloudinary.com/v1_1/${cloudName}/resources/${resourceType}`);
    url.searchParams.set("prefix", PREFIX);
    url.searchParams.set("type", "upload");
    url.searchParams.set("max_results", "500");
    if (cursor) url.searchParams.set("next_cursor", cursor);
    const res = await fetch(url, { headers: { Authorization: auth } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Cloudinary ${resourceType} list failed (${res.status})`);
    for (const r of data.resources || []) assets.push({ ...r, resourceType });
    cursor = data.next_cursor || "";
  } while (cursor);
  return assets;
}

// All filenames already in one ImageKit folder (paginated, cached per run).
async function folderFiles(privateKey, folder, cache) {
  if (cache.has(folder)) return cache.get(folder);
  const files = new Set();
  for (let skip = 0; skip < 5000; skip += 100) {
    const url = `${API_BASE}/files?path=${encodeURIComponent(folder)}&limit=100&skip=${skip}`;
    const res = await fetch(url, { headers: { Authorization: basic(privateKey) } });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || `ImageKit list failed (${res.status})`);
    const rows = Array.isArray(data) ? data : [];
    for (const f of rows) if (f.type === "file") files.add(f.filePath);
    if (rows.length < 100) break;
  }
  cache.set(folder, files);
  return files;
}

// Server-side upload with useUniqueFileName=false -> keeps our exact path.
async function uploadToImageKit(privateKey, { folder, fileName, bytes }) {
  const form = new FormData();
  form.append("file", new Blob([bytes]), fileName);
  form.append("fileName", fileName);
  form.append("folder", folder);
  form.append("useUniqueFileName", "false");
  const res = await fetch(UPLOAD_URL, {
    method: "POST",
    headers: { Authorization: basic(privateKey) },
    body: form
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.filePath) {
    throw new Error(data?.message || `ImageKit upload failed (${res.status})`);
  }
  return data;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const env = loadEnv();

  // Let the app modules read the same env the site uses.
  process.env.MONGODB_URI = process.env.MONGODB_URI || env.MONGODB_URI || "";
  process.env.MONGODB_DB = process.env.MONGODB_DB || env.MONGODB_DB || "";
  for (const k of ["IMAGEKIT_PUBLIC_KEY", "IMAGEKIT_PRIVATE_KEY", "IMAGEKIT_URL_ENDPOINT"]) {
    process.env[k] = process.env[k] || env[k] || "";
  }

  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    console.log("Cloudinary credentials are missing from .env.local (CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET).");
    process.exit(1);
  }

  const { getMediaSettings } = await import(pathToFileURL(path.join(ROOT, "lib", "media-settings.js")));
  const { resolveImageKitConfig } = await import(pathToFileURL(path.join(ROOT, "lib", "imagekit.js")));
  const stored = await getMediaSettings();
  const ik = resolveImageKitConfig(stored, { ...env, ...process.env });

  const source = stored.privateKey ? "Dashboard → Settings" : ik.privateKey ? "IMAGEKIT_* env" : "none";
  console.log(`ImageKit credentials: ${source}${ik.urlEndpoint ? ` (${ik.urlEndpoint})` : ""}`);
  if (!ik.privateKey) {
    console.log("No ImageKit private key found — save the keys in Dashboard → Settings (or set IMAGEKIT_* env).");
    process.exit(1);
  }

  console.log(`Listing Cloudinary assets under "${PREFIX}"…`);
  const assets = [...(await listCloudinary(env, "image")), ...(await listCloudinary(env, "video"))];
  const unique = [...new Map(assets.map((a) => [`${a.resourceType}:${a.public_id}`, a])).values()];
  if (!unique.length) {
    console.log("Nothing found on Cloudinary under the prefix — nothing to migrate.");
    process.exit(0);
  }
  console.log(`Found ${unique.length} asset(s).`);

  if (dryRun) {
    for (const a of unique) {
      const p = splitPublicId(a.public_id, a.format);
      console.log(`[dry-run] ${a.resourceType} ${p.filePath}  <-  ${a.secure_url}`);
    }
    console.log(`[dry-run] ${unique.length} asset(s) would be copied to ImageKit. Nothing was uploaded.`);
    process.exit(0);
  }

  const cache = new Map();
  let copied = 0;
  let skipped = 0;
  const failed = [];
  for (const a of unique) {
    let p;
    try {
      p = splitPublicId(a.public_id, a.format);
      const existing = await folderFiles(ik.privateKey, p.folder, cache);
      if (existing.has(p.filePath)) {
        skipped++;
        console.log(`[skip] ${p.filePath} (already on ImageKit)`);
        continue;
      }
      const dl = await fetch(a.secure_url);
      if (!dl.ok) throw new Error(`download failed (${dl.status})`);
      const bytes = Buffer.from(await dl.arrayBuffer());
      await uploadToImageKit(ik.privateKey, { folder: p.folder, fileName: p.fileName, bytes });
      existing.add(p.filePath);
      copied++;
      console.log(`[copy] ${p.filePath}`);
    } catch (e) {
      failed.push({ file: p?.filePath || a.public_id, error: e.message });
      console.log(`[fail] ${p?.filePath || a.public_id} — ${e.message}`);
    }
  }

  console.log("");
  console.log(`Copied: ${copied} · Skipped: ${skipped} · Failed: ${failed.length}`);
  if (failed.length) {
    console.log("Failed assets:");
    for (const f of failed) console.log(` - ${f.file} — ${f.error}`);
    process.exit(1);
  }
  console.log("Migration complete. Now set NEXT_PUBLIC_MEDIA_URL to your ImageKit endpoint and redeploy.");
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.log("Migration failed:", e.message);
    process.exit(1);
  });
}

module.exports = { splitPublicId, listCloudinary, folderFiles, uploadToImageKit };
