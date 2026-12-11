import Link from "next/link";
import { getWaNumber } from "@/data/site";
import { getServices } from "@/lib/content";
import { getLang, getPublicSite } from "@/lib/public-site";
import { getMediaBase } from "@/lib/media-base";
import { mediaImage } from "@/lib/media";
import { servicesIndexSeo, safeJsonLd } from "@/lib/service-seo";
import Reveal from "@/components/ui/Reveal";
import SectionDivider from "@/components/ui/SectionDivider";
import ServiceCard from "@/components/ui/ServiceCard";
import CtaBand from "@/components/ui/CtaBand";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";

export const revalidate = 60;

export async function generateMetadata() {
  const [site, services, lang, base] = await Promise.all([
    getPublicSite(),
    getServices(),
    getLang(),
    getMediaBase()
  ]);
  return servicesIndexSeo(services, site, {
    lang,
    imageUrl: mediaImage(services[0]?.image || site.logo, base)
  }).metadata;
}

export default async function ServicesPage() {
  const [site, services, lang, base] = await Promise.all([
    getPublicSite(),
    getServices(),
    getLang(),
    getMediaBase()
  ]);
  const t = site.sections.services;
  const cta = site.servicesPage;
  const waHref = `https://wa.me/${getWaNumber()}?text=${encodeURIComponent(site.whatsappGreeting)}`;
  const seo = servicesIndexSeo(services, site, {
    lang,
    imageUrl: mediaImage(services[0]?.image || site.logo, base)
  });

  return (
    <div className="bg-paper pt-24 sm:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(seo.jsonLd) }}
      />
      {/* Compact mobile hero — products first, no dead space */}
      <section aria-labelledby="services-page-heading" className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <nav aria-label={site.a11y.breadcrumb}>
            <p className="text-sm font-medium text-ink/60">
              <Link href={site.homeHref} className="rounded transition-colors hover:text-orchid">
                {cta.breadcrumbHome}
              </Link>
              <span aria-hidden="true" className="mx-2 text-orchid">/</span>
              <span aria-current="page" className="text-ink">{t.heading}</span>
            </p>
          </nav>
          <h1 id="services-page-heading" className="mt-4 font-tagline text-4xl font-bold text-plum sm:mt-5 sm:text-6xl">
            {t.heading}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ink/80 sm:mt-4 sm:text-lg">
            {cta.abstract}
          </p>
          <SectionDivider align="center" className="mt-5 sm:mt-6" />
        </Reveal>
      </section>

      {/* Product grid */}
      <section aria-label={t.heading} className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pb-14 sm:pt-10">
        <div className="mb-3 flex items-center justify-between gap-3 sm:mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink/60">
            {services.length} {cta.countSuffix}
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-lavender/60 bg-white px-3.5 py-1.5 text-[12px] font-bold text-plum transition-all hover:-translate-y-0.5 hover:border-orchid hover:bg-lavender/10"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {cta.askUs}
          </a>
        </div>

        <ul className="grid grid-cols-3 items-stretch gap-2.5 sm:hidden">
          {services.map((s) => (
            <li key={s.slug} className="h-full">
              <ServiceCard service={s} compact />
            </li>
          ))}
        </ul>

        <ul className="hidden auto-rows-fr grid-cols-1 gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <li key={s.slug} className="h-full">
              <Reveal delay={Math.min(i * 60, 240)} className="h-full">
                <ServiceCard service={s} index={i} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand />
    </div>
  );
}
