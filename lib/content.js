import { getDb } from "./db";
import { site, services as seedServices } from "@/data/site";
import { contentTa, heroTa, servicesTa, servicesSubtopicTa } from "@/data/site-ta";
import { uiDefaults, uiCatalog } from "./ui-catalog";
import { cleanKeywordOverride, hasKeywordOverride } from "./service-seo.js";

// Editable site content lives in MongoDB, with site.js as the seed
// and fallback. Pattern: read DB first, fall back to site.js so the
// site (and the build) never breaks when the database is unreachable.

const str = (x) => String(x ?? "").trim();
const strMax = (x, n) => str(x).slice(0, n);

// Tamil twins stay index-aligned with their English list: add/remove
// happens in the dashboard, and the validator pads or trims the Tamil
// list to the English length so the two can never drift apart.
function pairedTa(en, ta) {
  const list = Array.isArray(en) ? en : [];
  const tamil = Array.isArray(ta) ? ta : [];
  return list.map((_, i) => str(tamil[i]));
}

function richTaList(rich, ta) {
  const list = Array.isArray(rich) ? rich : [];
  const tamil = Array.isArray(ta) ? ta : [];
  return list.map((_, i) => ({ t: str(tamil[i]?.t) }));
}

function draftAt(list, i) {
  return Array.isArray(list) ? list[i] || "" : "";
}

// Records saved before Tamil existed have no `*Ta` keys at all. Those get
// the draft copy, while an explicitly saved empty string means the owner
// cleared the Tamil box and wants the English fallback instead.
function missing(value) {
  return value === undefined;
}

// ---- Hero: slides + the line above the CTA ----
export function heroDefaults() {
  return {
    slides: site.hero.slides.map((s, i) => ({
      src: s.src,
      alt: s.alt,
      altTa: heroTa.slides?.[i] || ""
    })),
    note: site.hero.note || "",
    noteTa: heroTa.note || ""
  };
}

function cleanSlides(input) {
  if (!Array.isArray(input)) throw new Error("Slides must be a list.");
  const out = input
    .slice(0, 8)
    .map((s) => ({
      src: String(s?.src || "").trim(),
      alt: strMax(s?.alt, 200),
      altTa: strMax(s?.altTa, 200)
    }))
    .filter((s) => s.src);
  if (!out.length) throw new Error("At least one slide is needed.");
  return out;
}

function cleanNote(note) {
  return strMax(note, 120);
}

export async function getHeroContent() {
  const defaults = heroDefaults();
  try {
    const db = await getDb();
    const doc = await db.collection("site_content").findOne({ _id: "hero" });
    if (doc) {
      const slides = Array.isArray(doc.slides) && doc.slides.length ? cleanSlides(doc.slides) : defaults.slides;
      const note = typeof doc.note === "string" ? cleanNote(doc.note) : defaults.note;
      const noteTa = typeof doc.noteTa === "string" ? cleanNote(doc.noteTa) : defaults.noteTa;
      return { slides, note, noteTa };
    }
  } catch (e) {
    console.error("hero read fallback:", e.message || e);
  }
  return defaults;
}

export async function setHeroContent({ slides: input, note, noteTa }) {
  const slides = cleanSlides(input);
  const noteClean = cleanNote(note);
  const noteTaClean = cleanNote(noteTa);
  const db = await getDb();
  await db.collection("site_content").updateOne(
    { _id: "hero" },
    { $set: { slides, note: noteClean, noteTa: noteTaClean, updatedAt: new Date() } },
    { upsert: true }
  );
  return { slides, note: noteClean, noteTa: noteTaClean };
}

// Back-compat helpers (slides only).
export async function getHeroSlides() {
  return (await getHeroContent()).slides;
}

export async function setHeroSlides(input) {
  return (await setHeroContent({ slides: input, note: site.hero.note || "" })).slides;
}

