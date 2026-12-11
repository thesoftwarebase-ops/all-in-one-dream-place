"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { useLanguage } from "@/components/language/LanguageProvider";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import { InstagramIcon } from "../ui/SocialIcons";

// Photo-only review carousel. Each slide is the review screenshot the owner
// uploaded, with its editable Instagram link in a bar below the photo.
export default function Testimonials({ items }) {
  const { site } = useLanguage();
  const t = site.testimonials;
  const base = useMediaBase();
  const list = (items ?? t.items).filter((x) => x?.image);
  const n = list.length;
  const fallbackHandle = site.instagramHandle.replace(/^@/, "");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const idleSince = useRef(Date.now());
  const touchStart = useRef(null);

  const go = (dir) => {
    idleSince.current = Date.now();
    setActive((a) => (a + dir + n) % n);
  };

  const goTo = (i) => {
    idleSince.current = Date.now();
    setActive(i);
  };

  // Keep the index valid if the owner removes slides.
  useEffect(() => {
    setActive((a) => (n ? Math.min(a, n - 1) : 0));
  }, [n]);

  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      if (Date.now() - idleSince.current < 6000) return;
      idleSince.current = Date.now();
      setActive((a) => (a + 1) % n);
    }, 1000);
    return () => clearInterval(id);
  }, [n, paused]);

  const onTouchStart = (e) => {
    setPaused(true);
    const touch = e.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (e) => {
    idleSince.current = Date.now();
    setPaused(false);
    if (!touchStart.current || n < 2) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(dx < 0 ? 1 : -1);
  };

  return (
    <section aria-labelledby="testimonials-heading" className="bg-mist pb-16 pt-3 sm:pb-24 sm:pt-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading id="testimonials-heading" heading={t.heading} intro={t.intro} tone="dark" />

        {n ? (
          <Reveal className="mt-10">
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label={t.heading}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => {
                idleSince.current = Date.now();
                setPaused(false);
              }}
              onFocusCapture={() => setPaused(true)}
              onBlurCapture={() => {
                idleSince.current = Date.now();
                setPaused(false);
              }}
            >
              <div
                className="overflow-hidden rounded-3xl border border-lavender/50 bg-white shadow-[0_24px_60px_-30px_rgba(51,11,69,0.45)]"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
              >
                <ul
                  className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
                  style={{ transform: `translateX(-${active * 100}%)` }}
                >
                  {list.map((item, i) => {
                    const handle = item.insta || fallbackHandle;
                    const href = `${site.instaUrl}${handle}`;
                    return (
                      <li
                        key={`${item.image}-${i}`}
                        className="w-full shrink-0"
                        aria-hidden={i !== active}
                        inert={i === active ? undefined : true}
                      >
                        <figure>
                          <div className="flex h-[400px] items-center justify-center bg-white p-2 sm:h-[540px]">
                            <Image
                              src={mediaImage(item.image, base)}
                              alt={t.photoAlt}
                              width={item.w || 1080}
                              height={item.h || 1200}
                              sizes="(max-width: 768px) 100vw, 672px"
                              loading="eager"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <figcaption className="border-t border-lavender/50 bg-white px-4 py-3 sm:px-5">
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`@${handle} — ${site.a11y.instaProfile}`}
                              className="group/ig flex items-center justify-between gap-3 rounded-full px-1 py-0.5 text-sm font-bold text-plum transition-colors hover:text-orchid"
                            >
                              <span className="inline-flex min-w-0 items-center gap-2">
                                <InstagramIcon className="h-4 w-4 shrink-0 text-orchid transition-transform duration-300 group-hover/ig:scale-110" />
                                <span className="truncate">@{handle}</span>
                              </span>
                              <span className="shrink-0 text-[13px] font-semibold text-orchid transition-colors group-hover/ig:text-plum">
                                {t.viewInsta} →
                              </span>
                            </a>
                          </figcaption>
                        </figure>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={site.a11y.sliderPrev}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-plum/25 bg-white text-xl text-plum shadow-sm transition-all hover:scale-105 hover:border-orchid hover:text-orchid active:scale-95"
                >
                  <span aria-hidden="true">‹</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {list.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`${t.slideLabel} ${i + 1}`}
                      aria-current={i === active ? "true" : undefined}
                      className={`h-2.5 rounded-full transition-all ${
                        i === active ? "w-7 bg-plum" : "w-2.5 bg-lavender hover:bg-orchid"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={site.a11y.sliderNext}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-plum/25 bg-white text-xl text-plum shadow-sm transition-all hover:scale-105 hover:border-orchid hover:text-orchid active:scale-95"
                >
                  <span aria-hidden="true">›</span>
                </button>
              </div>
            </div>
          </Reveal>
        ) : (
          <Reveal className="mt-10">
            <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-lavender bg-white/60 p-8 text-center sm:p-12">
              <span aria-hidden="true" className="font-tagline text-6xl font-bold leading-none text-lavender">
                &ldquo;
              </span>
              <p className="mt-2 font-tagline text-3xl font-bold text-plum sm:text-4xl">
                {t.emptyHeading}
              </p>
              <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-ink/75">
                {t.emptyText}
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
