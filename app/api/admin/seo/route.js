import { NextResponse } from "next/server";
import { verifySession, bearerToken } from "@/lib/admin-auth";
import { getServices, getServiceKeywordOverrides, setServiceKeywordOverride } from "@/lib/content";
import { getWaNumber, site } from "@/data/site";
import {
  applyKeywordChange,
  buildSeoReport,
  hasKeywordOverride,
  serviceSeo
} from "@/lib/service-seo";

async function authed(request) {
  return verifySession(bearerToken(request));
}

function denied() {
  return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}

async function reportFor(services, overrides) {
  return buildSeoReport(services, site, {
    phone: getWaNumber(),
    keywordOverrides: overrides
  });
}

// Dashboard → Service SEO. Public tags are generated live from this same
// module; this endpoint returns the audit report and manages per-service
// keyword overrides (added / removed terms).
export async function GET(request) {
  if (!(await authed(request))) return denied();
  try {
    const [services, overrides] = await Promise.all([
      getServices(),
      getServiceKeywordOverrides()
    ]);
    return NextResponse.json({ ok: true, report: await reportFor(services, overrides) });
  } catch (e) {
    console.error("admin seo report error:", e);
    return NextResponse.json({ ok: false, error: "Could not build the SEO report." }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!(await authed(request))) return denied();
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }

  const slug = String(body?.slug || "").trim();
  const action = String(body?.action || "").trim();
  if (!slug || !["add", "update", "remove", "reset"].includes(action)) {
    return NextResponse.json({ ok: false, error: "Unknown keyword action." }, { status: 400 });
  }
  if ((action === "add" || action === "update") && !String(body?.keyword || "").trim()) {
    return NextResponse.json({ ok: false, error: "Enter a keyword first." }, { status: 400 });
  }
  if (action === "update" && !String(body?.oldKeyword || "").trim()) {
    return NextResponse.json({ ok: false, error: "The keyword to edit is missing." }, { status: 400 });
  }

  try {
    const services = await getServices();
    const service = services.find((s) => s.slug === slug);
    if (!service) {
      return NextResponse.json({ ok: false, error: "Unknown service." }, { status: 404 });
    }
    const overrides = await getServiceKeywordOverrides();
    const generated = serviceSeo(service, site, { phone: getWaNumber() }).generatedKeywords;
    const next =
      action === "reset"
        ? { added: [], removed: [] }
        : applyKeywordChange(generated, overrides[slug], {
            action,
            keyword: body.keyword,
            oldKeyword: body.oldKeyword
          });
    const saved = await setServiceKeywordOverride(slug, next);
    const all = { ...overrides };
    if (hasKeywordOverride(saved)) all[slug] = saved;
    else delete all[slug];
    return NextResponse.json({ ok: true, report: await reportFor(services, all) });
  } catch (e) {
    console.error("admin seo keyword update error:", e);
    return NextResponse.json(
      { ok: false, error: e.message || "Could not update keywords." },
      { status: 400 }
    );
  }
}
