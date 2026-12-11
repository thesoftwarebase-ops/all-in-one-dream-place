import { site } from "@/data/site";
import { uiTa } from "@/data/site-ta";

// The Website text tab edits every string that lives in code (nav, buttons,
// form labels, footer, cart, SEO, WhatsApp templates). Content records —
// services, brand, about, FAQs, steps — keep their own dashboard tabs.
// Each item is a dotted path into the site object plus a dashboard label.
const GROUPS = [
  {
    id: "brand",
    label: "Brand & navigation",
    items: [
      ["name", "Site name"],
      ["tagline", "Tagline"],
      ["instagramLabel", "Instagram label"],
      ["instagramHandle", "Instagram handle"],
      ["mapsLabel", "Maps link label"],
      ["address", "Studio address"],
      ["addressParts.locality", "City"],
      ["loader.note", "Loading note"],
      ["loader.switching", "Language switch note"],
      ["language.label", "Language label"],
      ["language.switchToTamil", "Switch to Tamil (label)"],
      ["language.switchToEnglish", "Switch to English (label)"],
      ["nav.0.label", "Menu — Services"],
      ["nav.1.label", "Menu — Clients"],
      ["nav.2.label", "Menu — About Us"],
      ["navCta.label", "Header button"],
      ["navMeta", "Header tagline"],
      ["menuOpenLabel", "Close menu"],
      ["menuClosedLabel", "Open menu"]
    ]
  },
  {
    id: "home",
    label: "Home & section headings",
    items: [
      ["hero.subtitle", "Hero intro"],
      ["hero.note", "Hero line (default)"],
      ["hero.primaryCta.label", "Hero button"],
      ["homeOwner.cta.label", "Owner story button"],
      ["sections.services.heading", "Services heading"],
      ["sections.services.intro", "Services intro"],
      ["sections.featured.heading", "Featured heading"],
      ["sections.featured.intro", "Featured intro"],
      ["sections.how.heading", "How it works heading"],
      ["sections.how.intro", "How it works intro"],
      ["sections.how.stepWord", "Step word"],
      ["sections.how.nextWord", "Next word"],
      ["sections.work.heading", "Our work heading"],
      ["sections.work.intro", "Our work intro"],
      ["sections.enquire.heading", "Enquire heading"],
      ["sections.enquire.intro", "Enquire intro"],
      ["cta.heading", "Closing band heading"],
      ["cta.text", "Closing band text"]
    ]
  },
  {
    id: "services",
    label: "Services pages",
    items: [
      ["servicesPage.breadcrumbHome", "Breadcrumb — Home"],
      ["servicesPage.abstract", "Services page intro"],
      ["servicesPage.viewAll", "View all services"],
      ["servicesPage.exploreLabel", "Card link label"],
      ["servicesPage.whyHeading", "Why-book heading"],
      ["servicesPage.countSuffix", "Count suffix"],
      ["servicesPage.askUs", "Ask us button"],
      ["servicesPage.subtopicsHeading", "Subtopics heading"],
      ["servicesPage.subtopicsIntro", "Subtopics intro"],
      ["servicesPage.galleryHeading", "Gallery heading"],
      ["servicesPage.aboutHeading", "About heading"],
      ["servicesPage.showcaseHeading", "Showcase heading"],
      ["servicesPage.showcaseIntro", "Showcase intro"]
    ]
  },
  {
    id: "clients",
    label: "Clients",
    items: [
      ["clients.heading", "Clients heading"],
      ["clients.intro", "Clients intro"],
      ["clients.label", "Clients label"],
      ["clients.backLabel", "Back to all clients"],
      ["clients.showcaseHeading", "Client gallery heading"],
      ["clients.showcaseIntro", "Client gallery intro"]
    ]
  },
  {
    id: "social",
    label: "FAQs & testimonials",
    items: [
      ["faq.heading", "FAQ heading"],
      ["faq.intro", "FAQ intro"],
      ["testimonials.heading", "Testimonials heading"],
      ["testimonials.intro", "Testimonials intro"],
      ["testimonials.viewInsta", "View profile label"],
      ["testimonials.slideLabel", "Slide label"],
      ["testimonials.photoAlt", "Review photo description"],
      ["testimonials.emptyHeading", "Empty heading"],
      ["testimonials.emptyText", "Empty text"]
    ]
  },
  {
    id: "form",
    label: "Enquiry form",
    items: [
      ["form.nameLabel", "Name label"],
      ["form.namePlaceholder", "Name placeholder"],
      ["form.phoneLabel", "Phone label"],
      ["form.phonePlaceholder", "Phone placeholder"],
      ["form.dateLabel", "Date label"],
      ["form.locationLabel", "Location label"],
      ["form.locationPlaceholder", "Location placeholder"],
      ["form.functionLabel", "Function label"],
      ["form.functionPlaceholder", "Function placeholder"],
      ["form.budgetLabel", "Budget label"],
      ["form.budgetOptional", "Budget optional note"],
      ["form.budgetPlaceholder", "Budget placeholder"],
      ["form.requirementLabel", "Requirement label"],
      ["form.requirementPlaceholder", "Requirement placeholder"],
      ["form.honeypot", "Honeypot label (hidden)"],
      ["form.submit", "Submit button"],
      ["form.sending", "Sending button"],
      ["form.success", "Success message"],
      ["form.sendViaWhatsApp", "WhatsApp fallback link"],
      ["form.errorFallback", "Error fallback"],
      ["form.errorGeneric", "Generic error"],
      ["form.sideHeading", "Contact panel heading"],
      ["form.chatInstead", "Chat label"],
      ["form.emailInstead", "Email label"],
      ["form.errors.resend", "Error — resend"],
      ["form.errors.name", "Error — name"],
      ["form.errors.phone", "Error — phone"],
      ["form.errors.date", "Error — date"],
      ["form.errors.location", "Error — location"],
      ["form.errors.functionType", "Error — function"],
      ["form.errors.requirement", "Error — requirement"],
      ["form.errors.saveFail", "Error — save failed"]
    ]
  },
  {
    id: "functions",
    label: "Function choices",
    items: site.functions.map((fn, i) => [`functions.${i}`, fn])
  },
  {
    id: "cart",
    label: "Cart & order",
    items: [
      ["cart.add", "Add to cart"],
      ["cart.addShort", "Add short"],
      ["cart.addedShort", "Added short"],
      ["cart.added", "Added"],
      ["cart.remove", "Remove"],
      ["cart.openCart", "Open cart"],
      ["cart.viewCart", "View cart"],
      ["cart.addedToast", "Added toast"],
      ["cart.sheetTitle", "Cart title"],
      ["cart.sheetNote", "Cart note"],
      ["cart.viewPhotos", "View photos"],
      ["cart.picks", "Picks suffix"],
      ["cart.review", "Review order"],
      ["cart.close", "Close cart"],
      ["cart.clear", "Clear cart"],
      ["cart.itemOne", "Single item word"],
      ["cart.itemMany", "Plural items word"],
      ["cart.itemService", "Service label"],
      ["cart.itemSubtopic", "Subtopic label"],
      ["cart.orderTitle", "Order page title"],
      ["cart.orderIntro", "Order page intro"],
      ["cart.orderEmpty", "Empty cart"],
      ["cart.orderEmptyCta", "Empty cart button"],
      ["cart.nameLabel", "Order name label"],
      ["cart.namePlaceholder", "Order name placeholder"],
      ["cart.phoneLabel", "Order phone label"],
      ["cart.phonePlaceholder", "Order phone placeholder"],
      ["cart.eventDateLabel", "Event date label"],
      ["cart.eventLocationLabel", "Event location label"],
      ["cart.eventLocationPlaceholder", "Event location placeholder"],
      ["cart.confirm", "Confirm button"],
      ["cart.successTitle", "Success title"],
      ["cart.successBody", "Success body"],
      ["cart.successNote", "Success note"],
      ["cart.reopen", "Reopen WhatsApp"],
      ["cart.editOrder", "Edit order"],
      ["cart.clearStart", "Clear and start over"],
      ["cart.fieldsRequired", "Missing fields error"]
    ]
  },
  {
    id: "footer",
    label: "Footer",
    items: [
      ["footer.about", "Short description"],
      ["footer.visitTitle", "Visit heading"],
      ["footer.contactTitle", "Contact heading"],
      ["footer.whatsappLabel", "WhatsApp label"],
      ["footer.hoursTitle", "Hours heading"],
      ["footer.hoursDays", "Days"],
      ["footer.hoursTime", "Time"],
      ["footer.exploreTitle", "Explore heading"],
      ["footer.servicesTitle", "Services heading"],
      ["footer.backToTop", "Back to top"]
    ]
  },
  {
    id: "seo",
    label: "Search & accessibility",
    items: [
      ["meta.title", "Page title"],
      ["meta.description", "Meta description"],
      ["meta.ogTitle", "Social title"],
      ["meta.ogDescription", "Social description"],
      ["logoAlt", "Logo description"],
      ["a11y.skip", "Skip link"],
      ["a11y.home", "Home link label"],
      ["a11y.hero", "Hero label"],
      ["a11y.primaryNav", "Primary nav label"],
      ["a11y.mobileNav", "Mobile nav label"],
      ["a11y.footerNav", "Footer nav label"],
      ["a11y.breadcrumb", "Breadcrumb label"],
      ["a11y.moreServices", "More services label"],
      ["a11y.sliderPrev", "Previous slide"],
      ["a11y.sliderNext", "Next slide"],
      ["a11y.instaProfile", "Instagram profile link"]
    ]
  },
  {
    id: "whatsapp",
    label: "WhatsApp messages",
    items: [
      ["whatsappGreeting", "Chat greeting"],
      ["waMsg.intro", "Enquiry message intro"],
      ["waMsg.name", "Enquiry — name"],
      ["waMsg.phone", "Enquiry — phone"],
      ["waMsg.date", "Enquiry — date"],
      ["waMsg.location", "Enquiry — location"],
      ["waMsg.function", "Enquiry — function"],
      ["waMsg.requirement", "Enquiry — requirement"],
      ["waMsg.budget", "Enquiry — budget"],
      ["waMsg.empty", "Enquiry — empty marker"]
    ]
  },
  {
    id: "waorder",
    label: "WhatsApp order message",
    items: [
      ["waOrder.intro", "Order greeting"],
      ["waOrder.line", "Order intro line"],
      ["waOrder.picksTitle", "Order picks heading"],
      ["waOrder.fullService", "Full-service suffix"],
      ["waOrder.detailsTitle", "Order details heading"],
      ["waOrder.date", "Order — event date"],
      ["waOrder.location", "Order — location"],
      ["waOrder.closing", "Order closing line"],
      ["waOrder.thanks", "Order thank-you"]
    ]
  }
];

