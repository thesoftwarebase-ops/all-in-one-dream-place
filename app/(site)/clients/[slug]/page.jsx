import Link from "next/link";
import { notFound } from "next/navigation";
import { site, services as seedServices } from "@/data/site";
import { getServices, getContent } from "@/lib/content";
import ClientGallery from "@/components/services/ClientGallery";
import CtaBand from "@/components/ui/CtaBand";

export function generateStaticParams() {
  return seedServices.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = true;

// Compact client page: title, short line, then the photo gallery with a
// lightbox carousel. The Clients toggle hides these pages server-side too.
export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const services = await getServices();
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return { title: s.title, description: s.blurb };
}

export default async function ClientDetailPage({ params }) {
  const { slug } = await params;
  const [services, content] = await Promise.all([getServices(), getContent("clients")]);
  if (content.visible === false) notFound();
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();

  const shots = s.clients?.length ? s.clients : [{ src: s.image, caption: s.title }];

  return (
    <>
      <div className="bg-ivory pb-12 pt-24 sm:pb-16 sm:pt-32">
        <article className="mx-auto max-w-6xl px-4 sm:px-6">
          <nav aria-label={site.a11y.breadcrumb}>
            <p className="text-sm font-medium text-ink/60">
              <Link href={site.homeHref} className="rounded transition-colors hover:text-teal-bright">
                {site.servicesPage.breadcrumbHome}
              </Link>
              <span aria-hidden="true" className="mx-2 text-gold">/</span>
              <Link href={site.clients.href} className="rounded transition-colors hover:text-teal-bright">
                {site.clients.label}
              </Link>
              <span aria-hidden="true" className="mx-2 text-gold">/</span>
              <span aria-current="page" className="text-ink/80">{s.title}</span>
            </p>
          </nav>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <h1 className="max-w-3xl font-tagline text-4xl font-bold leading-tight text-plum sm:text-5xl">{s.title}</h1>
            <Link
              href={site.clients.href}
              className="group inline-flex items-center gap-2 rounded-full border border-gold/60 px-4 py-2 text-sm font-bold text-teal-bright transition-all hover:-translate-y-0.5 hover:border-gold hover:text-teal-deep"
            >
              <span aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5">←</span>
              {site.clients.backLabel}
            </Link>
          </div>
          {s.blurb ? <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/80 sm:text-base">{s.blurb}</p> : null}

          <section aria-labelledby="client-gallery-heading" className="mt-6 sm:mt-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="client-gallery-heading" className="font-tagline text-3xl font-bold text-plum sm:text-4xl">
                {site.clients.showcaseHeading}
              </h2>
              <p className="text-sm text-ink/60">{site.clients.showcaseIntro}</p>
            </div>
            <div className="mt-4 sm:mt-5">
              <ClientGallery items={shots} title={s.title} />
            </div>
          </section>
        </article>
      </div>
      <CtaBand />
    </>
  );
}
