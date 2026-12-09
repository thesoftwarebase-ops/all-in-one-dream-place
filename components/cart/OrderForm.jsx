"use client";

import { useState } from "react";
import Link from "next/link";
import { site, getWaNumber } from "@/data/site";
import { buildOrderMessage } from "@/lib/whatsapp";
import { lineKey } from "@/lib/cart";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { useCart } from "./CartProvider";

const inputCls =
  "w-full rounded-xl border border-teal-mid/30 bg-ivory/60 px-4 py-3 text-base text-ink shadow-[inset_0_2px_6px_rgba(11,59,60,0.06)] placeholder:text-ink/40 transition-all focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/40";
const labelCls = "mb-1.5 block text-sm font-bold text-ink";

export default function OrderForm() {
  const t = site.cart;
  const base = useMediaBase();
  const { items, remove, clear, ready } = useCart();
  const [values, setValues] = useState({ name: "", phone: "", date: "", location: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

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
    const msg = buildOrderMessage(items, { name, phone, date: values.date, location });
    window.open(`https://wa.me/${getWaNumber()}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    setError("");
    setSent(true);
    clear();
  }

  if (!ready) return <p className="mt-10 text-center text-ink/60">{site.dashboard.loading}</p>;

  if (sent) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-gold/50 bg-white p-8 text-center shadow-[0_24px_60px_-28px_rgba(11,59,60,0.4)]">
        <p className="font-tagline text-4xl font-bold text-plum">{t.orderTitle}</p>
        <p role="status" className="mt-3 text-base leading-relaxed text-ink/80">{t.success}</p>
        <Link href={site.servicesPage.href} className="mt-6 inline-block rounded-full bg-gold px-8 py-3.5 text-base font-bold text-ink transition-transform hover:-translate-y-0.5">
          {t.orderEmptyCta}
        </Link>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-gold bg-white/60 p-10 text-center">
        <p className="font-tagline text-4xl font-bold text-plum">{t.orderEmpty}</p>
        <Link href={site.servicesPage.href} className="mt-6 inline-block rounded-full bg-teal-deep px-8 py-3.5 text-base font-semibold text-ivory transition-transform hover:-translate-y-0.5">
          {t.orderEmptyCta}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={confirm} className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <section aria-label={t.orderTitle} className="lg:col-span-3">
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const key = lineKey(item);
            return (
              <li key={key} className="flex items-center gap-4 rounded-2xl border border-gold/40 bg-white p-3">
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gold/30 bg-sand/40">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mediaImage(item.image, base)} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-teal-bright">
                    {item.kind === "subtopic" ? t.itemSubtopic : t.itemService}
                  </span>
                  <span className="block truncate font-tagline text-xl font-bold text-ink">
                    {item.kind === "subtopic" ? `${item.serviceTitle} — ${item.subtopicTitle}` : item.serviceTitle}
                  </span>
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

      <section aria-label={t.orderIntro} className="flex flex-col gap-4 rounded-3xl border border-gold/50 bg-white p-5 lg:col-span-2 sm:p-6">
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
          <p role="alert" className="rounded-xl border border-plum/40 bg-ivory px-4 py-3 text-sm text-plum">
            {error}
          </p>
        ) : null}
        <button type="submit" className="rounded-full bg-gold px-8 py-4 text-center text-base font-bold text-ink shadow-[0_12px_32px_-10px_rgba(212,167,60,0.9)] transition-all hover:-translate-y-0.5">
          {t.confirm}
        </button>
        <button type="button" onClick={clear} className="rounded-full border border-plum/30 px-6 py-2.5 text-sm font-semibold text-plum transition-colors hover:border-plum">
          {t.clear}
        </button>
      </section>
    </form>
  );
}
