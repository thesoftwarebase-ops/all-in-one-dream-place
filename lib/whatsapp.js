import { site as seedSite } from "@/data/site";
import { pick } from "@/lib/i18n";

// Message builders accept the already-localized site config (server or
// context) and the chosen language only for paired cart item titles.
export function buildEnquiryMessage(d, siteConfig = seedSite) {
  const m = siteConfig.waMsg || seedSite.waMsg;
  const lines = [
    m.intro,
    `${m.name}: ${d.name || m.empty}`,
    `${m.phone}: ${d.phone || m.empty}`,
    `${m.date}: ${d.date || m.empty}`,
    `${m.location}: ${d.location || m.empty}`,
    `${m.function}: ${d.functionType || d.function || m.empty}`,
    `${m.requirement}: ${d.requirement || m.empty}`,
    d.budget ? `${m.budget}: ${d.budget}` : null
  ].filter(Boolean);
  return lines.join("\n");
}

export function enquiryWhatsAppUrl(waNumber, data, siteConfig = seedSite) {
  const msg = buildEnquiryMessage(data, siteConfig);
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
}

// Order message for the pseudo e-commerce cart — written in the customer's
// voice so it reads like a real WhatsApp message to the studio.
function prettyDate(iso, lang = "en") {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

export function buildOrderMessage(items, data, siteConfig = seedSite, lang = "en") {
  const m = siteConfig.waOrder || seedSite.waOrder;
  const labels = siteConfig.waMsg || seedSite.waMsg;
  // Group picks by service so subtopics read naturally under their service.
  const groups = new Map();
  for (const i of items) {
    if (!groups.has(i.serviceSlug)) {
      groups.set(i.serviceSlug, { title: pick(lang, i.serviceTitle, i.serviceTitleTa), hasService: false, subs: [] });
    }
    const g = groups.get(i.serviceSlug);
    if (i.kind === "subtopic") g.subs.push(pick(lang, i.subtopicTitle, i.subtopicTitleTa));
    else g.hasService = true;
  }

  const lines = [
    m.intro.replace("{name}", siteConfig.name),
    "",
    m.line,
    "",
    m.picksTitle
  ];
  for (const g of groups.values()) {
    if (g.subs.length) {
      // The Tamil copy is trimmed when localized, so the separating space
      // is added here instead of relying on a leading space in the template.
      lines.push(`• ${g.title}${g.hasService ? ` ${m.fullService.trim()}` : ""}`);
      for (const s of g.subs) lines.push(`    – ${s}`);
    } else {
      lines.push(`• ${g.title}`);
    }
  }
  lines.push(
    "",
    m.detailsTitle,
    `${labels.name}: ${data.name}`,
    `${labels.phone}: ${data.phone}`,
    `${m.date}: ${prettyDate(data.date, lang)}`,
    `${m.location}: ${data.location}`,
    "",
    m.closing,
    "",
    m.thanks
  );
  return lines.join("\n");
}
