"use client";

const PETALS = [
  "#E6CDE9",
  "#9C5BB5",
  "#4A155F",
  "#F4EAF7",
  "#E6CDE9",
  "#9C5BB5",
  "#F4EAF7",
  "#4A155F"
];

// Same visual language as SiteLoader, but driven by the language
// transition instead of page navigation. The copy stays in the current
// language until the refreshed tree arrives.
export default function LanguageLoader({ site }) {
  const note = (site.loader.switching || site.loader.note || "").replace(/[.…]+$/, "");
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={site.loader.switching}
      className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-paper px-6"
    >
      <div className="loader-flower relative h-32 w-32" aria-hidden="true">
        {PETALS.map((c, i) => (
          <span
            key={i}
            className="loader-petal absolute left-1/2 top-1/2 h-11 w-11"
            style={{
              backgroundColor: c,
              ["--r"]: `${i * 45}deg`,
              animationDelay: `${i * 90}ms`
            }}
          />
        ))}
        <span className="loader-core absolute left-1/2 top-1/2 h-7 w-7 rounded-full bg-gold shadow-[0_0_20px_rgba(74,21,95,0.5)]" />
      </div>

      <p className="mt-6 max-w-full text-center font-tagline text-4xl font-bold text-plum">
        {site.name}
      </p>
      <p className="mt-1 max-w-full text-center font-tagline text-2xl text-ink/70">
        {site.tagline}
      </p>
      <p className="mt-4 text-center text-sm font-medium tracking-wide text-ink/60">
        {note}
        <span className="loader-dot" style={{ animationDelay: "0ms" }}>.</span>
        <span className="loader-dot" style={{ animationDelay: "200ms" }}>.</span>
        <span className="loader-dot" style={{ animationDelay: "400ms" }}>.</span>
      </p>
    </div>
  );
}
