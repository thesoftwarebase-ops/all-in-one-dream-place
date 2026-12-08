import { NextResponse } from "next/server";
import { verifySession, bearerToken } from "@/lib/admin-auth";
import { getMediaSettings, setMediaSettings, removeMediaSettings } from "@/lib/media-settings";
import { resolveImageKitConfig } from "@/lib/imagekit";
import { site } from "@/data/site";

const ERR = site.dashboard.settingsMgr.errors;

async function authed(request) {
  return verifySession(bearerToken(request));
}

function denied() {
  return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}

// Keys never leave the server in full via GET — the dashboard only gets
// masked previews (the public key is masked too, for a consistent form).
function maskKey(k) {
  return `•••• ${String(k).slice(-4)}`;
}

async function summary() {
  const stored = await getMediaSettings();
  const env = resolveImageKitConfig({});
  const { publicKey, privateKey, urlEndpoint } = resolveImageKitConfig(stored);
  const source = stored.publicKey || stored.privateKey ? "dashboard" : env.publicKey || env.privateKey ? "env" : "none";
  return {
    urlEndpoint,
    hasPublicKey: Boolean(publicKey),
    publicKeyPreview: publicKey ? maskKey(publicKey) : "",
    hasPrivateKey: Boolean(privateKey),
    privateKeyPreview: privateKey ? maskKey(privateKey) : "",
    source
  };
}

export async function GET(request) {
  if (!(await authed(request))) return denied();
  try {
    return NextResponse.json({ ok: true, ...(await summary()) });
  } catch (e) {
    console.error("admin settings read error:", e);
    return NextResponse.json({ ok: false, error: ERR.saveFailed }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!(await authed(request))) return denied();
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: site.dashboard.errors.badRequest }, { status: 400 });
  }
  try {
    await setMediaSettings({
      urlEndpoint: body.urlEndpoint,
      publicKey: body.publicKey,
      privateKey: body.privateKey
    });
    return NextResponse.json({ ok: true, ...(await summary()) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message || ERR.saveFailed }, { status: 400 });
  }
}

// Forget the dashboard-saved keys — the server environment takes over.
export async function DELETE(request) {
  if (!(await authed(request))) return denied();
  try {
    await removeMediaSettings();
    return NextResponse.json({ ok: true, ...(await summary()) });
  } catch (e) {
    console.error("admin settings clear error:", e);
    return NextResponse.json({ ok: false, error: ERR.saveFailed }, { status: 400 });
  }
}
