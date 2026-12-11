import Link from "next/link";
import { mediaImage } from "@/lib/media";
import { getMediaBase } from "@/lib/media-base";
import { getContent } from "@/lib/content";
import { getLang, getPublicSite } from "@/lib/public-site";
import { pick } from "@/lib/i18n";
import Reveal from "../ui/Reveal";
import SectionDivider from "../ui/SectionDivider";

// Home owner block (Dashboard -> Home -> Owner Section).
// Framed portrait with a name plate on the left, story on the right.
export default async function OwnerSection({ content }) {
  const [site, lang, about] = await Promise.all([getPublicSite(), getLang(), getContent("about")]);
  const c = content || site.homeOwner;
  const cta = site.homeOwner.cta || null;
  const role = pick(lang, about.ownerRole, about.ownerRoleTa);
  const base = await getMediaBase();
  return (
    <section aria-labelledby="owner-heading" className="relative overflow-hidden bg-white py-12 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-16 hidden w-[420px] select-none opacity-20 md:block [mask-image:radial-gradient(closest-side,black_68%,transparent)]"
      >
        <img src={site.flower} alt="" draggable={false} loading="lazy" className="h-auto w-full" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionDivider align="center" className="mb-7 sm:mb-10" />

        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 md:grid-cols-12 md:gap-14">
          <Reveal className="md:col-span-5">
            <figure className="relative mx-auto w-full max-w-[260px] sm:max-w-sm">
              <div aria-hidden="true" className="absolute -inset-3 rounded-[2rem] border border-gold/60" />
              <div aria-hidden="true" className="absolute -inset-1.5 rounded-[2rem] border border-gold/25" />
              <div className="relative overflow-hidden rounded-[2rem] border-2 border-gold bg-plum-deep shadow-[0_30px_70px_-28px_rgba(51,11,69,0.6)]">
                <img
                  src={mediaImage(c.image || site.homeOwner.image, base)}
                  alt={`${site.name} — ${role}`}
                  width={600}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full object-cover object-top"
                />
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-plum-deep/75 via-plum-deep/25 to-transparent" />
                <figcaption className="absolute inset-x-4 bottom-4 rounded-xl border border-gold/50 bg-plum-deep/45 px-3 py-2 text-center backdrop-blur-sm">
                  <span className="block font-tagline text-xl font-bold leading-tight text-white">{site.name}</span>
                  <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-lavender-soft">
                    {role}
                  </span>
                </figcaption>
              </div>
            </figure>
          </Reveal>

          <Reveal delay={120} className="md:col-span-7">
            <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-orchid">
              <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-orchid" />
              {site.name}
            </p>
            <h2 id="owner-heading" className="mt-3 font-tagline text-4xl font-bold leading-tight text-plum sm:text-5xl">
              {pick(lang, c.heading, c.headingTa)}
            </h2>
            <div aria-hidden="true" className="mt-4 flex items-center gap-3 sm:mt-5">
              <span className="h-px w-14 bg-gradient-to-r from-lavender to-lavender/0" />
              <span className="h-1.5 w-1.5 rotate-45 bg-orchid" />
              <span className="h-px flex-1 bg-gradient-to-r from-lavender/30 to-transparent" />
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/80 first-letter:float-left first-letter:mr-1.5 first-letter:font-tagline first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.85] first-letter:text-plum sm:mt-5 sm:text-lg">
              {pick(lang, c.text, c.textTa)}
            </p>
            <p className="mt-4 font-tagline text-2xl font-bold text-plum/80 sm:mt-5">
              — {role}, {site.name}
            </p>
            {cta?.href ? (
              <Link
                href={cta.href}
                className="group mt-5 inline-flex items-center gap-2 rounded-full border border-lavender/60 bg-lavender/15 px-6 py-2.5 text-sm font-bold text-plum transition-all hover:-translate-y-0.5 hover:border-orchid hover:bg-lavender/25"
              >
                {cta.label}
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
