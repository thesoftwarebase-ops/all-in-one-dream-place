import { NextResponse } from "next/server";
import { verifySession, bearerToken } from "@/lib/admin-auth";
import { getUiText, setUiText } from "@/lib/content";
import { uiGroups } from "@/lib/ui-catalog";

async function authed(request) {
  return verifySession(bearerToken(request));
}

function denied() {
  return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}

export async function GET(request) {
  if (!(await authed(request))) return denied();
  try {
    return NextResponse.json({ ok: true, groups: uiGroups, value: await getUiText() });
  } catch (e) {
    console.error("website text read error:", e);
    return NextResponse.json({ ok: false, error: "Could not load website text." }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!(await authed(request))) return denied();
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  try {
    const value = await setUiText(body?.value);
    return NextResponse.json({ ok: true, value });
  } catch (e) {
    console.error("website text save error:", e);
    return NextResponse.json({ ok: false, error: "Could not save website text." }, { status: 500 });
  }
}