// ---- Services: full array override. The seed array in site.js. ----
// Fill empty Tamil boxes with the draft copy (admin GET only, so an
// explicitly cleared Tamil field still falls back to English on the site).
export function withServiceDrafts(service) {
  const d = servicesTa[service?.slug] || {};
  const subDrafts = d.subtopicsTa || servicesSubtopicTa[service?.slug] || [];
  const details = Array.isArray(service?.details) ? service.details : [];
  const whyUs = Array.isArray(service?.whyUs) ? service.whyUs : [];
  return {
    ...service,
    titleTa: str(service?.titleTa) || d.titleTa || "",
    tileLabelTa: str(service?.tileLabelTa) || d.tileLabelTa || "",
    blurbTa: str(service?.blurbTa) || d.blurbTa || "",
    detailsTa: details.map((_, i) => str(service?.detailsTa?.[i]) || draftAt(d.detailsTa, i)),
    whyUsTa: whyUs.map((_, i) => str(service?.whyUsTa?.[i]) || draftAt(d.whyUsTa, i)),
    gallery: (service?.gallery || []).map((g, i) => ({
      ...g,
      captionTa: str(g?.captionTa) || draftAt(d.galleryTa, i)
    })),
    clients: (service?.clients || []).map((g, i) => ({
      ...g,
      captionTa: str(g?.captionTa) || str(d.clientsTa?.[i]?.caption),
      textTa: str(g?.textTa) || str(d.clientsTa?.[i]?.text)
    })),
    subtopics: (service?.subtopics || []).map((t, i) => ({
      ...t,
      titleTa: str(t?.titleTa) || str(subDrafts[i]?.title),
      textTa: str(t?.textTa) || str(subDrafts[i]?.text)
    }))
  };
}

export function servicesDefaults() {
  return JSON.parse(JSON.stringify(seedServices)).map(withServiceDrafts);
}

// Legacy service records (saved before bilingual support) carry no Tamil
// keys. Fill only what is missing so production shows the drafts without
// overriding a Tamil string the owner has since edited or cleared.
export function withLegacyServiceDrafts(service) {
  const d = servicesTa[service?.slug] || {};
  if (!service || !Object.keys(d).length) return service;
  const subDrafts = d.subtopicsTa || servicesSubtopicTa[service.slug] || [];
  const details = Array.isArray(service.details) ? service.details : [];
  const whyUs = Array.isArray(service.whyUs) ? service.whyUs : [];
  return {
    ...service,
    titleTa: missing(service.titleTa) ? d.titleTa || "" : service.titleTa,
    tileLabelTa: missing(service.tileLabelTa) ? d.tileLabelTa || "" : service.tileLabelTa,
    blurbTa: missing(service.blurbTa) ? d.blurbTa || "" : service.blurbTa,
    detailsTa: missing(service.detailsTa)
      ? details.map((_, i) => draftAt(d.detailsTa, i))
      : service.detailsTa,
    whyUsTa: missing(service.whyUsTa)
      ? whyUs.map((_, i) => draftAt(d.whyUsTa, i))
      : service.whyUsTa,
    gallery: (service.gallery || []).map((g, i) =>
      missing(g?.captionTa) ? { ...g, captionTa: draftAt(d.galleryTa, i) } : g
    ),
    clients: (service.clients || []).map((g, i) =>
      missing(g?.captionTa) || missing(g?.textTa)
        ? {
            ...g,
            captionTa: missing(g?.captionTa) ? str(d.clientsTa?.[i]?.caption) : g.captionTa,
            textTa: missing(g?.textTa) ? str(d.clientsTa?.[i]?.text) : g.textTa
          }
        : g
    ),
    // Subtopics never had a Tamil seed before, so legacy records carry
    // empty strings rather than missing keys. Treat empty as untranslated
    // and show the draft; service-level fields keep their strict rules.
    subtopics: (service.subtopics || []).map((t, i) => ({
      ...t,
      titleTa: str(t?.titleTa) || str(subDrafts[i]?.title),
      textTa: str(t?.textTa) || str(subDrafts[i]?.text)
    }))
  };
}

