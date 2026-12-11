import Link from "next/link";
import { notFound } from "next/navigation";
import { getServices, getContent } from "@/lib/content";
import { getPublicSite } from "@/lib/public-site";
import ServiceCard from "@/components/ui/ServiceCard";
import Reveal from "@/components/ui/Reveal";
import SectionDivider from "@/components/ui/SectionDivider";
import CtaBand from "@/components/ui/CtaBand";

// The Clients page shows the exact /services cards (static cover photo
// included), each linked to its own /clients/[slug] page where the
// client gallery lives. Compact mobile layout to match Services.
export const revalidate = 60;

export async function generateMetadata() {
  const site = await getPublicSite();
  return {
    title: site.clients.heading,
    description: site.clients.intro
  };
}

export default async function ClientsPage() {
  const [services, content, site] = await Promise.all([
    getServices(),
    getContent("clients"),
    getPublicSite()
  ]);
  if (content.visible === false) notFound();

  const t = site.clients;
  return (
    <div className="bg-paper pt-24 sm:pt-32">
      <section aria-labelledby="clients-page-heading" className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <nav aria-label={site.a11y.breadcrumb}>
            <p className="text-sm font-medium text-ink/60">
              <Link href={site.homeHref} className="rounded transition-colors hover:text-orchid">
                {site.servicesPage.breadcrumbHome}
              </Link>
              <span aria-hidden="true" className="mx-2 text-orchid">/</span>
              <span aria-current="page" className="text-ink">{t.label}</span>
            </p>
          </nav>
          <h1 id="clients-page-heading" className="clients-heading mt-4 font-tagline text-4xl font-bold text-plum sm:mt-5 sm:text-6xl">
            {t.heading}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ink/80 sm:mt-4 sm:text-lg">
            {t.intro}
          </p>
          <SectionDivider align="center" className="mt-5 sm:mt-6" />
        </Reveal>
      </section>

      <section aria-label={t.heading} className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pb-14 sm:pt-10">
        <div className="mb-3 flex items-center justify-between gap-3 sm:mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink/60">
            {services.length} {site.servicesPage.countSuffix}
          </p>
          <Link
            href={site.servicesPage.href}
            className="inline-flex items-center gap-1.5 rounded-full border border-lavender/60 bg-white px-3.5 py-1.5 text-[12px] font-bold text-plum transition-all hover:-translate-y-0.5 hover:border-orchid hover:bg-lavender/10"
          >
            {site.servicesPage.viewAll}
          </Link>
        </div>

        <ul className="grid grid-cols-3 items-stretch gap-2.5 sm:hidden">
          {services.map((s) => (
            <li key={s.slug} className="h-full">
              <ServiceCard service={s} compact href={`/clients/${s.slug}`} showCart={false} />
            </li>
          ))}
        </ul>

        <ul className="hidden auto-rows-fr grid-cols-1 gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <li key={s.slug} className="h-full">
              <Reveal delay={Math.min(i * 60, 240)} className="h-full">
                <ServiceCard service={s} index={i} href={`/clients/${s.slug}`} showCart={false} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand />
    </div>
  );
}
