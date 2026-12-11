import Link from "next/link";
import { getLang, getPublicSite } from "@/lib/public-site";
import { pick } from "@/lib/i18n";
import Reveal from "../ui/Reveal";
import SectionDivider from "../ui/SectionDivider";

export default async function BrandIntro({ brand }) {
  const [site, lang] = await Promise.all([getPublicSite(), getLang()]);
  const b = brand || site.brand;
  const heading = pick(lang, b.heading, b.headingTa);
  const text = pick(lang, b.text, b.textTa);
  const ctaLabel = pick(lang, b.cta?.label, b.cta?.labelTa);
  return (
    <section aria-labelledby="brand-heading" className="bg-white pb-10 pt-10 sm:pb-28 sm:pt-24">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <SectionDivider align="center" />
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.22em] text-orchid">
            {site.name}
          </p>
          <h2 id="brand-heading" className="mx-auto mt-3 max-w-2xl font-tagline text-4xl font-bold leading-tight text-plum sm:text-6xl">
            {heading}
          </h2>
          <div className="mx-auto mt-5 flex max-w-md items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-lavender" />
            <span className="h-2 w-2 rotate-45 border border-lavender bg-lavender/30" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-lavender" />
          </div>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-ink/80 sm:mt-5 sm:text-lg">
            {text}
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
            <Link
              href={site.navCta.href}
              className="w-full rounded-full bg-plum px-8 py-3.5 text-center text-base font-bold text-white shadow-[0_10px_30px_-10px_rgba(74,21,95,0.55)] transition-all hover:-translate-y-0.5 sm:w-auto"
            >
              {site.navCta.label}
            </Link>
            <Link
              href={b.cta.href}
              className="w-full rounded-full border border-lavender px-8 py-3.5 text-center text-base font-semibold text-plum transition-all hover:-translate-y-0.5 hover:border-orchid hover:bg-lavender/10 sm:w-auto"
            >
              {ctaLabel}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