function cleanService(s) {
  const slug = String(s?.slug || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const title = String(s?.title || "").trim();
  if (!slug || !title) throw new Error("Every service needs a title.");
  const details = Array.isArray(s?.details) ? s.details.map(String).map((x) => x.trim()).filter(Boolean) : [];
  const whyUs = Array.isArray(s?.whyUs) ? s.whyUs.map(String).map((x) => x.trim()).filter(Boolean) : [];
  const gallery = Array.isArray(s?.gallery)
    ? s.gallery
        .map((g) => ({
          src: String(g?.src || "").trim(),
          caption: String(g?.caption || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 4)
            .join(" "),
          captionTa: String(g?.captionTa || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 4)
            .join(" "),
          featured: g?.featured === true
        }))
        .filter((g) => g.src)
    : [];
  // Second, separate photo set shown on the Clients page. Same format
  // and caption rules as the service gallery, minus the featured flag
  // (Our Work never uses these).
  const clientShots = Array.isArray(s?.clients)
    ? s.clients
        .map((g) => ({
          src: String(g?.src || "").trim(),
          caption: String(g?.caption || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 4)
            .join(" "),
          captionTa: String(g?.captionTa || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 4)
            .join(" "),
          // Optional per-photo sentence: the slide description on the
          // individual client page. Capped to keep sliders tidy.
          text: String(g?.text || "").trim().slice(0, 220),
          textTa: String(g?.textTa || "").trim().slice(0, 220)
        }))
        .filter((g) => g.src)
    : [];
  if (gallery.length > 16) throw new Error(site.dashboard.servicesMgr.galleryMax);
  if (clientShots.length > 15) throw new Error(site.dashboard.servicesMgr.shotsMax);
  // Subtopics: up to 5 per service, each with a stable id (cart line key).
  const subIds = new Set();
  const subCount = Array.isArray(s?.subtopics) ? s.subtopics.length : 0;
  if (subCount > 5) throw new Error(site.dashboard.servicesMgr.subtopicMax);
  const subtopics = (Array.isArray(s?.subtopics) ? s.subtopics : [])
    .map((t) => {
      const title = String(t?.title || "").trim();
      if (!title) return null;
      const text = String(t?.text || "").trim().slice(0, 220);
      const titleTa = String(t?.titleTa || "").trim().slice(0, 160);
      const textTa = String(t?.textTa || "").trim().slice(0, 220);
      const image = String(t?.image || "").trim();
      const gallery = Array.isArray(t?.gallery)
        ? t.gallery
            .map((g) => String(g?.src ?? g ?? "").trim())
            .filter(Boolean)
            .slice(0, 4)
        : [];
      const baseId = String(t?.id || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);
      let id = baseId || `sub-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40)}`;
      while (!id || subIds.has(id)) id = `${id || "sub"}-${Math.random().toString(36).slice(2, 6)}`;
      subIds.add(id);
      return { id, title, titleTa, text, textTa, image, gallery };
    })
    .filter(Boolean);
  return {
    slug,
    title,
    titleTa: String(s?.titleTa || "").trim().slice(0, 160),
    tileLabel: String(s?.tileLabel || "").trim().slice(0, 40),
    tileLabelTa: String(s?.tileLabelTa || "").trim().slice(0, 40),
    blurb: String(s?.blurb || "").trim(),
    blurbTa: String(s?.blurbTa || "").trim().slice(0, 500),
    icon: String(s?.icon || "gift").trim() || "gift",
    image: String(s?.image || "").trim(),
    details,
    detailsTa: pairedTa(details, s?.detailsTa),
    whyUs,
    whyUsTa: pairedTa(whyUs, s?.whyUsTa),
    gallery,
    clients: clientShots,
    subtopics
  };
}

export async function getServices() {
  try {
    const db = await getDb();
    const doc = await db.collection("site_content").findOne({ _id: "services" });
    if (doc && Array.isArray(doc.services) && doc.services.length) {
      const seen = new Set();
      return doc.services.map(withLegacyServiceDrafts).map(cleanService).filter((s) => {
        if (seen.has(s.slug)) return false;
        seen.add(s.slug);
        return true;
      });
    }
  } catch (e) {
    console.error("services read fallback:", e.message || e);
  }
  return servicesDefaults();
}

export async function getServicesForAdmin() {
  return (await getServices()).map(withServiceDrafts);
}

export async function getHeroContentForAdmin() {
  const hero = await getHeroContent();
  return {
    ...hero,
    noteTa: hero.noteTa || heroTa.note || "",
    slides: hero.slides.map((s, i) => ({
      ...s,
      altTa: s.altTa || heroTa.slides?.[i] || ""
    }))
  };
}

// ---- Per-service SEO keyword overrides ----
// Stored separately from the service records: `added` keywords extend the
// generated list, `removed` hides generated ones. Renames still refresh
// the automatic keywords, while the owner's edits survive.
const KEYWORD_OVERRIDES_ID = "serviceSeo";

export async function getServiceKeywordOverrides() {
  try {
    const db = await getDb();
    const doc = await db.collection("site_content").findOne({ _id: KEYWORD_OVERRIDES_ID });
    const out = {};
    for (const [slug, value] of Object.entries(doc?.keywords || {})) {
      const clean = cleanKeywordOverride(value);
      if (hasKeywordOverride(clean)) out[slug] = clean;
    }
    return out;
  } catch (e) {
    console.error("service seo keywords read fallback:", e.message || e);
    return {};
  }
}

export async function setServiceKeywordOverride(slug, override) {
  const key = String(slug || "").trim();
  if (!/^[a-z0-9-]+$/.test(key)) throw new Error("Unknown service.");
  const clean = cleanKeywordOverride(override);
  const db = await getDb();
  const doc = await db.collection("site_content").findOne({ _id: KEYWORD_OVERRIDES_ID });
  const keywords = { ...(doc?.keywords || {}) };
  if (hasKeywordOverride(clean)) keywords[key] = clean;
  else delete keywords[key];
  await db.collection("site_content").updateOne(
    { _id: KEYWORD_OVERRIDES_ID },
    { $set: { keywords, updatedAt: new Date() } },
    { upsert: true }
  );
  return clean;
}

export async function setServices(input) {
  if (!Array.isArray(input) || !input.length) throw new Error("At least one service is needed.");
  const seen = new Set();
  const services = input.map(cleanService).filter((s) => {
    if (seen.has(s.slug)) throw new Error(`Duplicate service: ${s.slug}`);
    seen.add(s.slug);
    return true;
  });
  const db = await getDb();
  await db.collection("site_content").updateOne(
    { _id: "services" },
    { $set: { services, updatedAt: new Date() } },
    { upsert: true }
  );
  return { services };
}

// ---- Generic section content: brand, testimonials, faq, steps ----
// Each key has a validator; unknown keys are rejected. site.js seeds.
function contentDefaults(key) {
  const clone = (v) => JSON.parse(JSON.stringify(v));
  if (key === "brand") {
    const b = clone(site.brand);
    const d = contentTa.brand || {};
    return {
      ...b,
      headingTa: d.headingTa || "",
      textTa: d.textTa || "",
      cta: { ...b.cta, labelTa: d.ctaLabelTa || "" }
    };
  }
  if (key === "testimonials") return clone(site.testimonials.items || []);
  if (key === "faq") {
    return clone(site.faq.items || []).map((f, i) => ({
      ...f,
      qTa: contentTa.faq?.[i]?.qTa || "",
      aTa: contentTa.faq?.[i]?.aTa || ""
    }));
  }
  if (key === "steps") {
    return clone(site.steps).map((s, i) => {
      const d = contentTa.steps?.[i] || {};
      return {
        ...s,
        titleTa: d.titleTa || "",
        textTa: d.textTa || "",
        richTa: (s.rich || []).map((_, j) => ({ t: d.richTa?.[j]?.t || "" })),
        pointsTa: (s.points || []).map((_, j) => d.pointsTa?.[j] || "")
      };
    });
  }
  if (key === "about") {
    const a = clone(site.about);
    const d = contentTa.about || {};
    return {
      ...a,
      headingTa: d.headingTa || "",
      introTa: d.introTa || "",
      ownerRoleTa: d.ownerRoleTa || "",
      ledeTa: d.ledeTa || "",
      paragraphsTa: (a.paragraphs || []).map((_, i) => d.paragraphsTa?.[i] || "")
    };
  }
  if (key === "homeOwner") {
    const o = clone(site.homeOwner);
    const d = contentTa.homeOwner || {};
    return { ...o, headingTa: d.headingTa || "", textTa: d.textTa || "" };
  }
  return clone(site.clients || { visible: true });
}

const CONTENT_DEFAULTS = {
  brand: () => contentDefaults("brand"),
  testimonials: () => contentDefaults("testimonials"),
  faq: () => contentDefaults("faq"),
  steps: () => contentDefaults("steps"),
  about: () => contentDefaults("about"),
  homeOwner: () => contentDefaults("homeOwner"),
  clients: () => contentDefaults("clients")
};

// Fill empty Tamil fields with draft copy for the dashboard editors.
// Public reads stay untouched, so a cleared Tamil box falls back to English.
export function withContentDrafts(key, value) {
  const d = contentTa[key];
  if (key === "brand") {
    return {
      ...value,
      headingTa: str(value?.headingTa) || d?.headingTa || "",
      textTa: str(value?.textTa) || d?.textTa || "",
      cta: { ...(value?.cta || {}), labelTa: str(value?.cta?.labelTa) || d?.ctaLabelTa || "" }
    };
  }
  if (key === "faq") {
    return (value || []).map((f, i) => ({
      ...f,
      qTa: str(f?.qTa) || d?.[i]?.qTa || "",
      aTa: str(f?.aTa) || d?.[i]?.aTa || ""
    }));
  }
  if (key === "steps") {
    return (value || []).map((s, i) => ({
      ...s,
      titleTa: str(s?.titleTa) || d?.[i]?.titleTa || "",
      textTa: str(s?.textTa) || d?.[i]?.textTa || "",
      richTa: (s.rich || []).map((_, j) => ({ t: str(s?.richTa?.[j]?.t) || d?.[i]?.richTa?.[j]?.t || "" })),
      pointsTa: (s.points || []).map((_, j) => str(s?.pointsTa?.[j]) || d?.[i]?.pointsTa?.[j] || "")
    }));
  }
  if (key === "about") {
    return {
      ...value,
      headingTa: str(value?.headingTa) || d?.headingTa || "",
      introTa: str(value?.introTa) || d?.introTa || "",
      ownerRoleTa: str(value?.ownerRoleTa) || d?.ownerRoleTa || "",
      ledeTa: str(value?.ledeTa) || d?.ledeTa || "",
      paragraphsTa: (value?.paragraphs || []).map((_, i) => str(value?.paragraphsTa?.[i]) || d?.paragraphsTa?.[i] || "")
    };
  }
  if (key === "homeOwner") {
    return {
      ...value,
      headingTa: str(value?.headingTa) || d?.headingTa || "",
      textTa: str(value?.textTa) || d?.textTa || ""
    };
  }
  return value;
}

// Public-read version of the same draft fill, but strict: only keys that
// are entirely absent (legacy records) get the draft. A saved empty string
// stays empty and therefore falls back to English on the site.
export function withLegacyContentDrafts(key, value) {
  const d = contentTa[key];
  if (!value || !d) return value;
  if (key === "brand") {
    return {
      ...value,
      headingTa: missing(value.headingTa) ? d.headingTa || "" : value.headingTa,
      textTa: missing(value.textTa) ? d.textTa || "" : value.textTa,
      cta: {
        ...(value.cta || {}),
        labelTa: missing(value.cta?.labelTa) ? d.ctaLabelTa || "" : value.cta.labelTa
      }
    };
  }
  if (key === "faq") {
    return (Array.isArray(value) ? value : []).map((f, i) => ({
      ...f,
      qTa: missing(f?.qTa) ? d?.[i]?.qTa || "" : f.qTa,
      aTa: missing(f?.aTa) ? d?.[i]?.aTa || "" : f.aTa
    }));
  }
  if (key === "steps") {
    return (Array.isArray(value) ? value : []).map((s, i) => {
      const draft = d?.[i] || {};
      const rich = Array.isArray(s?.rich) ? s.rich : [];
      const points = Array.isArray(s?.points) ? s.points : [];
      return {
        ...s,
        titleTa: missing(s?.titleTa) ? draft.titleTa || "" : s.titleTa,
        textTa: missing(s?.textTa) ? draft.textTa || "" : s.textTa,
        richTa: missing(s?.richTa)
          ? rich.map((_, j) => ({ t: draft.richTa?.[j]?.t || "" }))
          : s.richTa,
        pointsTa: missing(s?.pointsTa)
          ? points.map((_, j) => draft.pointsTa?.[j] || "")
          : s.pointsTa
      };
    });
  }
  if (key === "about") {
    const paragraphs = Array.isArray(value.paragraphs) ? value.paragraphs : [];
    return {
      ...value,
      headingTa: missing(value.headingTa) ? d.headingTa || "" : value.headingTa,
      introTa: missing(value.introTa) ? d.introTa || "" : value.introTa,
      ownerRoleTa: missing(value.ownerRoleTa) ? d.ownerRoleTa || "" : value.ownerRoleTa,
      ledeTa: missing(value.ledeTa) ? d.ledeTa || "" : value.ledeTa,
      paragraphsTa: missing(value.paragraphsTa)
        ? paragraphs.map((_, i) => draftAt(d.paragraphsTa, i))
        : value.paragraphsTa
    };
  }
  if (key === "homeOwner") {
    return {
      ...value,
      headingTa: missing(value.headingTa) ? d.headingTa || "" : value.headingTa,
      textTa: missing(value.textTa) ? d.textTa || "" : value.textTa
    };
  }
  return value;
}

// Instagram handle for a testimonial: accepts "@user", a bare name, or
// a full profile URL. Keeps only [A-Za-z0-9._]; junk -> "".
// The domain comes from site.instaUrl — the single source of truth.
function cleanInsta(v) {
  const raw = String(v || "").trim().replace(/^@/, "");
  const fromUrl = raw.match(/instagram\.com\/([^/?#]+)/i);
  const base = fromUrl ? fromUrl[1] : raw;
  return base.split(/[/?#]/)[0]
    .replace(/[^A-Za-z0-9._]/g, "")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 30);
}

function cleanContent(key, value) {
  const str = (x) => String(x || "").trim();
  if (key === "brand") {
    const heading = str(value?.heading);
    const text = str(value?.text);
    if (!heading || !text) throw new Error("Brand needs a heading and text.");
    return {
      heading,
      headingTa: strMax(value?.headingTa, 200),
      text,
      textTa: strMax(value?.textTa, 2000),
      cta: {
        label: str(value?.cta?.label) || site.brand.cta.label,
        labelTa: strMax(value?.cta?.labelTa, 80),
        href: str(value?.cta?.href) || site.brand.cta.href
      }
    };
  }
  if (key === "testimonials") {
    if (!Array.isArray(value)) throw new Error("Testimonials must be a list.");
    const dim = (v, fallback) => {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
    };
    return value
      .map((t) => ({
        image: str(t?.image),
        insta: cleanInsta(t?.insta),
        w: dim(t?.w, 1080),
        h: dim(t?.h, 1200)
      }))
      .filter((t) => t.image);
  }
  if (key === "faq") {
    if (!Array.isArray(value)) throw new Error("FAQs must be a list.");
    return value
      .map((f) => ({
        q: str(f?.q),
        qTa: strMax(f?.qTa, 500),
        a: str(f?.a),
        aTa: strMax(f?.aTa, 4000)
      }))
      .filter((f) => f.q && f.a);
  }
  if (key === "steps") {
    if (!Array.isArray(value) || !value.length) throw new Error("At least one step is needed.");
    return value.map((s, i) => {
      const rich = Array.isArray(s?.rich) && s.rich.length ? s.rich : null;
      const points = Array.isArray(s?.points) ? s.points.map(str).filter(Boolean) : [];
      return {
        n: str(s?.n) || String(i + 1).padStart(2, "0"),
        title: str(s?.title),
        titleTa: strMax(s?.titleTa, 200),
        text: str(s?.text),
        textTa: strMax(s?.textTa, 1000),
        art: str(s?.art),
        rich,
        richTa: richTaList(rich, s?.richTa),
        points,
        pointsTa: pairedTa(points, s?.pointsTa)
      };
    }).filter((s) => s.title);
  }
  if (key === "about") {
    const heading = str(value?.heading);
    const lede = str(value?.lede);
    if (!heading || !lede) throw new Error("About needs a heading and lede.");
    const paragraphs = Array.isArray(value?.paragraphs) ? value.paragraphs.map(str).filter(Boolean) : [];
    return {
      heading,
      headingTa: strMax(value?.headingTa, 200),
      intro: str(value?.intro),
      introTa: strMax(value?.introTa, 300),
      ownerImage: str(value?.ownerImage),
      ownerRole: str(value?.ownerRole),
      ownerRoleTa: strMax(value?.ownerRoleTa, 80),
      lede,
      ledeTa: strMax(value?.ledeTa, 1000),
      paragraphs,
      paragraphsTa: pairedTa(paragraphs, value?.paragraphsTa)
    };
  }
  if (key === "homeOwner") {
    const heading = str(value?.heading);
    const text = str(value?.text);
    if (!heading || !text) throw new Error("Owner section needs a heading and description.");
    return {
      heading,
      headingTa: strMax(value?.headingTa, 200),
      text,
      textTa: strMax(value?.textTa, 4000),
      image: str(value?.image)
    };
  }
  if (key === "clients") {
    return { visible: value?.visible === true };
  }
  throw new Error("Unknown content key.");
}

export const CONTENT_KEYS = Object.keys(CONTENT_DEFAULTS);

export async function getContent(key) {
  if (!CONTENT_DEFAULTS[key]) throw new Error("Unknown content key.");
  try {
    const db = await getDb();
    const doc = await db.collection("site_content").findOne({ _id: `section:${key}` });
    if (doc && doc.value !== undefined) {
      // One-time migration: old text-only testimonials become the photo
      // cards shipped in site.js. Once the owner saves, DB wins.
      if (
        key === "testimonials" &&
        Array.isArray(doc.value) &&
        doc.value.length &&
        !doc.value.some((t) => String(t?.image || "").trim())
      ) {
        return CONTENT_DEFAULTS[key]();
      }
      // Records saved before Tamil existed have no *Ta keys. Merge the
      // drafts first so FAQs, About and the owner role read in Tamil; a
      // Tamil value the owner has saved (including an explicit empty
      // string) is left untouched.
      return cleanContent(key, withLegacyContentDrafts(key, doc.value));
    }
  } catch (e) {
    console.error(`${key} read fallback:`, e.message || e);
  }
  return CONTENT_DEFAULTS[key]();
}

export async function getContentForAdmin(key) {
  if (!CONTENT_DEFAULTS[key]) throw new Error("Unknown content key.");
  return withContentDrafts(key, await getContent(key));
}

export async function setContent(key, value) {
  const clean = cleanContent(key, value);
  const db = await getDb();
  await db.collection("site_content").updateOne(
    { _id: `section:${key}` },
    { $set: { value: clean, updatedAt: new Date() } },
    { upsert: true }
  );
  return clean;
}

// ---- Website text: every code-level public string ----
// Stored separately from the section content so the dashboard can edit
// labels, buttons and error copy without touching service records.
export async function getUiText() {
  const out = uiDefaults();
  try {
    const db = await getDb();
    const doc = await db.collection("site_content").findOne({ _id: "uiText" });
    if (doc && doc.value && typeof doc.value === "object") {
      for (const item of uiCatalog) {
        const saved = doc.value[item.path];
        if (!saved || typeof saved !== "object") continue;
        out[item.path] = {
          en: strMax(saved.en, 2000) || out[item.path].en,
          ta: strMax(saved.ta, 2000)
        };
      }
    }
  } catch (e) {
    console.error("website text read fallback:", e.message || e);
  }
  return out;
}

export async function setUiText(value) {
  const defaults = uiDefaults();
  const clean = {};
  for (const item of uiCatalog) {
    clean[item.path] = {
      en: strMax(value?.[item.path]?.en, 2000) || defaults[item.path].en,
      ta: strMax(value?.[item.path]?.ta, 2000)
    };
  }
  const db = await getDb();
  await db.collection("site_content").updateOne(
    { _id: "uiText" },
    { $set: { value: clean, updatedAt: new Date() } },
    { upsert: true }
  );
  return clean;
}
