// SERVER-ONLY storage for the ImageKit credentials entered in
// Dashboard -> Settings. Environment variables are the fallback so the
// very first deploy works before anyone visits the dashboard.
// Never import this from a client component — the private key lives here.
import { getDb } from "./db.js";
import { site } from "../data/site.js";

const ERR = () => site.dashboard.settingsMgr.errors;
const URL_RE = /^https:\/\/[^\s/]+\.[^\s/]+(?:\/[^\s/]+)*$/i;

export function cleanUrlEndpoint(v) {
  const url = String(v || "").trim().replace(/\/+$/, "");
  if (!url) return "";
  if (!URL_RE.test(url) || url.length > 200) throw new Error(ERR().urlInvalid);
  return url;
}

function cleanKey(v) {
  const k = String(v || "").trim();
  if (!k) return "";
  if (/\s/.test(k) || k.length < 8 || k.length > 200) throw new Error(ERR().keyInvalid);
  return k;
}

// Current dashboard-saved settings. No document (or DB down) = all empty
// and lib/imagekit.js falls back to process.env.
export async function getMediaSettings() {
  try {
    const db = await getDb();
    const doc = await db.collection("site_content").findOne({ _id: "media" });
    if (doc) {
      return {
        urlEndpoint: typeof doc.urlEndpoint === "string" ? doc.urlEndpoint : "",
        publicKey: typeof doc.publicKey === "string" ? doc.publicKey : "",
        privateKey: typeof doc.privateKey === "string" ? doc.privateKey : ""
      };
    }
  } catch (e) {
    console.error("media settings read fallback:", e.message || e);
  }
  return { urlEndpoint: "", publicKey: "", privateKey: "" };
}

// Dashboard save semantics: empty/absent field keeps whatever is stored,
// a filled field replaces it. DELETE below forgets everything saved here.
export async function setMediaSettings({ urlEndpoint, publicKey, privateKey } = {}) {
  const db = await getDb();
  const stored = (await db.collection("site_content").findOne({ _id: "media" })) || {};
  const pick = (incoming, key) =>
    incoming === undefined || String(incoming).trim() === "" ? String(stored[key] || "") : incoming;
  const next = {
    urlEndpoint: cleanUrlEndpoint(pick(urlEndpoint, "urlEndpoint")),
    publicKey: cleanKey(pick(publicKey, "publicKey")),
    privateKey: cleanKey(pick(privateKey, "privateKey"))
  };
  if (!next.urlEndpoint && !next.publicKey && !next.privateKey) throw new Error(ERR().keysRequired);
  await db.collection("site_content").updateOne(
    { _id: "media" },
    { $set: { ...next, updatedAt: new Date() } },
    { upsert: true }
  );
  return next;
}

export async function removeMediaSettings() {
  const db = await getDb();
  await db.collection("site_content").updateOne(
    { _id: "media" },
    { $set: { urlEndpoint: "", publicKey: "", privateKey: "", updatedAt: new Date() } },
    { upsert: true }
  );
}
