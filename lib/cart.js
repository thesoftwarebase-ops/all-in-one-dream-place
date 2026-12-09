// Client-side cart helpers (pseudo e-commerce — selections only, no payments).
// localStorage holds an array of CartItem:
//   { kind: "service", serviceSlug, serviceTitle, image }
//   { kind: "subtopic", serviceSlug, serviceTitle, subtopicId, subtopicTitle, image }
export const CART_KEY = "aidp-cart-v1";

export function lineKey(item) {
  return item?.kind === "subtopic"
    ? `subtopic:${item.serviceSlug}:${item.subtopicId}`
    : `service:${item.serviceSlug}`;
}

export function serviceItem(service) {
  return {
    kind: "service",
    serviceSlug: service.slug,
    serviceTitle: service.title,
    image: service.image || ""
  };
}

export function subtopicItem(service, sub) {
  return {
    kind: "subtopic",
    serviceSlug: service.slug,
    serviceTitle: service.title,
    subtopicId: sub.id,
    subtopicTitle: sub.title,
    image: sub.image || ""
  };
}

export function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter(
      (i) =>
        i &&
        (i.kind === "service" || i.kind === "subtopic") &&
        typeof i.serviceSlug === "string" &&
        i.serviceSlug
    );
  } catch {
    return [];
  }
}

export function writeCart(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {}
}
