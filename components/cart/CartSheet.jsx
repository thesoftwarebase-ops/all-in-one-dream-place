"use client";

import Link from "next/link";
import { useEffect } from "react";
import { lineKey } from "@/lib/cart";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { useLanguage } from "@/components/language/LanguageProvider";
import { pick } from "@/lib/i18n";
import { useCart } from "./CartProvider";

// Cart quick view: bottom sheet on mobile, right drawer on desktop.
// "Review order" hands over to the full /order page.
export default function CartSheet() {
  const { site, lang } = useLanguage();
  const t = site.cart;
  const base = useMediaBase();
  const { items, count, remove, clear, isOpen, closeCart } = useCart();
  const titleOf = (item) =>
    item.kind === "subtopic"
      ? pick(lang, item.subtopicTitle, item.subtopicTitleTa)
      : pick(lang, item.serviceTitle, item.serviceTitleTa);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeCart]);

  return (
    <div aria-hidden={!isOpen} className={`fixed inset-0 z-[80] ${isOpen ? "visible" : "invisible"} transition-[visibility] duration-300`}>
      <div
        onClick={closeCart}
        aria-hidden="true"
        className={`absolute inset-0 bg-plum-deep/50 backdrop-blur-[2px] transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.sheetTitle}
        className={`absolute flex max-h-[82vh] flex-col bg-paper shadow-[0_-20px_60px_-20px_rgba(51,11,69,0.5)] transition-transform duration-300 inset-x-0 bottom-0 rounded-t-3xl border-t border-lavender/60 md:inset-y-0 md:bottom-auto md:left-auto md:right-0 md:h-full md:max-h-none md:w-[26rem] md:rounded-none md:border-l md:border-t-0 ${
          isOpen ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-y-0 md:translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-lavender/40 px-5 py-4">
          <div>
            <p className="font-tagline text-3xl font-bold text-plum">{t.sheetTitle}</p>
            <p className="text-[13px] font-medium text-ink/60">
              {count} {count === 1 ? t.itemOne : t.itemMany}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label={t.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-lavender text-2xl leading-none text-plum transition-colors hover:border-orchid hover:bg-lavender/15"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div data-lenis-prevent className="nice-scroll flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-tagline text-2xl font-bold text-plum">{t.orderEmpty}</p>
              <Link
                href={site.servicesPage.href}
                onClick={closeCart}
                className="mt-4 inline-block rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
              >
                {t.orderEmptyCta}
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((item) => {
                const key = lineKey(item);
                return (
                  <li key={key} className="flex items-center gap-3 rounded-2xl border border-lavender/40 bg-white p-2.5">
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-lavender/30 bg-mist/40">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={mediaImage(item.image, base)} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-tagline text-lg font-bold leading-snug text-ink">
                        {titleOf(item)}
                      </span>
                      {item.kind === "subtopic" ? (
                        <span className="block truncate text-[12px] font-medium text-ink/60">
                          {pick(lang, item.serviceTitle, item.serviceTitleTa)}
                        </span>
                      ) : null}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(key)}
                      aria-label={`${t.remove} — ${titleOf(item)}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-plum/30 text-lg text-plum transition-colors hover:border-plum"
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-lavender/40 px-5 py-4">
          <p className="mb-3 text-[12px] leading-relaxed text-ink/60">{t.sheetNote}</p>
          <Link
            href="/order"
            onClick={closeCart}
            className={`block rounded-full px-6 py-3.5 text-center text-base font-bold transition-transform hover:-translate-y-0.5 ${
              items.length
                ? "bg-plum text-white shadow-[0_10px_26px_-10px_rgba(74,21,95,0.6)]"
                : "pointer-events-none bg-lavender/40 text-plum/50"
            }`}
            aria-disabled={!items.length}
          >
            {t.review}
          </Link>
          {items.length ? (
            <button type="button" onClick={clear} className="mt-2 w-full rounded-full px-4 py-2 text-center text-sm font-semibold text-plum/80 transition-colors hover:text-plum">
              {t.clear}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
