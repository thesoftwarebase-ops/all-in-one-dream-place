"use client";

import { useLanguage } from "./LanguageProvider";

// EN | தமிழ் switch. Language names stay in their own script so the
// choice is recognisable even to a first-time Tamil visitor.
export default function LanguageToggle({ tone = "light", className = "" }) {
  const { lang, site, setLang, pending } = useLanguage();
  const next = lang === "ta" ? "en" : "ta";
  const label = lang === "ta" ? site.language.switchToEnglish : site.language.switchToTamil;
  const base =
    tone === "dark"
      ? "border-white/30 bg-white/10 text-white"
      : "border-lavender/70 bg-white text-plum";
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      aria-label={label}
      title={label}
      disabled={pending}
      className={`inline-flex items-center gap-0.5 rounded-full border p-0.5 text-[11px] font-bold transition-all hover:-translate-y-0.5 disabled:opacity-70 ${base} ${className}`}
    >
      <span
        className={`rounded-full px-2.5 py-1 transition-colors ${
          lang === "en" ? "bg-plum text-white" : "text-ink/70"
        }`}
      >
        EN
      </span>
      <span
        className={`rounded-full px-2.5 py-1 transition-colors ${
          lang === "ta" ? "bg-plum text-white" : "text-ink/70"
        }`}
      >
        தமிழ்
      </span>
    </button>
  );
}
