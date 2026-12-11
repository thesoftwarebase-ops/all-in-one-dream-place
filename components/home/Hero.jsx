"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { useLanguage } from "@/components/language/LanguageProvider";

// Full-bleed crossfading carousel. Motion is opacity + slow drift only
// (GPU-composited). Autoplay pauses on hover, touch and hidden tabs.
export default function Hero({ slides, note }) {
  const { site, lang } = useLanguage();
  const base = useMediaBase();
  const list = slides?.length ? slides : site.hero.slides;
  // Tagline is one string in the CMS; colour the second phrase for contrast.
  const commaAt = site.tagline.lastIndexOf(",");
  const tagLead = commaAt === -1 ? site.tagline : site.tagline.slice(0, commaAt + 1);
  const tagTail = commaAt === -1 ? "" : site.tagline.slice(commaAt + 1).trim();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const idleSince = useRef(Date.now());
  const touchStart = useRef(null);
  const n = list.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e) => setReduced(e.matches);
    if (typeof mq.addEventListener === "function") mq.addEventListener("change", handler);
    return () => {
      if (typeof mq.removeEventListener === "function") mq.removeEventListener("change", handler);
    };
  }, []);

  useEffect(() => {
    if (reduced || paused || n < 2) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      if (Date.now() - idleSince.current < 3000) return;
      idleSince.current = Date.now();
      setActive((a) => (a + 1) % n);
    }, 1000);
    return () => clearInterval(id);
  }, [reduced, paused, n]);

  const go = (dir) => {
    idleSince.current = Date.now();
    setActive((a) => (a + dir + n) % n);
  };

  // Deliberate horizontal swipes only: a vertical scroll (or a tiny
  // movement) never changes the slide.
  const onTouchStart = (e) => {
    setPaused(true);
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    idleSince.current = Date.now();
    setPaused(false);
    if (!touchStart.current || n < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(dx < 0 ? 1 : -1);
  };

  const show = reduced ? [list[0]] : list;

  return (
    <section
      id={site.anchors.top}
      aria-label={site.a11y.hero}
      className="relative flex min-h-svh items-center justify-center overflow-hidden bg-plum-deep"
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => {
          idleSince.current = Date.now();
          setPaused(false);
        }}
      >
      {show.map((s, i) => {
        const isActive = reduced || i === active;
        return (
          <div
            key={`${s.src}-${i}`}
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? "z-0 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
          >
            <Image
              src={mediaImage(s.src, base)}
              alt=""
              fill
              priority={i === 0}
              loading={i === 0 ? undefined : "lazy"}
              sizes="100vw"
              className={`object-cover ${isActive && !reduced ? "showcase-drift" : ""}`}
            />
          </div>
        );
      })}

      {/* Neutral readability grade + vignette — no colour cast on the photo */}
      <div aria-hidden="true" className="absolute inset-0 z-10 bg-gradient-to-b from-black/70 via-black/35 to-black/80" />
      <div aria-hidden="true" className="absolute inset-0 z-10 shadow-[inset_0_0_180px_rgba(0,0,0,0.5)]" />

      <div
        className="relative z-20 mx-auto max-w-3xl px-5 pb-24 pt-44 text-center sm:px-8 sm:pt-48"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => {
          idleSince.current = Date.now();
          setPaused(false);
        }}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => {
          idleSince.current = Date.now();
          setPaused(false);
        }}
      >
        <h1
          className={`hero-entrance font-tagline font-bold leading-[1.1] text-white ${
            lang === "ta" ? "text-4xl sm:text-6xl" : "text-5xl sm:text-7xl"
          }`}
        >
          {tagLead}
          {tagTail ? (
            <>
              {" "}
              <span className="text-lavender">{tagTail}</span>
            </>
          ) : null}
        </h1>

        <div className="hero-entrance-2 mt-6 flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-lavender" />
          <span className="h-2 w-2 rotate-45 border border-lavender bg-lavender/30" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-lavender" />
        </div>

        <p className="hero-entrance-2 mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
          {site.hero.subtitle}
        </p>

        <p className="hero-entrance-2 mx-auto mt-5 font-tagline text-2xl font-bold text-lavender-soft sm:text-3xl">
          {note || site.hero.note}
        </p>

        <div className="hero-entrance-2 mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href={site.hero.primaryCta.href}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-center text-base font-bold text-plum shadow-[0_10px_36px_-8px_rgba(51,11,69,0.55)] transition-all hover:-translate-y-0.5 hover:bg-lavender-soft hover:shadow-[0_16px_44px_-8px_rgba(51,11,69,0.6)] sm:w-auto"
          >
            {site.hero.primaryCta.label}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {!reduced && n > 1 ? (
          <div className="hero-entrance-2 mt-4 flex items-center justify-center gap-4">
            <div aria-hidden="true" className="h-0.5 w-24 overflow-hidden rounded-full bg-white/20 sm:w-40">
              <span key={active} className="hero-progress block h-full w-full bg-lavender" />
            </div>
          </div>
        ) : null}
      </div>

      {!reduced && n > 1 ? (
        <div className="absolute right-4 top-28 z-30 flex flex-row gap-2 sm:bottom-5 sm:right-24 sm:top-auto md:bottom-auto md:right-8 md:top-1/2 md:-translate-y-1/2 md:flex-col md:gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={site.a11y.sliderPrev}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-xl text-white backdrop-blur-sm transition-all hover:scale-105 hover:border-lavender hover:text-lavender-soft active:scale-95"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={site.a11y.sliderNext}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-xl text-white backdrop-blur-sm transition-all hover:scale-105 hover:border-lavender hover:text-lavender-soft active:scale-95"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
