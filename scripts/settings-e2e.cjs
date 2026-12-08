// TEMP E2E: proves Dashboard -> Settings keys drive the ImageKit pipeline.
// Server must run with MONGODB_DB=<temp db> and WITHOUT IMAGEKIT_* env vars.
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");

const BASE = process.argv[2] || "http://localhost:3112";
const ROOT = path.join(__dirname, "..");

function envLocal(key) {
  const line = fs
    .readFileSync(path.join(ROOT, ".env.local"), "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith(key + "="));
  return line ? line.slice(key.length + 1).trim() : "";
}

let failed = 0;
const ok = (name, cond, extra = "") => {
  if (cond) console.log("[e2e] PASS " + name);
  else {
    failed++;
    console.log("[e2e] FAIL " + name + (extra ? " — " + extra : ""));
  }
};

(async () => {
  const { SignJWT } = await import("jose");
  const jwt = await new SignJWT({ admin: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(envLocal("ADMIN_TOKEN")));
  const uploadToken = envLocal("UPLOAD_TOKEN");

  const sign = () =>
    fetch(BASE + "/api/media/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-upload-token": uploadToken },
      body: "{}"
    }).then(async (r) => ({ status: r.status, d: await r.json().catch(() => ({})) }));

  // 1. No env keys, nothing saved -> signing must fail.
  let r = await sign();
  ok("signing fails before any keys are saved", r.status === 500 && /not configured/i.test(r.d.error || ""), JSON.stringify(r));

  // 2. Save keys through the dashboard API (temporary DB).
  const put = await fetch(BASE + "/api/admin/settings", {
    method: "PUT",
    headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      urlEndpoint: "https://ik.imagekit.io/e2etest",
      publicKey: "public_e2e_key_123456",
      privateKey: "private_e2e_key_654321"
    })
  });
  const putD = await put.json().catch(() => ({}));
  ok("dashboard save accepted", put.ok && putD.ok && putD.source === "dashboard", JSON.stringify(putD));
  ok("save returns masked previews only", putD.privateKeyPreview?.includes("4321") && putD.publicKeyPreview?.includes("3456") && !("privateKey" in putD));

  // 3. Signing now works with EXACTLY the saved private key.
  r = await sign();
  const wantSig = crypto.createHmac("sha1", "private_e2e_key_654321").update((r.d.token || "") + (r.d.expire || "")).digest("hex");
  ok("signing uses keys from Settings", r.status === 200 && r.d.ok && r.d.signature === wantSig && r.d.publicKey === "public_e2e_key_123456", JSON.stringify(r.d));

  // 4. The admin upload path reads the same saved key (ImageKit rejects the dummy).
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  const form = new FormData();
  form.append("file", new Blob([png], { type: "image/png" }), "tiny.png");
  form.append("folder", "all-in-one-dream-place/services");
  const up = await fetch(BASE + "/api/admin/media", { method: "POST", headers: { Authorization: `Bearer ${jwt}` }, body: form });
  const upD = await up.json().catch(() => ({}));
  ok("upload path uses the saved key (live ImageKit rejects dummy)", up.status === 500 && /authenticat|private key|unauthor/i.test(upD.error || ""), JSON.stringify(upD));

  // 5. Dashboard page renders.
  const dash = await fetch(BASE + "/dashboard");
  ok("dashboard page renders", dash.status === 200);

  // 6. Forget saved keys -> falls back (nothing) and signing fails again.
  const del = await fetch(BASE + "/api/admin/settings", { method: "DELETE", headers: { Authorization: `Bearer ${jwt}` } });
  const delD = await del.json().catch(() => ({}));
  ok("forget flips back to env/none", del.ok && delD.ok && delD.source === "none", JSON.stringify(delD));
  r = await sign();
  ok("signing fails again after forget", r.status === 500 && /not configured/i.test(r.d.error || ""), JSON.stringify(r));

  console.log(failed ? `[e2e] ${failed} FAILURE(S)` : "[e2e] ALL CHECKS PASSED");
  process.exit(failed ? 1 : 0);
})();
