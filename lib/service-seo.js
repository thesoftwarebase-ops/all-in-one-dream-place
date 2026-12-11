import { pick } from "./i18n.js";

// Live SEO for services. Everything is derived from the current service
// record, so renaming a service or a subtopic changes the tags on the
// next request — no rebuild and no stored copy to go stale.
const DEFAULT_LOCALITY = "Chennai";

function abs(url, siteUrl) {
  if (!url) return "";
  try {
    return new URL(url, siteUrl).toString();
  } catch {
    return url;
  }
}

function clip(text, max) {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  const atSpace = cut.lastIndexOf(" ");
  return `${(atSpace > max * 0.55 ? cut.slice(0, atSpace) : cut).trim()}…`;
}

function unique(values) {
  const seen = new Set();
  const out = [];
  for (const raw of values) {
    const value = String(raw || "").replace(/\s+/g, " ").trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

const MAX_KEYWORD_LENGTH = 80;
const MAX_KEYWORDS = 30;

export function normalizeKeyword(value) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, MAX_KEYWORD_LENGTH);
}

function normalizeRemoved(values) {
  return unique((Array.isArray(values) ? values : []).map((x) => normalizeKeyword(x).toLowerCase())).slice(0, MAX_KEYWORDS);
}

function normalizeAdded(values) {
  return unique((Array.isArray(values) ? values : []).map(normalizeKeyword)).slice(0, MAX_KEYWORDS);
}

export function cleanKeywordOverride(override) {
  return {
    added: normalizeAdded(override?.added),
    removed: normalizeRemoved(override?.removed)
  };
}

// Generated keywords stay authoritative; the override only records what
// the owner added or deliberately removed. A rename therefore still
// refreshes the automatic terms without wiping the owner's edits.
export function mergeKeywords(generated, override) {
  const clean = cleanKeywordOverride(override);
  const removed = new Set(clean.removed);
  const out = generated.filter((keyword) => !removed.has(normalizeKeyword(keyword).toLowerCase()));
  for (const keyword of clean.added) {
    if (!out.some((x) => normalizeKeyword(x).toLowerCase() === normalizeKeyword(keyword).toLowerCase())) {
      out.push(keyword);
    }
  }
  return out.slice(0, MAX_KEYWORDS);
}

export function applyKeywordChange(generated, override, change) {
  const clean = cleanKeywordOverride(override);
  let added = [...clean.added];
  let removed = [...clean.removed];
  const key = (value) => normalizeKeyword(value).toLowerCase();
  const removeAdded = (value) => {
    added = added.filter((x) => key(x) !== key(value));
  };
  const unremove = (value) => {
    removed = removed.filter((x) => x !== key(value));
  };
  const removeKeyword = (value) => {
    const normalized = normalizeKeyword(value);
    if (!normalized) return;
    removeAdded(normalized);
    if (generated.some((x) => key(x) === key(normalized)) && !removed.includes(key(normalized))) {
      removed.push(key(normalized));
    }
  };
  const addKeyword = (value) => {
    const normalized = normalizeKeyword(value);
    if (!normalized) return;
    unremove(normalized);
    if (!added.some((x) => key(x) === key(normalized))) added.push(normalized);
  };

  if (change?.action === "remove") removeKeyword(change.keyword);
  if (change?.action === "add") addKeyword(change.keyword);
  if (change?.action === "update") {
    removeKeyword(change.oldKeyword);
    addKeyword(change.keyword);
  }
  return cleanKeywordOverride({ added, removed });
}

export function hasKeywordOverride(override) {
  const clean = cleanKeywordOverride(override);
  return clean.added.length > 0 || clean.removed.length > 0;
}

function localityOf(site) {
  return site.addressParts?.locality || DEFAULT_LOCALITY;
}

function servicesPath(site) {
  return site.servicesPage?.href || "/services";
}

function servicePath(site, slug) {
  return `${servicesPath(site)}/${slug}`;
}

function subName(subtopic, lang) {
  return pick(lang, subtopic?.title, subtopic?.titleTa);
}

function subText(subtopic, lang) {
  return pick(lang, subtopic?.text, subtopic?.textTa);
}

function phoneText(phone) {
  const digits = String(phone || "").replace(/[^\d+]/g, "");
  if (!digits) return "";
  return digits.startsWith("+") ? digits : `+${digits}`;
}

function businessNode(site, phone) {
  return {
    "@type": "LocalBusiness",
    "@id": `${site.url}/#business`,
    name: site.name,
    url: site.url,
    telephone: phoneText(phone) || undefined,
    image: abs(site.logo, site.url),
    address: site.addressParts
      ? {
          "@type": "PostalAddress",
          streetAddress: site.addressParts.street,
          addressLocality: site.addressParts.locality,
          postalCode: site.addressParts.postal,
          addressRegion: site.addressParts.region,
          addressCountry: site.addressParts.country
        }
      : undefined,
    sameAs: [site.instagram].filter(Boolean),
    hasMap: site.mapsUrl || undefined
  };
}

