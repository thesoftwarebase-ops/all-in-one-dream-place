import { site } from "@/data/site";

export function buildEnquiryMessage(d) {
  const m = site.waMsg;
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

export function enquiryWhatsAppUrl(waNumber, data) {
  const msg = buildEnquiryMessage(data);
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
}

// Order message for the pseudo e-commerce cart — written in the customer's
// voice so it reads like a real WhatsApp message to the studio.
function prettyDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export function buildOrderMessage(items, data) {
  // Group picks by service so subtopics read naturally under their service.
  const groups = new Map();
  for (const i of items) {
    if (!groups.has(i.serviceSlug)) {
      groups.set(i.serviceSlug, { title: i.serviceTitle, hasService: false, subs: [] });
    }
    const g = groups.get(i.serviceSlug);
    if (i.kind === "subtopic") g.subs.push(i.subtopicTitle);
    else g.hasService = true;
  }

  const lines = [
    `Hello ${site.name}! 👋`,
    "",
    "I'd like to place an order from your website.",
    "",
    "*What I've picked*"
  ];
  for (const g of groups.values()) {
    if (g.subs.length) {
      lines.push(`• ${g.title}${g.hasService ? " — full service plus:" : ""}`);
      for (const s of g.subs) lines.push(`    – ${s}`);
    } else {
      lines.push(`• ${g.title}`);
    }
  }
  lines.push(
    "",
    "*My details*",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Event date: ${prettyDate(data.date)}`,
    `Location: ${data.location}`,
    "",
    "Kindly share the availability and quotation for the above.",
    "",
    "Thank you."
  );
  return lines.join("\n");
}
