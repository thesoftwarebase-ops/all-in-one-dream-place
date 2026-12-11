"use client";

import { createContext, useContext, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE } from "@/lib/i18n";
import LanguageLoader from "./LanguageLoader";

// Holds the visitor's language and the server-localized site config for
// every client component. Switching writes the cookie and refreshes the
// server tree in place — same URL, no /ta routes.
const LanguageContext = createContext(null);

export default function LanguageProvider({ initialLang = "en", initialSite, children }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // initialSite is replaced by the server on router.refresh(), so client
  // components always read the freshly localized copy.
  const site = initialSite;

  // Keep the document language in sync for screen readers and fonts.
  useEffect(() => {
    document.documentElement.lang = initialLang;
  }, [initialLang]);

  // Hold the page still behind the brand loader while the server tree
  // re-renders in the newly selected language.
  useEffect(() => {
    if (!pending) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [pending]);

  function setLang(next) {
    if (next !== "en" && next !== "ta") return;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  return (
    <LanguageContext.Provider value={{ lang: initialLang, site, setLang, pending }}>
      {children}
      {pending ? <LanguageLoader site={site} /> : null}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}

export function useSiteConfig() {
  return useLanguage().site;
}