function breadcrumbNode(site, lang, service) {
  const pageUrl = `${site.url}${servicePath(site, service.slug)}`;
  const home = site.servicesPage?.breadcrumbHome || (lang === "ta" ? "முகப்பு" : "Home");
  const services = site.sections?.services?.heading || (lang === "ta" ? "சேவைகள்" : "Services");
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: home, item: `${site.url}${site.homeHref || "/"}` },
      { "@type": "ListItem", position: 2, name: services, item: `${site.url}${servicesPath(site)}` },
      { "@type": "ListItem", position: 3, name: pick(lang, service.title, service.titleTa), item: pageUrl }
    ]
  };
}

function topicOfferList(service, lang) {
  const topics = (service.subtopics || []).filter((st) => subName(st, lang));
  if (!topics.length) return undefined;
  return {
    "@type": "OfferCatalog",
    name: lang === "ta" ? `${pick(lang, service.title, service.titleTa)} விருப்பங்கள்` : `${pick(lang, service.title, service.titleTa)} options`,
    itemListElement: topics.map((st) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: subName(st, lang),
        description: subText(st, lang) || undefined
      }
    }))
  };
}

export function serviceSeo(service, site, options = {}) {
  const lang = options.lang === "ta" ? "ta" : "en";
  const locality = localityOf(site);
  const title = pick(lang, service.title, service.titleTa);
  const blurb = pick(lang, service.blurb, service.blurbTa);
  const tileLabel = pick(lang, service.tileLabel, service.tileLabelTa);
  const subtopics = (service.subtopics || []).filter((st) => subName(st, lang));
  const subNames = subtopics.map((st) => subName(st, lang));
  const pageUrl = `${site.url}${servicePath(site, service.slug)}`;
  const canonical = servicePath(site, service.slug);
  const image = abs(options.imageUrl || service.image || site.logo, site.url);

  // Keep the brand in the title even for very long service names.
  const withPlace = `${title} in ${locality} | ${site.name}`;
  const shortPlace = `${title} ${locality} | ${site.name}`;
  const metaTitle = withPlace.length <= 68 ? withPlace : shortPlace.length <= 68 ? shortPlace : `${title} | ${site.name}`;

  const lead = blurb || (lang === "ta" ? `${locality}-இல் ${title}.` : `${title} in ${locality}.`);
  const offerNames = subNames.slice(0, 3);
  const offer = offerNames.length
    ? lang === "ta"
      ? `விருப்பங்கள்: ${offerNames.join(", ")}.`
      : `Options: ${offerNames.join(", ")}.`
    : "";
  // Reserve room for the brand line so the description never truncates it.
  const tail = lang === "ta" ? `${site.name}, ${locality}.` : `${site.name} · ${locality}.`;
  const head = clip([lead, offer].filter(Boolean).join(" "), Math.max(40, 160 - tail.length - 1));
  const description = `${head} ${tail}`.trim();

  const generatedKeywords = unique([
    title,
    `${title} ${locality}`,
    tileLabel,
    tileLabel ? `${tileLabel} ${locality}` : "",
    ...subNames,
    ...subNames.map((name) => `${name} ${locality}`),
    lang === "ta" ? `${locality} நிகழ்வு அலங்காரம்` : `${locality} event decoration`,
    lang === "ta" ? `${locality} திருமண அலங்காரம்` : `${locality} wedding decoration`,
    lang === "ta" ? "தனிப்பயன் பரிசுகள்" : "customised gifts",
    site.name
  ]).slice(0, MAX_KEYWORDS);
  const keywordOverride = cleanKeywordOverride(options.keywordOverride);
  const keywords = mergeKeywords(generatedKeywords, keywordOverride);

  const business = businessNode(site, options.phone);
  const serviceNode = {
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: title,
    serviceType: title,
    description,
    url: pageUrl,
    image: image ? [image] : undefined,
    provider: business,
    areaServed: { "@type": "City", name: locality },
    hasOfferCatalog: topicOfferList(service, lang),
    inLanguage: lang === "ta" ? "ta-IN" : "en-IN"
  };

  return {
    slug: service.slug,
    title,
    metaTitle,
    description,
    keywords,
    generatedKeywords,
    keywordOverride,
    canonical,
    pageUrl,
    image,
    subtopics: subNames,
    metadata: {
      title: { absolute: metaTitle },
      description,
      keywords,
      category: lang === "ta" ? "நிகழ்வு அலங்காரம்" : "Event decoration",
      alternates: { canonical },
      openGraph: {
        type: "website",
        locale: lang === "ta" ? "ta_IN" : site.locale || "en_IN",
        siteName: site.name,
        title: metaTitle,
        description,
        url: pageUrl,
        images: image
          ? [{ url: image, width: 1200, height: 900, alt: title }]
          : undefined
      },
      twitter: {
        card: "summary_large_image",
        title: metaTitle,
        description,
        images: image ? [image] : undefined
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1
        }
      }
    },
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [serviceNode, breadcrumbNode(site, lang, service)]
    }
  };
}

