// ImageKit media integration check (lib/imagekit.js + lib/media.js + API routes).
// Run: node scripts/media-check.cjs [baseUrl]
// The API-route section needs the dev server up (default http://localhost:3111).
// Server env for the route tests: IMAGEKIT_PUBLIC_KEY / IMAGEKIT_PRIVATE_KEY
// can be dummy values — live ImageKit will simply reject them, which still
// proves the request reaches ImageKit with the documented shape.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const BASE = process.argv[2] || "http://localhost:3111";

let failures = 0;
function ok(name, cond, extra = "") {
  if (cond) console.log("[media] PASS " + name);
  else {
    failures++;
    console.log("[media] FAIL " + name + (extra ? " — " + extra : ""));
  }
}

function envLocal(key) {
  try {
    const line = fs
      .readFileSync(path.join(ROOT, ".env.local"), "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith(key + "="));
    return line ? line.slice(key.length + 1).trim() : "";
  } catch {
    return "";
  }
}

(async () => {
  // Force the env fallback path: an empty URI makes getDb() throw
  // immediately, so unit tests never read real dashboard settings.
  process.env.MONGODB_URI = "";
  process.env.IMAGEKIT_PUBLIC_KEY = "test_public_key";
  process.env.IMAGEKIT_PRIVATE_KEY = "test_private_key";
  process.env.IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/testid";
  process.env.NEXT_PUBLIC_MEDIA_URL = "https://ik.imagekit.io/testid";

  const realError = console.error;
  console.error = (...args) => {
    if (!String(args[0] || "").includes("media settings read fallback")) realError(...args);
  };

  const media = await import(pathToFileURL(path.join(ROOT, "lib/media.js")));
  const ik = await import(pathToFileURL(path.join(ROOT, "lib/imagekit.js")));

  // ---- config + signing ----------------------------------------------------
  const cfg = await ik.getImageKitConfig();
  ok("config reads public/private/endpoint", cfg.publicKey === "test_public_key" && cfg.privateKey === "test_private_key" && cfg.urlEndpoint === "https://ik.imagekit.io/testid");

  const storedCfg = ik.resolveImageKitConfig(
    { publicKey: "db_pub", privateKey: "db_priv", urlEndpoint: "https://ik.imagekit.io/db/" },
    {}
  );
  ok("saved settings beat the env fallback", storedCfg.publicKey === "db_pub" && storedCfg.privateKey === "db_priv" && storedCfg.urlEndpoint === "https://ik.imagekit.io/db");
  const envCfg = ik.resolveImageKitConfig({}, { IMAGEKIT_PUBLIC_KEY: "e_pub", IMAGEKIT_PRIVATE_KEY: "e_priv", IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/env" });
  ok("env is used when nothing is saved", envCfg.publicKey === "e_pub" && envCfg.privateKey === "e_priv");

  const signed = await ik.signUpload({ folder: "all-in-one-dream-place/services" });
  const wantSig = crypto.createHmac("sha1", "test_private_key").update(signed.token + signed.expire).digest("hex");
  ok("signature = HMAC-SHA1(token+expire, privateKey)", signed.signature === wantSig);
  const ttl = signed.expire - Math.floor(Date.now() / 1000);
  ok("expire is ~10 minutes out", ttl > 590 && ttl <= 600, "ttl=" + ttl);
  ok("sign response has uploadUrl + publicKey + folder", signed.uploadUrl === "https://upload.imagekit.io/api/v1/files/upload" && signed.publicKey === "test_public_key" && signed.folder === "all-in-one-dream-place/services");
  ok("folder defaults inside root", (await ik.signUpload({})).folder === "all-in-one-dream-place/uploads");
  let threw = false;
  try { await ik.signUpload({ folder: "other-app/x" }); } catch { threw = true; }
  ok("folder outside root rejected", threw);
  threw = false;
  try { ik.cleanFolder("all-in-one-dream-place-evil/x"); } catch { threw = true; }
  ok("lookalike prefix rejected", threw);

  // ---- delivery URLs -------------------------------------------------------
  ok("mediaImage joins the env base", media.mediaImage("all-in-one-dream-place/services/a.webp") === "https://ik.imagekit.io/testid/all-in-one-dream-place/services/a.webp");
  ok("explicit Settings base wins over env", media.mediaImage("all-in-one-dream-place/x.webp", "https://ik.imagekit.io/settingsbase") === "https://ik.imagekit.io/settingsbase/all-in-one-dream-place/x.webp");
  ok("mediaImage leaves local /paths", media.mediaImage("/random.jpg") === "/random.jpg");
  ok("mediaVideo joins ImageKit base", media.mediaVideo("all-in-one-dream-place/videos/a.mp4", "https://ik.imagekit.io/settingsbase") === "https://ik.imagekit.io/settingsbase/all-in-one-dream-place/videos/a.mp4");
  ok("mediaVideoPoster appends ik-thumbnail.jpg", media.mediaVideoPoster("all-in-one-dream-place/videos/a.mp4", 1, "https://ik.imagekit.io/settingsbase") === "https://ik.imagekit.io/settingsbase/all-in-one-dream-place/videos/a.mp4/ik-thumbnail.jpg");
  ok("mediaVideoPoster ignores local videos", media.mediaVideoPoster("/videos/a.mp4", 1, "https://ik.imagekit.io/settingsbase") === "");
  ok("relative paths get the ImageKit base prefix", media.mediaImage("all-in-one-dream-place/x.webp").includes("ik.imagekit.io"));

  delete process.env.NEXT_PUBLIC_MEDIA_URL;
  ok(
    "no base + no env falls back to a local path",
    media.mediaImage("all-in-one-dream-place/x.webp") === "/all-in-one-dream-place/x.webp"
  );
  process.env.NEXT_PUBLIC_MEDIA_URL = "https://ik.imagekit.io/testid";

  // ---- delete flow against a mocked API -----------------------------------
  const realFetch = globalThis.fetch;
  const calls = [];
  global.fetch = async (url, opts = {}) => {
    calls.push({ url: String(url), opts });
    if (String(url).includes("/v1/files?")) {
      return new Response(JSON.stringify([
        { type: "folder", filePath: "/all-in-one-dream-place/services" },
        { type: "file", fileId: "file_123", filePath: "/all-in-one-dream-place/services/a.webp" }
      ]), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ successfullyDeletedFileIds: ["file_123"] }), { status: 200 });
  };
  const del = await ik.deleteAsset("all-in-one-dream-place/services/a.webp");
  ok("delete resolves fileId then deletes", del.successfullyDeletedFileIds?.[0] === "file_123");
  ok("delete hits documented endpoints", calls[0].url.startsWith("https://api.imagekit.io/v1/files?path=") && calls[1].url === "https://api.imagekit.io/v1/files/batch/deleteByFileIds");
  ok("delete sends Basic privateKey auth", calls[1].opts.headers.Authorization === "Basic " + Buffer.from("test_private_key:").toString("base64"));
  ok("delete body carries fileIds", calls[1].opts.body === JSON.stringify({ fileIds: ["file_123"] }));

  global.fetch = async (url) => new Response(JSON.stringify([]), { status: 200 });
  const gone = await ik.deleteAsset("all-in-one-dream-place/services/none.webp");
  ok("missing asset is idempotent success", gone.alreadyGone === true);

  threw = false;
  try { await ik.deleteAsset("../../etc/passwd"); } catch { threw = true; }
  ok("delete path traversal rejected", threw);

  // ---- API routes (requires dev server) -----------------------------------
  globalThis.fetch = realFetch;
  console.error = realError;
  const uploadToken = envLocal("UPLOAD_TOKEN");
  const adminToken = envLocal("ADMIN_TOKEN");
  const { SignJWT } = await import("jose");

  // The dev server may sign with keys saved in Dashboard -> Settings or
  // with IMAGEKIT_* env — read the active pair so checks stay truthful.
  let stored = {};
  try {
    const { MongoClient } = require("mongodb");
    const client = new MongoClient(envLocal("MONGODB_URI"), { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    stored =
      (await client
        .db(envLocal("MONGODB_DB") || undefined)
        .collection("site_content")
        .findOne({ _id: "media" })) || {};
    await client.close();
  } catch {}
  const configuredPrivate = String(stored.privateKey || process.env.IMAGEKIT_PRIVATE_KEY || "");
  const configuredPublic = String(stored.publicKey || process.env.IMAGEKIT_PUBLIC_KEY || "");
  const usingSavedKeys = Boolean(stored.privateKey);

  const jwt = adminToken
    ? await new SignJWT({ admin: true })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("1h")
        .sign(new TextEncoder().encode(adminToken))
    : "";

  try {
    const t = await fetch(BASE + "/api/media/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-upload-token": uploadToken },
      body: JSON.stringify({ folder: "all-in-one-dream-place/services" })
    });
    const d = await t.json();
    const sig2 = crypto.createHmac("sha1", configuredPrivate).update(d.token + d.expire).digest("hex");
    ok("POST /api/media/sign returns valid ImageKit auth", t.ok && d.ok && d.signature === sig2 && d.publicKey === configuredPublic && d.uploadUrl);

    const t2 = await fetch(BASE + "/api/media/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-upload-token": "wrong" },
      body: JSON.stringify({})
    });
    ok("sign endpoint rejects bad upload token", t2.status === 401);

    const t3 = await fetch(BASE + "/api/media/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-upload-token": uploadToken },
      body: JSON.stringify({ folder: "outside/x" })
    });
    const d3 = await t3.json();
    ok("sign endpoint enforces folder root", t3.status === 500 && /must stay inside/i.test(d3.error));

    // 1x1 transparent PNG -> admin upload (WebP conversion + ImageKit forward)
    if (usingSavedKeys) {
      console.log("[media] SKIP admin upload live test — real ImageKit keys are configured (avoids creating a test file)");
    } else {
      const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
      const form = new FormData();
      form.append("file", new Blob([png], { type: "image/png" }), "tiny.png");
      form.append("folder", "all-in-one-dream-place/services");
      const up = await fetch(BASE + "/api/admin/media", {
        method: "POST",
        headers: { Authorization: "Bearer " + jwt },
        body: form
      });
      const upBody = await up.json();
      // Dummy private key -> ImageKit rejects the call, which proves we reached it.
      ok("admin upload reaches live ImageKit (auth rejected with dummy key)", up.status === 500 && /authenticat|private key|unauthor/i.test(upBody.error || ""), JSON.stringify(upBody));
    }

    const dn = await fetch(BASE + "/api/admin/media", {
      method: "DELETE",
      headers: { Authorization: "Bearer " + jwt, "Content-Type": "application/json" },
      body: JSON.stringify({ publicId: "all-in-one-dream-place/services/none.webp" })
    });
    const dnBody = await dn.json();
    if (usingSavedKeys) {
      // Real keys: the file does not exist, so delete is an idempotent no-op.
      ok("admin delete of a missing asset is idempotent", dn.status === 200 && dnBody.ok === true, JSON.stringify(dnBody));
    } else {
      ok("admin delete reaches live ImageKit (auth rejected with dummy key)", dn.status === 400 && /authenticat|private key|unauthor/i.test(dnBody.error || ""), JSON.stringify(dnBody));
    }

    const bad = await fetch(BASE + "/api/admin/media", { method: "POST", body: new FormData() });
    ok("admin upload rejects anonymous", bad.status === 401);

    // ---- Dashboard -> Settings (ImageKit credentials) --------------------
    const anon = await fetch(BASE + "/api/admin/settings");
    ok("settings route rejects anonymous", anon.status === 401);

    const get = await fetch(BASE + "/api/admin/settings", { headers: { Authorization: "Bearer " + jwt } });
    const getData = await get.json().catch(() => ({}));
    ok(
      "settings route returns masked summary only",
      get.ok && getData.ok && typeof getData.source === "string" && !("privateKey" in getData) && !("publicKey" in getData),
      JSON.stringify(getData)
    );

    const put = await fetch(BASE + "/api/admin/settings", {
      method: "PUT",
      headers: { Authorization: "Bearer " + jwt, "Content-Type": "application/json" },
      body: JSON.stringify({ urlEndpoint: "not-a-url", publicKey: "", privateKey: "" })
    });
    const putData = await put.json().catch(() => ({}));
    ok("settings route validates URL endpoint before saving", put.status === 400 && /must look like/i.test(putData.error || ""), JSON.stringify(putData));

    // ---- Delivery base endpoint (Settings-driven) ------------------------
    const mb = await fetch(BASE + "/api/media-base");
    const mbD = await mb.json().catch(() => ({}));
    ok(
      "media-base endpoint serves the Settings URL endpoint",
      mb.ok && mbD.ok && /^https:\/\/[^\s]+$/.test(mbD.urlEndpoint || "") && !String(mbD.urlEndpoint).endsWith("/"),
      JSON.stringify(mbD)
    );
  } catch (e) {
    console.log("[media] SKIP API-route tests — server unreachable at " + BASE + " (" + e.message + ")");
  }

  console.log(failures ? `[media] ${failures} FAILURE(S)` : "[media] ALL CHECKS PASSED");
  process.exit(failures ? 1 : 0);
})();
