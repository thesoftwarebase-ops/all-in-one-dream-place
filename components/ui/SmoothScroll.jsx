"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

// Buttery smooth scrolling for the public site, skipped entirely for
// reduced-motion users — and for the admin panel, where native scrolling
// (mouse wheels, scrollable sidebars) must behave normally.
export default function SmoothScroll() {
  const lenisRef = useRef(null);
  const pathname = usePathname();

  // One effect, one dependency — the array never changes size. Lenis is
  // destroyed/re-created on route changes and never runs on admin routes.
  useEffect(() => {
    const isAdminRoute = pathname?.startsWith("/dashboard") || pathname?.startsWith("/login");
    if (isAdminRoute) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.4, smoothWheel: true });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [pathname]);

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
