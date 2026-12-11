import Image from "next/image";
import Link from "next/link";
import { serviceHref } from "@/data/site";
import { getLang, getPublicSite } from "@/lib/public-site";
import { pick } from "@/lib/i18n";
import { mediaImage } from "@/lib/media";
import { getMediaBase } from "@/lib/media-base";
import { serviceItem } from "@/lib/cart";
import AddToCartButton from "@/components/cart/AddToCartButton";
import ServiceIcon from "./ServiceIcon";

// Shared service card. The card body is one link to the detail page;
// the Add to cart control is a separate action (outside the link).
// `compact` renders the small mobile-grid tile (image + add button).
// `href` overrides the target (the /clients page sends its cards to
// /clients/[slug]); `showCart` turns the cart control off there.
export default async function ServiceCard({ service: s, index = 0, href, showCart = true, compact = false }) {
  const [base, site, lang] = await Promise.all([getMediaBase(), getPublicSite(), getLang()]);
  const cardHref = href || serviceHref(s.slug);
  const item = serviceItem(s);
  const title = pick(lang, s.title, s.titleTa);
  // A cleared tile label still gets the Tamil title rather than the
  // English one, so the compact grid stays in the chosen language.
  const tileLabel = pick(lang, s.tileLabel || s.title, s.tileLabelTa || s.titleTa);
  const blurb = pick(lang, s.blurb, s.blurbTa);

  if (compact) {
    return (
      <div className="group/tile relative flex aspect-[10/14] flex-col rounded-xl border border-lavender/60 bg-white p-1.5 shadow-[0_2px_8px_-4px_rgba(51,11,69,0.18)] transition-all duration-200 hover:border-orchid/60 hover:shadow-[0_8px_20px_-12px_rgba(74,21,95,0.3)] active:scale-[0.98]">
        <Link
          href={cardHref}
          aria-label={`${title} — ${site.servicesPage.exploreLabel}`}
          title={title}
          className="flex min-h-0 flex-1 flex-col"
        >
          <span className="relative block min-h-0 flex-1 overflow-hidden rounded-lg bg-lavender-soft/50">
            <Image
              src={mediaImage(s.image, base)}
              alt=""
              aria-hidden="true"
              fill
              loading="lazy"
              sizes="33vw"
              className="object-cover transition-transform duration-300 group-hover/tile:scale-105"
            />
          </span>
          <span className="mt-1.5 line-clamp-2 shrink-0 px-0.5 text-center text-[10px] font-semibold leading-[1.35] text-plum sm:text-[11px]">
            {tileLabel}
          </span>
        </Link>
        {showCart ? (
          <span className="mt-1.5 block shrink-0">
            <AddToCartButton item={item} compact />
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-lavender/60 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-orchid/60 hover:shadow-[0_20px_44px_-18px_rgba(74,21,95,0.28)]">
      <Link
        href={cardHref}
        aria-label={`${title} — ${site.servicesPage.exploreLabel}`}
        className="flex flex-1 flex-col"
      >
        <span className="relative block aspect-[4/3] overflow-hidden border-b border-lavender/60 bg-lavender-soft/50">
          <Image
            src={mediaImage(s.image, base)}
            alt=""
            aria-hidden="true"
            fill
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-plum-deep/60 to-transparent" />
          <span
            aria-hidden="true"
            className="absolute right-3 top-3 rounded-full bg-plum-deep/55 px-2.5 py-1 font-tagline text-lg font-bold leading-none text-white backdrop-blur-sm"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </span>
        <span className={`flex flex-1 flex-col px-5 ${showCart ? "pb-3" : "pb-5"}`}>
          <span className="relative z-10 -mt-8 mb-1 inline-flex h-14 w-14 items-center justify-center rounded-full bg-plum text-lavender-soft ring-2 ring-lavender transition-transform duration-300 group-hover:scale-105">
            <ServiceIcon name={s.icon} />
          </span>
          <span className="mt-2 block font-tagline text-2xl font-bold leading-snug text-ink">{title}</span>
          <span className="mt-1.5 line-clamp-3 flex-1 text-[15px] leading-relaxed text-ink/75">{blurb}</span>
          <span className="mt-4 inline-flex items-center gap-1.5 self-start text-[15px] font-semibold text-orchid underline decoration-orchid decoration-2 underline-offset-4 transition-colors group-hover:text-plum-deep">
            {site.servicesPage.exploreLabel}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </span>
      </Link>
      {showCart ? (
        <span className="px-5 pb-5">
          <AddToCartButton item={item} className="w-full" />
        </span>
      ) : null}
    </div>
  );
}
