"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { useLanguage } from "@/components/language/LanguageProvider";
import { pick } from "@/lib/i18n";

// Client photo gallery: square tiles; tapping opens a carousel lightbox
// with ×, arrows, swipe, keyboard controls and per-photo captions.
export default function ClientGallery({ items, title }) {
  const { site, lang } = useLanguage();
  const base = useMediaBase();
  const list = (items || []).filter((g) => g?.src);
  const captionOf = (g) => pick(lang, g?.caption, g?.captionTa);
  const textOf = (g) => pick(lang, g?.text, g?.textTa);
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [touchX, setTouchX] = useState(null);
  const count = list.length;
  const current = list[idx];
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

  if (!count) return null;

  return (
    <>
      <ul className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-5">
        {list.map((g, i) => (
          <li key={`${g.src}-${i}`}>
            <button
              type="button"
              onClick={() => {
                setIdx(i);
                setOpen(true);
              }}
              aria-label={`${captionOf(g) || title} — ${i + 1}`}
              className="group/photo relative block w-full overflow-hidden rounded-2xl border border-lavender/40 bg-mist/40 text-left shadow-[0_10px_26px_-18px_rgba(51,11,69,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-lavender hover:shadow-[0_20px_40px_-20px_rgba(51,11,69,0.5)] active:scale-[0.98]"
            >
              <span className="relative block aspect-square overflow-hidden">
                <Image
                  src={mediaImage(g.src, base)}
                  alt={captionOf(g) || title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 30vw"
                  className="object-cover transition-transform duration-300 group-hover/photo:scale-105"
                />
              </span>
              {captionOf(g) ? (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum-deep/75 to-transparent px-3 pb-2 pt-10 font-tagline text-lg font-bold leading-tight text-white">
                  {captionOf(g)}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>

      {open ? (
        <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
          <div aria-hidden="true" onClick={() => setOpen(false)} className="absolute inset-0 bg-plum-deep/85 backdrop-blur-sm" />
          <div className="cart-rise relative flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-lavender/50 bg-paper shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-lavender/40 px-4 py-3">
              <p className="min-w-0 truncate font-tagline text-2xl font-bold text-plum">{captionOf(current) || title}</p>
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
              {current?.src ? (
                <Image src={mediaImage(current.src, base)} alt={captionOf(current) || title} fill sizes="(max-width: 768px) 100vw, 672px" className="object-contain" />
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

            {textOf(current) ? <p className="border-t border-lavender/40 px-5 py-3 text-sm leading-relaxed text-ink/75">{textOf(current)}</p> : null}

            {count > 1 ? (
              <div className="flex items-center justify-center gap-2 border-t border-lavender/40 px-4 py-3">
                {list.map((g, i) => (
                  <button
                    key={`${g.src}-t${i}`}
                    type="button"
                    onClick={() => setIdx(i)}
                    aria-label={`${captionOf(g) || title} — ${i + 1}`}
                    aria-pressed={i === idx}
                    className={`relative h-12 w-12 overflow-hidden rounded-lg border transition-all ${
                      i === idx ? "border-lavender ring-2 ring-orchid/40" : "border-lavender/30 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={mediaImage(g.src, base)} alt="" aria-hidden="true" fill sizes="48px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
