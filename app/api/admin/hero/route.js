import { NextResponse } from "next/server";
import { verifySession, bearerToken } from "@/lib/admin-auth";
import { getHeroContentForAdmin, setHeroContent } from "@/lib/content";
import { site } from "@/data/site";

async function authed(request) {
  return verifySession(bearerToken(request));
}

function denied() {
  return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}

export async function GET(request) {
  if (!(await authed(request))) return denied();
  try {
    const hero = await getHeroContentForAdmin();
    return NextResponse.json({ ok: true, ...hero });
  } catch (e) {
    console.error("admin hero read error:", e);
    return NextResponse.json({ ok: false, error: "Could not load slides." }, { status: 500 });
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
    const saved = await setHeroContent({ slides: body.slides, note: body.note, noteTa: body.noteTa });
    return NextResponse.json({ ok: true, ...saved });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message || "Save failed." }, { status: 400 });
  }
}
