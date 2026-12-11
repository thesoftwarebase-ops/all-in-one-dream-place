import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { services as seedServices } from "@/data/site";
import { getServices, getServiceKeywordOverrides } from "@/lib/content";
import { getLang, getPublicSite } from "@/lib/public-site";
import { pick, pickList } from "@/lib/i18n";
import { mediaImage } from "@/lib/media";
import { getMediaBase } from "@/lib/media-base";
import { serviceItem } from "@/lib/cart";
import { serviceSeo, safeJsonLd } from "@/lib/service-seo";
import { getWaNumber } from "@/data/site";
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
  const [services, lang, site, base, keywordOverrides] = await Promise.all([
    getServices(),
    getLang(),
    getPublicSite(),
    getMediaBase(),
    getServiceKeywordOverrides()
  ]);
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return serviceSeo(s, site, {
    lang,
    imageUrl: mediaImage(s.image, base),
    phone: getWaNumber(),
    keywordOverride: keywordOverrides[s.slug]
  }).metadata;
}

// Compact detail page: title, media, short line, feature points and the
// why-book points, then the subtopic products. No showcase slider.
export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const [services, base, site, lang, keywordOverrides] = await Promise.all([
    getServices(),
    getMediaBase(),
    getPublicSite(),
    getLang(),
    getServiceKeywordOverrides()
  ]);
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();

  const seo = serviceSeo(s, site, {
    lang,
    imageUrl: mediaImage(s.image, base),
    phone: getWaNumber(),
    keywordOverride: keywordOverrides[s.slug]
  });
  const title = pick(lang, s.title, s.titleTa);
  const blurb = pick(lang, s.blurb, s.blurbTa);
  // Feature lines and why-book points are separate dashboard lists, so
  // they render as separate lists rather than one joined paragraph.
  const features = pickList(lang, s.details || [], s.detailsTa).filter(Boolean);
  const whyPoints = pickList(lang, s.whyUs || [], s.whyUsTa).filter(Boolean);
  // Service-level photos are the fallback presentation: shown only when the
  // service has NO subtopics (subtopics take over the page otherwise).
  const hasSubtopics = Boolean(s.subtopics?.length);
  const galleryShots = hasSubtopics
    ? []
    : (s.gallery || [])
        .map((g) => ({
          src: g.src,
          caption: g.caption || "",
          captionTa: g.captionTa || "",
          text: g.text || "",
          textTa: g.textTa || ""
        }))
        .filter((g) => g.src);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(seo.jsonLd) }}
      />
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
              <span aria-current="page" className="text-ink/80">{title}</span>
            </p>
          </nav>

          <h1 className="sr-only">{title}</h1>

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
                    <SubtopicCard service={s} subtopic={st} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="about-service-heading" className="mt-10 grid grid-cols-1 gap-6 border-t border-lavender/30 pt-8 sm:mt-14 md:grid-cols-2 md:items-start md:gap-10 md:pt-10">
            <figure className="order-2 overflow-hidden rounded-2xl border border-lavender/50 bg-mist/50 shadow-[0_20px_50px_-28px_rgba(51,11,69,0.45)] md:order-1">
              <Image
                src={mediaImage(s.image, base)}
                alt={title}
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
                {title}
              </h2>
              {blurb ? (
                <p className="text-[15px] leading-relaxed text-ink/85 sm:text-base">{blurb}</p>
              ) : null}
              {features.length ? (
                <ul className="flex flex-col gap-2">
                  {features.map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink/85 sm:text-base">
                      <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rotate-45 bg-orchid" />
                      <span className="min-w-0">{line}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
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

          {whyPoints.length ? (
            <section aria-labelledby="why-book-heading" className="mt-10 border-t border-lavender/30 pt-8 sm:mt-14 sm:pt-10">
              <h2 id="why-book-heading" className="font-tagline text-3xl font-bold text-plum sm:text-4xl">
                {site.servicesPage.whyHeading}
              </h2>
              <ul className="mt-4 grid gap-2.5 rounded-2xl border border-lavender/50 bg-mist/50 p-4 sm:mt-5 sm:grid-cols-2 sm:gap-3 sm:p-5">
                {whyPoints.map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink/85">
                    <span aria-hidden="true" className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lavender/50 text-[11px] font-bold text-plum">
                      ✓
                    </span>
                    <span className="min-w-0">{line}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {galleryShots.length ? (
            <section aria-labelledby="service-gallery-heading" className="mt-10 border-t border-lavender/30 pt-8 sm:mt-14 sm:pt-10">
              <h2 id="service-gallery-heading" className="font-tagline text-3xl font-bold text-plum sm:text-4xl">
                {site.servicesPage.galleryHeading}
              </h2>
              <div className="mt-4 sm:mt-5">
                <ClientGallery items={galleryShots} title={title} />
              </div>
            </section>
          ) : null}
        </article>
      </div>
      <CtaBand />
    </>
  );
}
