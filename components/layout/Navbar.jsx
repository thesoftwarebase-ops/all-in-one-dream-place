"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { serviceHref, getWaNumber } from "@/data/site";
import { serviceItem } from "@/lib/cart";
import { useCart } from "@/components/cart/CartProvider";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { useLanguage } from "@/components/language/LanguageProvider";
import { pick } from "@/lib/i18n";
import LanguageToggle from "@/components/language/LanguageToggle";
import { InstagramIcon, WhatsAppIcon } from "../ui/SocialIcons";

function CartIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={className}>
      <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9.5" cy="19.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="17" cy="19.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CartBadge({ count }) {
  if (!count) return null;
  return (
    <span
      key={count}
      className="cart-pop absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-plum px-1 text-[11px] font-bold leading-none text-white"
    >
      {count}
    </span>
  );
}

// Admin-sidebar-style icons for the hamburger menu rows.
const MENU_ICONS = {
  "/services": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  "/clients": "M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0M17 11a3 3 0 1 0-2-5.2M22 20a5.5 5.5 0 0 0-4-5.3",
  "/about": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 7.5h.01"
};

function MenuIcon({ href, className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={className}>
      <path d={MENU_ICONS[href] || MENU_ICONS["/services"]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// navLinks arrives filtered from the server layout so CMS-hidden
// sections (e.g. Clients) never flash in the menu on either platform.
export default function Navbar({ navLinks = [], services: serviceList = [] } = {}) {
  const { site, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count, openCart } = useCart();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/services")) setServicesOpen(true);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const waHref = `https://wa.me/${getWaNumber()}`;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Utility strip */}
      <div className="hidden bg-plum-deep text-white sm:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2 text-[13px] font-medium leading-none tracking-wide">
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded text-white/90 transition-colors hover:text-lavender-soft">
            <WhatsAppIcon />
            {site.footer.whatsappLabel} · {site.addressParts.locality}
          </a>
          <a
            href={site.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded text-white/90 transition-colors hover:text-lavender-soft"
          >
            <InstagramIcon className="h-5 w-5" />
            {site.instagramHandle}
          </a>
        </div>
      </div>

      {/* Main bar — white, lavender rules */}
      <div
        className={`bg-paper/95 backdrop-blur transition-shadow duration-300 ${
          scrolled ? "shadow-[0_10px_36px_-14px_rgba(51,11,69,0.5)]" : ""
        }`}
      >
        <div aria-hidden="true" className="h-[3px] bg-gradient-to-r from-lavender/20 via-orchid to-lavender/20" />
        <nav aria-label={site.a11y.primaryNav} className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link href={site.homeHref} className="group flex shrink-0 items-center" aria-label={`${site.name} — ${site.a11y.home}`}>
            <span className="inline-flex rounded-full shadow-[0_6px_20px_-6px_rgba(51,11,69,0.55)] ring-[3px] ring-gold ring-offset-2 ring-offset-paper transition-transform duration-300 group-hover:scale-[1.04]">
              <img
                src={site.logoSm}
                alt={site.logoAlt}
                width={96}
                height={96}
                loading="eager"
                className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24"
              />
            </span>
          </Link>

          <button
            type="button"
            className="inline-flex items-center gap-2.5 rounded-full bg-plum-deep px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-lavender/50 transition-transform hover:-translate-y-0.5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <span aria-hidden="true" className="flex flex-col gap-1">
              <span className="h-0.5 w-5 bg-lavender-soft" />
              <span className="h-0.5 w-5 bg-lavender-soft" />
              <span className="h-0.5 w-3.5 bg-lavender-soft" />
            </span>
            {site.menuClosedLabel}
          </button>

          <ul className="hidden items-center gap-5 lg:flex xl:gap-8">
            {navLinks.map((l) => {
              const isActive = pathname === l.href;
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`group relative rounded py-1 font-tagline font-bold transition-colors ${
                      lang === "ta" ? "text-base xl:text-xl" : "text-lg xl:text-2xl"
                    } ${isActive ? "text-orchid" : "text-ink hover:text-orchid"}`}
                  >
                    {l.label}
                    <span
                      aria-hidden="true"
                      className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left rounded bg-orchid transition-transform duration-300 ${
                        isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-[7px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 bg-orchid transition-opacity duration-300"
                      style={{ opacity: isActive ? 1 : 0 }}
                    />
                  </Link>
                </li>
              );
            })}
            <li className="ml-1">
              <Link
                href={site.navCta.href}
                className="rounded-full bg-plum px-5 py-2.5 text-[13px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_6px_18px_-6px_rgba(74,21,95,0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_26px_-6px_rgba(74,21,95,0.7)] xl:px-7"
              >
                {site.navCta.label}
              </Link>
            </li>
            <li className="ml-1">
              <LanguageToggle />
            </li>
            <li className="ml-1">
              <button
                type="button"
                onClick={openCart}
                aria-label={site.cart.openCart}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-lavender text-plum transition-all hover:-translate-y-0.5 hover:border-orchid hover:bg-lavender/15"
              >
                <CartIcon className="h-5 w-5" />
                <CartBadge count={count} />
              </button>
            </li>
          </ul>
        </nav>
        <div aria-hidden="true" className="h-px bg-lavender/50" />
      </div>

      {/* Hamburger menu — 70% width panel, admin-sidebar style */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`fixed inset-0 z-[60] lg:hidden ${open ? "visible" : "invisible"} transition-[visibility] duration-300`}
      >
        <div
          onClick={() => setOpen(false)}
          aria-hidden="true"
          className={`absolute inset-0 bg-plum-deep/50 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <div
          className={`absolute inset-y-0 left-0 flex w-[70vw] max-w-[320px] flex-col overflow-hidden rounded-r-3xl border-r border-lavender/60 bg-gradient-to-b from-white/95 to-mist shadow-[20px_0_60px_-30px_rgba(51,11,69,0.45)] transition-transform duration-300 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-lavender/20 via-orchid to-lavender/20" />

          <div className="flex items-start justify-between gap-3 px-4 pt-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex shrink-0 rounded-full ring-2 ring-gold ring-offset-1 ring-offset-paper">
                <img src={site.logoSm} alt={site.logoAlt} width={64} height={64} loading="eager" className="h-10 w-10 rounded-full object-cover" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="line-clamp-2 font-tagline text-lg font-bold leading-tight text-plum">{site.name}</p>
                <p className="mt-0.5 truncate text-[8px] font-bold uppercase tracking-[0.18em] text-ink/60">{site.navMeta}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={site.menuOpenLabel}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-lavender text-2xl leading-none text-plum transition-colors hover:border-orchid hover:bg-lavender/20"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div aria-hidden="true" className="mx-4 mt-3 h-px bg-gradient-to-r from-lavender/50 to-transparent" />

          <nav aria-label={site.a11y.mobileNav} data-lenis-prevent className="no-scrollbar flex-1 overflow-y-auto px-3 py-4 overscroll-contain">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-ink/60">{site.footer.exploreTitle}</p>
            <ul className="flex flex-col gap-1">
              {navLinks.map((l) => {
                if (l.href === site.servicesPage.href) {
                  const active = pathname?.startsWith(site.servicesPage.href);
                  return (
                    <li key={l.href}>
                      <div
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14px] font-bold transition-colors ${
                          active ? "bg-lavender/30 text-plum" : "text-ink/65"
                        }`}
                      >
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            active ? "bg-plum text-white" : "bg-lavender/30 text-orchid"
                          }`}
                        >
                          <MenuIcon href={l.href} />
                        </span>
                        <button
                          type="button"
                          onClick={() => setServicesOpen((v) => !v)}
                          aria-expanded={servicesOpen}
                          className="flex flex-1 items-center justify-between gap-2 text-left"
                        >
                          {l.label}
                          <span aria-hidden="true" className={`text-orchid transition-transform duration-300 ${servicesOpen ? "rotate-90" : ""}`}>
                            ›
                          </span>
                        </button>
                      </div>
                      <div className={`grid transition-all duration-300 ${servicesOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                        <div className="overflow-hidden">
                          <ul className="ml-[1.45rem] flex flex-col gap-0.5 border-l border-lavender/25 py-1 pl-2">
                            <li>
                              <Link
                                href={l.href}
                                tabIndex={open ? 0 : -1}
                                onClick={() => setOpen(false)}
                                className="block rounded-lg px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-orchid hover:bg-lavender/10"
                              >
                                {site.servicesPage.viewAll}
                              </Link>
                            </li>
                            {serviceList.map((s) => (
                              <li key={s.slug} className="flex items-center gap-1.5">
                                <Link
                                  href={serviceHref(s.slug)}
                                  tabIndex={open ? 0 : -1}
                                  onClick={() => setOpen(false)}
                                  className="min-w-0 flex-1 truncate rounded-lg px-3 py-1.5 text-[12px] font-semibold text-ink/70 transition-colors hover:bg-lavender/10 hover:text-ink"
                                >
                                  {pick(lang, s.title, s.titleTa)}
                                </Link>
                                <AddToCartButton
                                  item={serviceItem(s)}
                                  compact
                                  className="!h-7 !w-auto shrink-0 !px-2 !text-[8px]"
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </li>
                  );
                }
                const isActive = pathname === l.href;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      tabIndex={open ? 0 : -1}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14px] font-bold transition-colors ${
                        isActive ? "bg-plum text-white shadow-[0_10px_24px_-14px_rgba(74,21,95,0.6)]" : "text-ink/65 hover:bg-lavender/15 hover:text-plum"
                      }`}
                    >
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                          isActive ? "bg-white/15 text-white" : "bg-lavender/30 text-orchid"
                        }`}
                      >
                        <MenuIcon href={l.href} />
                      </span>
                      <span className="flex-1">{l.label}</span>
                      {isActive ? <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white/70" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-auto border-t border-lavender/30 px-4 pb-6 pt-4">
            <div className="mb-3 flex justify-center">
              <LanguageToggle />
            </div>
            <Link
              href={site.navCta.href}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="block rounded-full bg-plum px-4 py-3 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_8px_22px_-10px_rgba(74,21,95,0.6)]"
            >
              {site.navCta.label}
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {site.footer.whatsappLabel}
            </a>
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              className="mt-3 flex items-center justify-center gap-2 text-[12px] font-medium text-ink/60"
            >
              <InstagramIcon className="h-4 w-4" />
              {site.instagramHandle}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
