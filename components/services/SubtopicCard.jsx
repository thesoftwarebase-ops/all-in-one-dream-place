"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { useLanguage } from "@/components/language/LanguageProvider";
import { pick } from "@/lib/i18n";
import { subtopicItem } from "@/lib/cart";
import AddToCartButton from "@/components/cart/AddToCartButton";

// Subtopic product card. Tapping the photo opens a photo viewer with a
// carousel (when there are multiple images), ×, arrows and swipe support.
export default function SubtopicCard({ service, subtopic }) {
  const { site, lang } = useLanguage();
  const base = useMediaBase();
  const title = pick(lang, subtopic.title, subtopic.titleTa);
  const text = pick(lang, subtopic.text, subtopic.textTa);
  const serviceTitle = pick(lang, service.title, service.titleTa);
  const images = [...new Set([subtopic.image, ...(subtopic.gallery || [])].filter(Boolean))];
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [touchX, setTouchX] = useState(null);

  const count = images.length;
  const go = (dir) => setIdx((i) => (i + dir + count) % Math.max(1, count));

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, count]);

  return (
    <div className="group/sub relative flex h-full flex-col overflow-hidden rounded-2xl border border-lavender/50 bg-white shadow-[0_14px_34px_-22px_rgba(51,11,69,0.45)] transition-all duration-300 hover:-translate-y-1 hover:border-lavender hover:shadow-[0_22px_44px_-20px_rgba(51,11,69,0.5)]">
      <button
        type="button"
        onClick={() => {
          setIdx(0);
          setOpen(true);
        }}
        aria-label={`${title} — ${site.cart.viewPhotos}`}
        className="group/photo flex flex-1 flex-col text-left"
      >
        <span className="relative block aspect-square w-full overflow-hidden bg-mist/50">
          {subtopic.image ? (
            <Image
              src={mediaImage(subtopic.image, base)}
              alt=""
              aria-hidden="true"
              fill
              loading="lazy"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 30vw"
              className="object-cover transition-transform duration-300 group-hover/sub:scale-105"
            />
          ) : null}
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-deep/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover/photo:opacity-100" />
          <span
            aria-hidden="true"
            className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-plum-deep/55 text-white backdrop-blur-sm transition-transform duration-300 group-hover/photo:scale-110"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4M11 8.5v5M8.5 11h5" strokeLinecap="round" />
            </svg>
          </span>
        </span>
        <span className="flex flex-1 flex-col gap-1.5 p-3 pb-0 sm:p-4 sm:pb-0">
          <span className="line-clamp-3 font-tagline text-lg font-bold leading-snug text-plum sm:text-xl">{title}</span>
          {text ? (
            <span className="text-[13px] leading-relaxed text-ink/75 sm:text-sm">{text}</span>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-orchid">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-3.5 w-3.5">
              <rect x="3" y="7" width="18" height="13" rx="2.5" />
              <circle cx="12" cy="13.5" r="3.2" />
              <path d="M8 7l1.2-2h5.6L16 7" strokeLinejoin="round" />
            </svg>
            {site.cart.viewPhotos}
          </span>
        </span>
      </button>
      <div className="p-3 pt-2 sm:p-4 sm:pt-2">
        <AddToCartButton item={subtopicItem(service, subtopic)} className="w-full" />
      </div>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
        >
          <div aria-hidden="true" onClick={() => setOpen(false)} className="absolute inset-0 bg-plum-deep/85 backdrop-blur-sm" />
          <div className="cart-rise relative flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-lavender/50 bg-paper shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-lavender/40 px-4 py-3">
              <p className="min-w-0 truncate font-tagline text-2xl font-bold text-plum">{title}</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={site.cart.close}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-lavender text-2xl leading-none text-plum transition-colors hover:border-orchid hover:bg-lavender/15"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <div
              className="relative aspect-[4/3] w-full overflow-hidden bg-plum-deep"
              onTouchStart={(e) => setTouchX(e.touches?.[0]?.clientX ?? null)}
              onTouchEnd={(e) => {
                if (touchX == null) return;
                const dx = (e.changedTouches?.[0]?.clientX ?? touchX) - touchX;
                if (Math.abs(dx) > 40 && count > 1) go(dx < 0 ? 1 : -1);
                setTouchX(null);
              }}
            >
              {images[idx] ? (
                <Image
                  src={mediaImage(images[idx], base)}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 100vw, 672px"
                  className="object-contain"
                />
              ) : null}
              {count > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label={site.a11y.sliderPrev}
                    className="absolute left-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-lavender/60 bg-plum-deep/50 text-xl text-lavender-soft backdrop-blur-sm transition-all hover:scale-105 hover:bg-white hover:text-plum"
                  >
                    <span aria-hidden="true">‹</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label={site.a11y.sliderNext}
                    className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-lavender/60 bg-plum-deep/50 text-xl text-lavender-soft backdrop-blur-sm transition-all hover:scale-105 hover:bg-white hover:text-plum"
                  >
                    <span aria-hidden="true">›</span>
                  </button>
                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-plum-deep/60 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                    {idx + 1} / {count}
                  </span>
                </>
              ) : null}
            </div>

            {count > 1 ? (
              <div className="flex items-center justify-center gap-2 border-t border-lavender/40 px-4 py-3">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setIdx(i)}
                    aria-label={`${title} — ${i + 1}`}
                    aria-pressed={i === idx}
                    className={`relative h-12 w-12 overflow-hidden rounded-lg border transition-all ${
                      i === idx ? "border-lavender ring-2 ring-orchid/40" : "border-lavender/30 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={mediaImage(src, base)} alt="" aria-hidden="true" fill sizes="48px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-3 border-t border-lavender/40 px-4 py-3">
              <span className="min-w-0 truncate text-sm font-medium text-ink/60">{serviceTitle}</span>
              <AddToCartButton item={subtopicItem(service, subtopic)} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
