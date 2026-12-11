import SectionHeading from "../ui/SectionHeading";
import { getLang, getPublicSite } from "@/lib/public-site";
import { pick } from "@/lib/i18n";

export default async function Faq({ items }) {
  const [site, lang] = await Promise.all([getPublicSite(), getLang()]);
  const t = site.faq;
  const list = items ?? t.items;
  return (
    <section aria-labelledby="faq-heading" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading id="faq-heading" heading={t.heading} intro={t.intro} tone="dark" center divider={false} />

        <div className="mt-10 flex flex-col gap-4">
          {list.map((item, i) => {
            const q = pick(lang, item.q, item.qTa);
            const a = pick(lang, item.a, item.aTa);
            return (
            <details
              key={q || i}
              name="faq"
              className="group relative overflow-hidden rounded-2xl border border-lavender/60 bg-mist transition-all duration-300 hover:-translate-y-0.5 hover:border-orchid hover:bg-white hover:shadow-[0_18px_44px_-20px_rgba(74,21,95,0.25)] open:border-orchid/60 open:bg-white open:shadow-[0_18px_44px_-20px_rgba(74,21,95,0.25)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-4 left-0 w-[3px] origin-top scale-y-0 rounded-full bg-orchid transition-transform duration-300 group-hover:scale-y-100 group-open:scale-y-100"
              />
              <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded px-4 py-4 pl-5 [&::-webkit-details-marker]:hidden sm:gap-4 sm:px-5 sm:pl-6">
                <span aria-hidden="true" className="font-tagline text-xl font-bold text-plum/60 transition-colors group-hover:text-plum">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`min-w-0 flex-1 font-tagline font-bold leading-snug text-ink transition-colors group-hover:text-orchid ${
                  lang === "ta" ? "text-base sm:text-2xl" : "text-2xl"
                }`}>
                  {q}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-lavender text-2xl leading-none text-plum transition-all duration-300 group-hover:scale-110 group-hover:border-orchid group-hover:bg-lavender-soft group-open:rotate-135 group-open:border-plum group-open:bg-plum group-open:text-white"
                >
                  +
                </span>
              </summary>
              <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-open:grid-rows-[1fr]">
                <div className="overflow-hidden">
                  <p className="max-w-2xl px-5 pb-5 pl-6 text-[15px] leading-relaxed text-ink/80">
                    {a}
                  </p>
                </div>
              </div>
            </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
