"use client";

import { useState } from "react";
import Link from "next/link";
import { getWaNumber } from "@/data/site";
import { buildOrderMessage } from "@/lib/whatsapp";
import { lineKey } from "@/lib/cart";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { useLanguage } from "@/components/language/LanguageProvider";
import { pick } from "@/lib/i18n";
import { useCart } from "./CartProvider";

const inputCls =
  "w-full rounded-xl border border-plum/30 bg-mist/60 px-4 py-3 text-base text-ink shadow-[inset_0_2px_6px_rgba(51,11,69,0.06)] placeholder:text-ink/60 transition-all focus:border-orchid focus:bg-white focus:outline-none focus:ring-2 focus:ring-orchid/40";
const labelCls = "mb-1.5 block text-sm font-bold text-ink";

export default function OrderForm() {
  const { site, lang } = useLanguage();
  const t = site.cart;
  const base = useMediaBase();
  const { items, remove, clear, ready } = useCart();
  const [values, setValues] = useState({ name: "", phone: "", date: "", location: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [lastUrl, setLastUrl] = useState("");
  const titleOf = (item) =>
    item.kind === "subtopic"
      ? pick(lang, item.subtopicTitle, item.subtopicTitleTa)
      : pick(lang, item.serviceTitle, item.serviceTitleTa);

  function onChange(e) {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  }

  function confirm(e) {
    e.preventDefault();
    const name = values.name.trim();
    const phone = values.phone.trim();
    const location = values.location.trim();
    if (!name || name.length < 2 || !/^[+\d][\d\s-]{6,17}$/.test(phone) || !values.date || !location) {
      setError(t.fieldsRequired);
      return;
    }
    const msg = buildOrderMessage(items, { name, phone, date: values.date, location }, site, lang);
    const url = `https://wa.me/${getWaNumber()}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setError("");
    setLastUrl(url);
    setSent(true);
    // The selection is intentionally NOT cleared here: the customer still
    // has to press Send inside WhatsApp. They decide when to clear it.
  }

  if (!ready) return <p className="mt-10 text-center text-ink/60">{site.dashboard.loading}</p>;

  if (sent) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-lavender/50 bg-white p-8 text-center shadow-[0_24px_60px_-28px_rgba(51,11,69,0.4)] sm:p-10">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-plum text-white ring-2 ring-lavender/70">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-7 w-7">
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <p className={`mt-4 text-balance font-tagline font-bold text-plum ${lang === "ta" ? "text-xl sm:text-3xl" : "text-4xl"}`}>{t.successTitle}</p>
        <p className="mt-2 text-base leading-relaxed text-ink/80">{t.successBody}</p>
        <p className="mt-3 rounded-xl bg-mist px-4 py-3 text-sm leading-relaxed text-ink/65">{t.successNote}</p>
        <button
          type="button"
          onClick={() => window.open(lastUrl, "_blank", "noopener,noreferrer")}
          className="mt-6 w-full rounded-full bg-plum px-8 py-3.5 text-base font-bold text-white shadow-[0_12px_32px_-10px_rgba(74,21,95,0.5)] transition-all hover:-translate-y-0.5 sm:w-auto"
        >
          {t.reopen}
        </button>
        <div className="mt-3 flex flex-col items-center justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setSent(false)}
            className="w-full rounded-full border border-lavender px-6 py-2.5 text-sm font-bold text-plum transition-colors hover:border-orchid hover:bg-lavender/10 sm:w-auto"
          >
            {t.editOrder}
          </button>
          <button
            type="button"
            onClick={() => {
              clear();
              setSent(false);
            }}
            className="w-full rounded-full px-6 py-2.5 text-sm font-semibold text-plum/70 transition-colors hover:text-plum sm:w-auto"
          >
            {t.clearStart}
          </button>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-lavender bg-white/60 p-10 text-center">
        <p className={`text-balance font-tagline font-bold text-plum ${lang === "ta" ? "text-xl sm:text-3xl" : "text-4xl"}`}>{t.orderEmpty}</p>
        <Link href={site.servicesPage.href} className="mt-6 inline-block rounded-full bg-plum px-8 py-3.5 text-base font-semibold text-white transition-transform hover:-translate-y-0.5">
          {t.orderEmptyCta}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={confirm} className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <section aria-label={t.orderTitle} className="lg:col-span-3">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">
          {items.length} {t.picks}
        </p>
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const key = lineKey(item);
            return (
              <li key={key} className="flex items-center gap-4 rounded-2xl border border-lavender/40 bg-white p-3">
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-lavender/30 bg-mist/40">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mediaImage(item.image, base)} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-tagline text-xl font-bold leading-snug text-ink">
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
                  className="shrink-0 rounded-full border border-plum/30 px-4 py-1.5 text-sm font-semibold text-plum transition-colors hover:border-plum"
                >
                  {t.remove}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label={t.orderIntro} className="flex flex-col gap-4 rounded-3xl border border-lavender/50 bg-white p-5 lg:col-span-2 sm:p-6">
        <div>
          <label htmlFor="order-name" className={labelCls}>{t.nameLabel} *</label>
          <input id="order-name" name="name" autoComplete="name" required value={values.name} onChange={onChange} suppressHydrationWarning placeholder={t.namePlaceholder} className={inputCls} />
        </div>
        <div>
          <label htmlFor="order-phone" className={labelCls}>{t.phoneLabel} *</label>
          <input id="order-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required value={values.phone} onChange={onChange} suppressHydrationWarning placeholder={t.phonePlaceholder} className={inputCls} />
        </div>
        <div>
          <label htmlFor="order-date" className={labelCls}>{t.eventDateLabel} *</label>
          <input id="order-date" name="date" type="date" required value={values.date} onChange={onChange} suppressHydrationWarning className={inputCls} />
        </div>
        <div>
          <label htmlFor="order-location" className={labelCls}>{t.eventLocationLabel} *</label>
          <input id="order-location" name="location" required value={values.location} onChange={onChange} suppressHydrationWarning placeholder={t.eventLocationPlaceholder} className={inputCls} />
        </div>
        {error ? (
          <p role="alert" className="rounded-xl border border-orchid/50 bg-lavender-soft/60 px-4 py-3 text-sm font-medium text-plum-deep">
            {error}
          </p>
        ) : null}
        <button type="submit" className="rounded-full bg-plum px-8 py-4 text-center text-base font-bold text-white shadow-[0_12px_32px_-10px_rgba(74,21,95,0.5)] transition-all hover:-translate-y-0.5">
          {t.confirm}
        </button>
        <button type="button" onClick={clear} className="rounded-full border border-lavender px-6 py-2.5 text-sm font-semibold text-plum transition-colors hover:border-orchid hover:bg-lavender/10">
          {t.clear}
        </button>
      </section>
    </form>
  );
}
