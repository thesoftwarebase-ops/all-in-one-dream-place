import { cache } from "react";
import { cookies } from "next/headers";
import { getUiText } from "./content";
import { localizeSite } from "./ui-catalog";
import { LANG_COOKIE } from "./i18n";

// Same URL, remembered choice: the visitor's language lives in a cookie
// so server components can render the right copy in place.
export { LANG_COOKIE };

export const getLang = cache(async () => {
  try {
    const store = await cookies();
    return store.get(LANG_COOKIE)?.value === "ta" ? "ta" : "en";
  } catch {
    return "en";
  }
});

// The whole site config with the chosen language applied to every
// catalogue-backed string. Cached for the duration of one request.
export const getPublicSite = cache(async () => {
  const [lang, ui] = await Promise.all([getLang(), getUiText()]);
  return localizeSite(lang, ui);
});