export function servicesIndexSeo(services, site, options = {}) {
  const lang = options.lang === "ta" ? "ta" : "en";
  const locality = localityOf(site);
  const path = servicesPath(site);
  const pageUrl = `${site.url}${path}`;
  const heading = site.sections?.services?.heading || (lang === "ta" ? "சேவைகள்" : "Services");
  const names = services.map((s) => pick(lang, s.title, s.titleTa)).filter(Boolean);
  const shortNames = services
    .map((s) => pick(lang, s.tileLabel || s.title, s.tileLabelTa || s.titleTa))
    .filter(Boolean);
  const metaTitle =
    lang === "ta"
      ? `நிகழ்வு அலங்கார சேவைகள் ${locality} | ${site.name}`
      : `Event Decoration Services in ${locality} | ${site.name}`;
  const lead =
    lang === "ta"
      ? `${locality}-இல் நிகழ்வு அலங்காரம் மற்றும் பரிசு சேவைகள்:`
      : `Event decoration and gifting in ${locality}:`;
  const tail = `${site.name}.`;
  // Fit as many live service names as possible without cutting a word.
  let head = "";
  for (const count of [shortNames.length, 3, 2, 1]) {
    if (count < 1) break;
    const more = count < shortNames.length ? (lang === "ta" ? " மற்றும் பல" : " and more") : "";
    const candidate = clip(`${lead} ${shortNames.slice(0, count).join(", ")}${more}.`, Math.max(60, 160 - tail.length - 1));
    if (!candidate.endsWith("…")) {
      head = candidate;
      break;
    }
    head = candidate;
  }
  const description = `${head} ${tail}`.trim();
  const image = abs(options.imageUrl || site.logo, site.url);
  const keywords = unique([
    `${heading} ${locality}`,
    `${locality} event decoration`,
    `${locality} wedding services`,
    ...names,
    ...names.map((name) => `${name} ${locality}`),
    site.name
  ]).slice(0, 30);

  const home = site.servicesPage?.breadcrumbHome || (lang === "ta" ? "முகப்பு" : "Home");
  const itemList = {
    "@type": "ItemList",
    "@id": `${pageUrl}#services`,
    name: heading,
    numberOfItems: services.length,
    itemListElement: services.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: pick(lang, s.title, s.titleTa),
      url: `${site.url}${servicePath(site, s.slug)}`
    }))
  };

  return {
    metaTitle,
    description,
    keywords,
    canonical: path,
    pageUrl,
    metadata: {
      title: { absolute: metaTitle },
      description,
      keywords,
      category: lang === "ta" ? "நிகழ்வு அலங்காரம்" : "Event decoration",
      alternates: { canonical: path },
      openGraph: {
        type: "website",
        locale: lang === "ta" ? "ta_IN" : site.locale || "en_IN",
        siteName: site.name,
        title: metaTitle,
        description,
        url: pageUrl,
        images: image ? [{ url: image, width: 1200, height: 1200, alt: heading }] : undefined
      },
      twitter: {
        card: "summary_large_image",
        title: metaTitle,
        description,
        images: image ? [image] : undefined
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1
        }
      }
    },
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": pageUrl,
          name: heading,
          description,
          url: pageUrl,
          isPartOf: { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url },
          inLanguage: lang === "ta" ? "ta-IN" : "en-IN"
        },
        itemList,
        {
          "@type": "BreadcrumbList",
          "@id": `${pageUrl}#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: home, item: `${site.url}${site.homeHref || "/"}` },
            { "@type": "ListItem", position: 2, name: heading, item: pageUrl }
          ]
        }
      ]
    }
  };
}

export function safeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function buildSeoReport(services, site, options = {}) {
  const lang = options.lang === "ta" ? "ta" : "en";
  const items = services.map((service) => {
    const seo = serviceSeo(service, site, {
      lang,
      phone: options.phone,
      imageUrl: options.imageUrl?.(service),
      keywordOverride: options.keywordOverrides?.[service.slug]
    });
    return {
      slug: service.slug,
      title: seo.title,
      metaTitle: seo.metaTitle,
      titleLength: seo.metaTitle.length,
      description: seo.description,
      descriptionLength: seo.description.length,
      keywords: seo.keywords,
      generatedKeywords: seo.generatedKeywords,
      keywordOverride: seo.keywordOverride,
      hasKeywordOverride: hasKeywordOverride(seo.keywordOverride),
      canonical: seo.canonical,
      pageUrl: seo.pageUrl,
      subtopicCount: seo.subtopics.length,
      subtopics: seo.subtopics,
      checks: {
        image: Boolean(service.image),
        blurb: Boolean(pick(lang, service.blurb, service.blurbTa)),
        subtopics: seo.subtopics.length > 0
      }
    };
  });
  return {
    generatedAt: new Date().toISOString(),
    language: lang,
    services: items,
    summary: {
      services: items.length,
      subtopics: items.reduce((sum, item) => sum + item.subtopicCount, 0),
      missingImages: items.filter((item) => !item.checks.image).length,
      missingDescriptions: items.filter((item) => !item.checks.blurb).length,
      customKeywordServices: items.filter((item) => item.hasKeywordOverride).length
    }
  };
}
