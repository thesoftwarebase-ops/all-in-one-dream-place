import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site, services as seedServices } from "@/data/site";
import { getServices } from "@/lib/content";
import { mediaImage } from "@/lib/media";
import { getMediaBase } from "@/lib/media-base";
import { serviceItem } from "@/lib/cart";
import AddToCartButton from "@/components/cart/AddToCartButton";
import SubtopicCard from "@/components/services/SubtopicCard";
import ClientGallery from "@/components/services/ClientGallery";
import CtaBand from "@/components/ui/CtaBand";
import { InstagramIcon } from "@/components/ui/SocialIcons";

export function generateStaticParams() {
  return seedServices.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = true;

// Dashboard edits go live within a minute — no rebuild needed.
export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const services = await getServices();
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return { title: s.title, description: s.blurb };
}

// Compact detail page: title, media + one paragraph, actions, then the
// subtopic products. No showcase slider — minimal scrolling on phones.
export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const services = await getServices();
  const base = await getMediaBase();
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();

  const para = [s.blurb, ...(s.details || [])].filter(Boolean).join(" ");
  // Service-level photos are the fallback presentation: shown only when the
  // service has NO subtopics (subtopics take over the page otherwise).
  const hasSubtopics = Boolean(s.subtopics?.length);
  const galleryShots = hasSubtopics
    ? []
    : (s.gallery || []).map((g) => ({ src: g.src, caption: g.caption || "" })).filter((g) => g.src);

  return (
    <>
      <div className="bg-paper pb-12 pt-24 sm:pb-16 sm:pt-32">
        <article className="mx-auto max-w-6xl px-4 sm:px-6">
          <nav aria-label={site.a11y.breadcrumb}>
            <p className="text-sm font-medium text-ink/60">
              <Link href={site.homeHref} className="rounded transition-colors hover:text-orchid">
                {site.servicesPage.breadcrumbHome}
              </Link>
              <span aria-hidden="true" className="mx-2 text-orchid">/</span>
              <Link href={site.servicesPage.href} className="rounded transition-colors hover:text-orchid">
                {site.sections.services.heading}
              </Link>
              <span aria-hidden="true" className="mx-2 text-orchid">/</span>
              <span aria-current="page" className="text-ink/80">{s.title}</span>
            </p>
          </nav>

          <h1 className="sr-only">{s.title}</h1>

          {s.subtopics?.length ? (
            <section aria-labelledby="subtopics-heading" className="mt-2 sm:mt-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 id="subtopics-heading" className="font-tagline text-3xl font-bold text-plum sm:text-4xl">
                  {site.servicesPage.subtopicsHeading}
                </h2>
                <p className="text-sm text-ink/60">{site.servicesPage.subtopicsIntro}</p>
              </div>
              <ul className="mt-4 grid grid-cols-2 items-stretch gap-3 sm:mt-5 sm:grid-cols-3 sm:gap-5">
                {s.subtopics.map((st) => (
                  <li key={st.id} className="h-full">
                    <SubtopicCard service={{ slug: s.slug, title: s.title }} subtopic={st} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="about-service-heading" className="mt-10 grid grid-cols-1 gap-6 border-t border-lavender/30 pt-8 sm:mt-14 md:grid-cols-2 md:items-start md:gap-10 md:pt-10">
            <figure className="order-2 overflow-hidden rounded-2xl border border-lavender/50 bg-mist/50 shadow-[0_20px_50px_-28px_rgba(51,11,69,0.45)] md:order-1">
              <Image
                src={mediaImage(s.image, base)}
                alt={s.title}
                width={800}
                height={600}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </figure>

            <div className="order-1 flex flex-col gap-4 md:order-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-orchid">
                {site.servicesPage.aboutHeading}
              </p>
              <h2 id="about-service-heading" className="font-tagline text-3xl font-bold leading-tight text-plum sm:text-4xl">
                {s.title}
              </h2>
              <p className="text-[15px] leading-relaxed text-ink/85 sm:text-base">{para}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={site.navCta.href}
                  className="rounded-full bg-plum px-7 py-3 text-center text-[15px] font-bold text-white shadow-[0_10px_26px_-10px_rgba(74,21,95,0.5)] transition-all hover:-translate-y-0.5"
                >
                  {site.navCta.label}
                </Link>
                <AddToCartButton item={serviceItem(s)} />
                <a
                  href={site.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${site.instagramLabel} — ${site.instagramHandle}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-lavender/60 bg-white text-plum transition-all hover:-translate-y-0.5 hover:border-orchid hover:bg-lavender/10"
                >
                  <InstagramIcon className="h-5 w-5" />
                </a>
              </div>
            </div>
          </section>

          {galleryShots.length ? (
            <section aria-labelledby="service-gallery-heading" className="mt-10 border-t border-lavender/30 pt-8 sm:mt-14 sm:pt-10">
              <h2 id="service-gallery-heading" className="font-tagline text-3xl font-bold text-plum sm:text-4xl">
                {site.servicesPage.galleryHeading}
              </h2>
              <div className="mt-4 sm:mt-5">
                <ClientGallery items={galleryShots} title={s.title} />
              </div>
            </section>
          ) : null}
        </article>
      </div>
      <CtaBand />
    </>
  );
}
