import { getDb } from "./db";
import { site, services as seedServices } from "@/data/site";

// Editable site content lives in MongoDB, with site.js as the seed
// and fallback. Pattern: read DB first, fall back to site.js so the
// site (and the build) never breaks when the database is unreachable.

// ---- Hero: slides + the line above the CTA ----
export function heroDefaults() {
  return {
    slides: site.hero.slides.map((s) => ({ src: s.src, alt: s.alt })),
    note: site.hero.note || ""
  };
}

function cleanSlides(input) {
  if (!Array.isArray(input)) throw new Error("Slides must be a list.");
  const out = input
    .slice(0, 8)
    .map((s) => ({ src: String(s?.src || "").trim(), alt: String(s?.alt || "").trim() }))
    .filter((s) => s.src);
  if (!out.length) throw new Error("At least one slide is needed.");
  return out;
}

function cleanNote(note) {
  return String(note || "").trim().slice(0, 120);
}

export async function getHeroContent() {
  const defaults = heroDefaults();
  try {
    const db = await getDb();
    const doc = await db.collection("site_content").findOne({ _id: "hero" });
    if (doc) {
      const slides = Array.isArray(doc.slides) && doc.slides.length ? cleanSlides(doc.slides) : defaults.slides;
      const note = typeof doc.note === "string" ? cleanNote(doc.note) : defaults.note;
      return { slides, note };
    }
  } catch (e) {
    console.error("hero read fallback:", e.message || e);
  }
  return defaults;
}

export async function setHeroContent({ slides: input, note }) {
  const slides = cleanSlides(input);
  const noteClean = cleanNote(note);
  const db = await getDb();
  await db.collection("site_content").updateOne(
    { _id: "hero" },
    { $set: { slides, note: noteClean, updatedAt: new Date() } },
    { upsert: true }
  );
  return { slides, note: noteClean };
}

// Back-compat helpers (slides only).
export async function getHeroSlides() {
  return (await getHeroContent()).slides;
}

export async function setHeroSlides(input) {
  return (await setHeroContent({ slides: input, note: site.hero.note || "" })).slides;
}

// ---- Services: full array override. The seed array in site.js. ----
export function servicesDefaults() {
  return JSON.parse(JSON.stringify(seedServices));
}

function cleanService(s) {
  const slug = String(s?.slug || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const title = String(s?.title || "").trim();
  if (!slug || !title) throw new Error("Every service needs a title.");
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
          // Optional per-photo sentence: the slide description on the
          // individual client page. Capped to keep sliders tidy.
          text: String(g?.text || "").trim().slice(0, 220)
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
      return { id, title, text, image, gallery };
    })
    .filter(Boolean);
  return {
    slug,
    title,
    tileLabel: String(s?.tileLabel || "").trim().slice(0, 40),
    blurb: String(s?.blurb || "").trim(),
    icon: String(s?.icon || "gift").trim() || "gift",
    image: String(s?.image || "").trim(),
    details: Array.isArray(s?.details) ? s.details.map(String).map((x) => x.trim()).filter(Boolean) : [],
    whyUs: Array.isArray(s?.whyUs) ? s.whyUs.map(String).map((x) => x.trim()).filter(Boolean) : [],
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
      return doc.services.map(cleanService).filter((s) => {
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
const CONTENT_DEFAULTS = {
  brand: () => JSON.parse(JSON.stringify(site.brand)),
  testimonials: () => JSON.parse(JSON.stringify(site.testimonials.items || [])),
  faq: () => JSON.parse(JSON.stringify(site.faq.items || [])),
  steps: () => JSON.parse(JSON.stringify(site.steps)),
  about: () => JSON.parse(JSON.stringify(site.about)),
  homeOwner: () => JSON.parse(JSON.stringify(site.homeOwner)),
  clients: () => JSON.parse(JSON.stringify(site.clients || { visible: true }))
};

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
      text,
      cta: {
        label: str(value?.cta?.label) || site.brand.cta.label,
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
      .map((f) => ({ q: str(f?.q), a: str(f?.a) }))
      .filter((f) => f.q && f.a);
  }
  if (key === "steps") {
    if (!Array.isArray(value) || !value.length) throw new Error("At least one step is needed.");
    return value.map((s, i) => ({
      n: str(s?.n) || String(i + 1).padStart(2, "0"),
      title: str(s?.title),
      text: str(s?.text),
      art: str(s?.art),
      rich: Array.isArray(s?.rich) && s.rich.length ? s.rich : null,
      points: Array.isArray(s?.points) ? s.points.map(str).filter(Boolean) : []
    })).filter((s) => s.title);
  }
  if (key === "about") {
    const heading = str(value?.heading);
    const lede = str(value?.lede);
    if (!heading || !lede) throw new Error("About needs a heading and lede.");
    return {
      heading,
      intro: str(value?.intro),
      ownerImage: str(value?.ownerImage),
      ownerRole: str(value?.ownerRole),
      lede,
      paragraphs: Array.isArray(value?.paragraphs) ? value.paragraphs.map(str).filter(Boolean) : []
    };
  }
  if (key === "homeOwner") {
    const heading = str(value?.heading);
    const text = str(value?.text);
    if (!heading || !text) throw new Error("Owner section needs a heading and description.");
    return { heading, text, image: str(value?.image) };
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
      return cleanContent(key, doc.value);
    }
  } catch (e) {
    console.error(`${key} read fallback:`, e.message || e);
  }
  return CONTENT_DEFAULTS[key]();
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