function readPath(root, path) {
  return path.split(".").reduce((value, key) => (value == null ? undefined : value[key]), root);
}

function writePath(root, path, value) {
  const keys = path.split(".");
  let node = root;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i];
    if (node[key] == null || typeof node[key] !== "object") node[key] = {};
    node = node[key];
  }
  node[keys[keys.length - 1]] = value;
}

export const uiGroups = GROUPS.map((group) => ({
  id: group.id,
  label: group.label,
  items: group.items.map(([path, label]) => ({ path, label }))
}));

export const uiCatalog = uiGroups.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label }))
);

export function uiDefaults() {
  const out = {};
  for (const item of uiCatalog) {
    const en = readPath(site, item.path);
    out[item.path] = {
      en: typeof en === "string" ? en : "",
      ta: typeof uiTa[item.path] === "string" ? uiTa[item.path] : ""
    };
  }
  return out;
}

// Deep clone site.js with the chosen language substituted for every
// catalogued string. Editing English in the dashboard also flows through.
export function localizeSite(lang, ui = {}) {
  const clone = JSON.parse(JSON.stringify(site));
  for (const item of uiCatalog) {
    const entry = ui[item.path];
    if (!entry) continue;
    const fallback = readPath(site, item.path);
    const en = typeof entry.en === "string" && entry.en.trim() ? entry.en : fallback;
    const ta = typeof entry.ta === "string" ? entry.ta.trim() : "";
    const value = lang === "ta" ? ta || en : en;
    if (typeof value === "string") writePath(clone, item.path, value);
  }
  return clone;
}
