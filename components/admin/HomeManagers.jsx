"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { showBusy, hideBusy } from "@/lib/busy";
import { site } from "@/data/site";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { uploadImage, adminToken, authHeaders } from "./upload";
import { TaField, taInputCls } from "./Bilingual";
import { InstagramIcon } from "../ui/SocialIcons";

const inputCls =
  "w-full rounded-xl border border-plum/30 bg-white px-4 py-2.5 text-[15px] text-ink focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/40";
const miniBtn =
  "rounded-full border border-lavender/60 px-4 py-2 text-sm font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-lavender disabled:opacity-60";
const dangerBtn =
  "rounded-full border border-plum/30 px-4 py-2 text-sm font-semibold text-plum transition-colors hover:border-plum";
const saveBtn =
  "rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60";

function useContent(key) {
  const [value, setValue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let live = true;
    fetch(`/api/admin/content?key=${encodeURIComponent(key)}`, { headers: authHeaders() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not load.");
        if (live) setValue(data.value);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [key]);
  async function save(next) {
    setSaving(true);
    showBusy(site.dashboard.homeMgr.save);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ key, value: next ?? value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed.");
      setValue(data.value);
      toast.success(site.dashboard.homeMgr.saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setSaving(false);
    }
  }
  return { value, setValue, loading, saving, save };
}

function Field({ label, children }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-bold text-ink">{label}</p>
      {children}
    </div>
  );
}

function RemoveX({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-plum/30 text-lg text-plum transition-colors hover:border-plum"
    >
      <span aria-hidden="true">×</span>
    </button>
  );
}

export function BrandManager() {
  const m = site.dashboard.homeMgr;
  const { value, setValue, loading, saving, save } = useContent("brand");
  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;
  if (!value) return null;
  return (
    <div className="mt-6 flex max-w-2xl flex-col gap-4 rounded-2xl border border-lavender/50 bg-white p-5 sm:p-6">
      <Field label={m.brandHeading}>
        <input value={value.heading || ""} onChange={(e) => setValue({ ...value, heading: e.target.value })} suppressHydrationWarning className={inputCls} />
        <TaField
          label={m.brandHeading}
          value={value.headingTa || ""}
          onChange={(e) => setValue({ ...value, headingTa: e.target.value })}
          placeholder={site.dashboard.bilingual.placeholder}
        />
      </Field>
      <Field label={m.brandText}>
        <textarea value={value.text || ""} onChange={(e) => setValue({ ...value, text: e.target.value })} rows={4} suppressHydrationWarning className={`${inputCls} resize-y max-h-44 overflow-y-auto`} />
        <TaField
          label={m.brandText}
          textarea
          rows={4}
          value={value.textTa || ""}
          onChange={(e) => setValue({ ...value, textTa: e.target.value })}
          placeholder={site.dashboard.bilingual.placeholder}
        />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label={m.ctaLabel}>
          <input value={value.cta?.label || ""} onChange={(e) => setValue({ ...value, cta: { ...value.cta, label: e.target.value } })} suppressHydrationWarning className={inputCls} />
          <TaField
            label={m.ctaLabel}
            value={value.cta?.labelTa || ""}
            onChange={(e) => setValue({ ...value, cta: { ...value.cta, labelTa: e.target.value } })}
            placeholder={site.dashboard.bilingual.placeholder}
          />
        </Field>
        <Field label={m.ctaHref}>
          <input value={value.cta?.href || ""} onChange={(e) => setValue({ ...value, cta: { ...value.cta, href: e.target.value } })} suppressHydrationWarning className={inputCls} />
        </Field>
      </div>
      <span>
        <button type="button" onClick={() => save()} disabled={saving} className="rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60">
          {m.save}
        </button>
      </span>
    </div>
  );
}

export function OwnerManager() {
  const m = site.dashboard.homeMgr;
  const base = useMediaBase();
  const { value, setValue, loading, saving, save } = useContent("homeOwner");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  async function replace(file) {
    if (!file) return;
    setBusy(true);
    showBusy(m.uploading);
    try {
      const path = await uploadImage(file, "all-in-one-dream-place/owner", adminToken());
      setValue((v) => ({ ...(v || {}), image: path }));
      toast.success(m.uploaded);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setBusy(false);
    }
  }

  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;
  if (!value) return null;
  return (
    <div className="mt-6 flex max-w-2xl flex-col gap-4 rounded-2xl border border-lavender/50 bg-white p-5 sm:p-6">
      <div>
        <p className="mb-1.5 text-sm font-bold text-ink">{m.ownerImageLabel}</p>
        <p className="mb-2 text-[13px] text-ink/60">{m.ownerImageNote}</p>
        <div className="flex items-center gap-4">
          <span className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-lavender/40 bg-mist/40">
            {value.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaImage(value.image, base)} alt="" aria-hidden="true" className="h-full w-full object-cover" />
            ) : null}
          </span>
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={miniBtn}>
            {busy ? m.uploading : m.replaceImage}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            tabIndex={-1}
            aria-hidden="true"
            suppressHydrationWarning
            className="hidden"
            onChange={(e) => {
              replace(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
      </div>
      <Field label={m.ownerHeadingLabel}>
        <input value={value.heading || ""} onChange={(e) => setValue({ ...value, heading: e.target.value })} suppressHydrationWarning className={inputCls} />
        <TaField
          label={m.ownerHeadingLabel}
          value={value.headingTa || ""}
          onChange={(e) => setValue({ ...value, headingTa: e.target.value })}
          placeholder={site.dashboard.bilingual.placeholder}
        />
      </Field>
      <Field label={m.ownerTextLabel}>
        <textarea value={value.text || ""} onChange={(e) => setValue({ ...value, text: e.target.value })} rows={5} suppressHydrationWarning className={`${inputCls} resize-y max-h-64 overflow-y-auto`} />
        <TaField
          label={m.ownerTextLabel}
          textarea
          rows={5}
          value={value.textTa || ""}
          onChange={(e) => setValue({ ...value, textTa: e.target.value })}
          placeholder={site.dashboard.bilingual.placeholder}
        />
      </Field>
      <button type="button" onClick={() => save()} disabled={saving} className={saveBtn}>
        {m.save}
      </button>
    </div>
  );
}

export function StepsManager() {
  const m = site.dashboard.homeMgr;
  const { value, setValue, loading, saving, save } = useContent("steps");
  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;
  if (!value) return null;
  const set = (i, patch) => setValue(value.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  return (
    <div className="mt-6 flex flex-col gap-5">
      {(value || []).map((s, i) => (
        <div key={s.n + i} className="relative overflow-hidden rounded-3xl border border-lavender/50 bg-white shadow-[0_18px_44px_-24px_rgba(51,11,69,0.4)]">
          <button
            type="button"
            onClick={() => setValue(value.filter((_, k) => k !== i))}
            aria-label={m.remove}
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-plum/30 text-lg text-plum transition-all hover:scale-105 hover:border-plum hover:bg-plum hover:text-white"
          >
            <span aria-hidden="true">×</span>
          </button>
          <div className="flex items-center gap-4 border-b border-lavender/30 bg-mist/60 px-5 py-4 sm:px-6">
            <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-plum-deep font-tagline text-xl font-bold text-lavender-soft ring-2 ring-orchid">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="min-w-0 flex-1 truncate pr-10 font-tagline text-2xl font-bold text-ink">
              {s.title || m.stepTitle}
            </p>
          </div>

          <div className="flex flex-col gap-4 p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={m.stepTitle}>
                <input value={s.title || ""} onChange={(e) => set(i, { title: e.target.value })} suppressHydrationWarning className={inputCls} />
                <TaField
                  label={m.stepTitle}
                  value={s.titleTa || ""}
                  onChange={(e) => set(i, { titleTa: e.target.value })}
                  placeholder={site.dashboard.bilingual.placeholder}
                />
              </Field>
              <Field label={m.stepArt}>
                <input value={s.art || ""} onChange={(e) => set(i, { art: e.target.value })} suppressHydrationWarning className={inputCls} />
              </Field>
            </div>
            <Field label={m.stepText}>
              <textarea value={s.text || ""} onChange={(e) => set(i, { text: e.target.value })} rows={2} suppressHydrationWarning className={`${inputCls} resize-y max-h-44 overflow-y-auto`} />
              <TaField
                label={m.stepText}
                textarea
                rows={2}
                value={s.textTa || ""}
                onChange={(e) => set(i, { textTa: e.target.value })}
                placeholder={site.dashboard.bilingual.placeholder}
              />
            </Field>
          <div>
            <Field label={m.stepPoints}>
              <span className="flex flex-col gap-2">
                {(s.points || []).map((pt, j) => (
                  <span key={j} className="flex items-start gap-2 rounded-xl bg-mist/60 p-1.5 pl-3">
                    <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rotate-45 bg-orchid" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <input
                        value={pt}
                        onChange={(e) =>
                          set(i, { points: (s.points || []).map((x, k) => (k === j ? e.target.value : x)) })
                        }
                        suppressHydrationWarning
                        className="w-full rounded-lg bg-transparent px-2 py-1.5 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-orchid/40"
                      />
                      <input
                        value={(s.pointsTa || [])[j] || ""}
                        onChange={(e) =>
                          set(i, {
                            pointsTa: (s.points || []).map((_, k) =>
                              k === j ? e.target.value : (s.pointsTa || [])[k] || ""
                            )
                          })
                        }
                        suppressHydrationWarning
                        aria-label={`${m.stepPoints} — ${site.dashboard.bilingual.label}`}
                        placeholder={site.dashboard.bilingual.placeholder}
                        className={taInputCls}
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        set(i, {
                          points: (s.points || []).filter((_, k) => k !== j),
                          pointsTa: (s.pointsTa || []).filter((_, k) => k !== j)
                        })
                      }
                      aria-label={m.remove}
                      className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-plum/60 transition-colors hover:bg-plum hover:text-white"
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  </span>
                ))}
                <span>
                  <button
                    type="button"
                    onClick={() =>
                      set(i, {
                        points: [...(s.points || []), ""],
                        pointsTa: [...(s.pointsTa || []), ""]
                      })
                    }
                    className="mt-1 inline-flex items-center gap-2 rounded-full border border-dashed border-lavender/70 px-4 py-2 text-sm font-bold text-plum transition-all hover:-translate-y-0.5 hover:border-lavender hover:bg-lavender/10"
                  >
                    <span aria-hidden="true" className="text-lg font-bold leading-none text-orchid">+</span>
                    {m.addLine}
                  </button>
                </span>
              </span>
            </Field>
          </div>
          <div>
            <Field label={m.richLabel}>
              <span className="flex flex-col gap-2">
                {(s.rich || []).map((seg, j) => {
                  const styleKey = seg.b ? "bold" : seg.c || "plain";
                  return (
                    <span key={j} className="flex items-start gap-2 rounded-xl bg-mist/60 p-1.5 pl-3">
                      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span className="flex items-center gap-2">
                          <input
                            value={seg.t || ""}
                            onChange={(e) => {
                              const rich = (s.rich || []).map((x, k) => (k === j ? { ...x, t: e.target.value } : x));
                              set(i, { rich });
                            }}
                            suppressHydrationWarning
                            className="w-full rounded-lg bg-transparent px-2 py-1.5 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-orchid/40"
                          />
                          <select
                            value={styleKey}
                            suppressHydrationWarning
                            onChange={(e) => {
                              const v = e.target.value;
                              const styled = v === "plain" ? {} : v === "bold" ? { b: true } : { c: v };
                              const rich = (s.rich || []).map((x, k) =>
                                k === j ? { t: x.t || "", ...styled } : x
                              );
                              set(i, { rich });
                            }}
                            aria-label={m.richStyle}
                            className="w-24 shrink-0 rounded-lg border border-plum/30 bg-white px-2 py-2 text-sm font-bold text-ink focus:border-orchid focus:outline-none"
                          >
                            {Object.entries(m.richStyles).map(([v, label]) => (
                              <option key={v} value={v}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </span>
                        <input
                          value={(s.richTa || [])[j]?.t || ""}
                          onChange={(e) => {
                            const richTa = (s.rich || []).map((_, k) => ({
                              t: k === j ? e.target.value : (s.richTa || [])[k]?.t || ""
                            }));
                            set(i, { richTa });
                          }}
                          suppressHydrationWarning
                          aria-label={`${m.richLabel} — ${site.dashboard.bilingual.label}`}
                          placeholder={site.dashboard.bilingual.placeholder}
                          className={taInputCls}
                        />
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          set(i, {
                            rich: (s.rich || []).filter((_, k) => k !== j),
                            richTa: (s.richTa || []).filter((_, k) => k !== j)
                          })
                        }
                        aria-label={m.remove}
                        className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-plum/60 transition-colors hover:bg-plum hover:text-white"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </span>
                  );
                })}
                <span>
                  <button
                    type="button"
                    onClick={() =>
                      set(i, {
                        rich: [...(s.rich || []), { t: "" }],
                        richTa: [...(s.richTa || []), { t: "" }]
                      })
                    }
                    className="mt-1 inline-flex items-center gap-2 rounded-full border border-dashed border-lavender/70 px-4 py-2 text-sm font-bold text-plum transition-all hover:-translate-y-0.5 hover:border-lavender hover:bg-lavender/10"
                  >
                    <span aria-hidden="true" className="text-lg font-bold leading-none text-orchid">+</span>
                    {m.addSegment}
                  </button>
                </span>
              </span>
            </Field>
          </div>
        </div>
      </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setValue([
            ...(value || []),
            { n: "", title: "", titleTa: "", text: "", textTa: "", art: "", rich: null, richTa: [], points: [], pointsTa: [] }
          ])
        }
        className="flex items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-lavender/60 bg-lavender/5 px-6 py-8 transition-all hover:-translate-y-0.5 hover:border-lavender hover:bg-lavender/10"
      >
        <span aria-hidden="true" className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-plum font-tagline text-3xl font-bold leading-none text-white shadow-[0_10px_24px_-8px_rgba(74,21,95,0.9)]">
          +
        </span>
        <span className="font-tagline text-3xl font-bold text-plum">{m.addStep}</span>
      </button>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => save()} disabled={saving} className="rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60">
          {m.save}
        </button>
      </div>
    </div>
  );
}

export function WorkNote({ onGoServices }) {
  const base = useMediaBase();
  const m = site.dashboard.homeMgr;
  const [shots, setShots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    fetch("/api/admin/services", { headers: authHeaders() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not load.");
        if (live) {
          const out = [];
          for (const s of data.services || []) {
            for (const g of s.gallery || []) {
              if (g.featured === true) out.push({ src: g.src, caption: g.caption, service: s.title, slug: s.slug });
            }
          }
          setShots(out);
        }
      })
      .catch((err) => toast.error(err.message))
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);

  async function unstar(idx) {
    const target = shots[idx];
    if (!target) return;
    try {
      const res = await fetch("/api/admin/services", { headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not load.");
      const services = (data.services || []).map((s) =>
        s.slug === target.slug
          ? {
              ...s,
              gallery: (s.gallery || []).map((g) =>
                g.src === target.src ? { ...g, featured: false } : g
              )
            }
          : s
      );
      const put = await fetch("/api/admin/services", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ services })
      });
      const saved = await put.json().catch(() => ({}));
      if (!put.ok || !saved.ok) throw new Error(saved.error || "Save failed.");
      setShots((ss) => ss.filter((_, k) => k !== idx));
      toast.success(m.saved);
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="mt-6 max-w-3xl rounded-2xl border border-lavender/50 bg-white p-5 sm:p-6">
      <p className="text-[15px] leading-relaxed text-ink/80">{m.workNote}</p>
      {loading ? (
        <p className="mt-4 text-ink/60">{site.dashboard.loading}</p>
      ) : shots.length === 0 ? (
        <p className="mt-4 rounded-xl bg-paper px-4 py-3 text-center text-[15px] font-medium text-ink/70">
          {m.workEmpty}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shots.map((w, i) => (
            <li key={`${w.slug}-${i}`} className="group relative overflow-hidden rounded-xl border border-lavender/40 bg-mist/40">
              {w.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaImage(w.src, base)} alt="" aria-hidden="true" loading="lazy" className="aspect-square h-auto w-full object-cover" />
              ) : null}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum-deep/70 to-transparent p-2 pt-6">
                <span className="block truncate text-[13px] font-bold text-white">{w.caption || w.service}</span>
                <span className="block truncate text-xs text-lavender-soft">{w.service}</span>
              </span>
              <button
                type="button"
                onClick={() => unstar(i)}
                aria-label={m.remove}
                className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-plum text-base font-bold leading-none text-white shadow transition-transform hover:scale-110"
              >
                <span aria-hidden="true">★</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={onGoServices} className="mt-5 rounded-full bg-plum-deep px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5">
        {m.workCta}
      </button>
    </div>
  );
}

async function readImageSize(file) {
  try {
    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(file);
      const size = { w: bitmap.width || 1080, h: bitmap.height || 1200 };
      bitmap.close?.();
      return size;
    }
  } catch {
    // fall through to a safe default
  }
  return { w: 1080, h: 1200 };
}

export function TestimonialsManager() {
  const m = site.dashboard.homeMgr;
  const base = useMediaBase();
  const { value, setValue, loading, saving, save } = useContent("testimonials");
  const [busyIdx, setBusyIdx] = useState(-1);
  const fileRefs = useRef([]);
  const items = value || [];
  const fallbackHandle = site.instagramHandle.replace(/^@/, "");

  async function replace(file, i) {
    if (!file) return;
    setBusyIdx(i);
    showBusy(m.uploading);
    try {
      const [path, size] = await Promise.all([
        uploadImage(file, "all-in-one-dream-place/testimonials", adminToken()),
        readImageSize(file)
      ]);
      setValue((v) => (v || []).map((x, k) => (k === i ? { ...x, image: path, w: size.w, h: size.h } : x)));
      toast.success(m.uploaded);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setBusyIdx(-1);
    }
  }

  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;
  if (!value) return null;
  return (
    <div className="mt-6 flex flex-col gap-4">
      <p className="max-w-2xl text-sm leading-relaxed text-ink/70">{m.photoNote}</p>
      {items.map((t, i) => (
        <div key={i} className="rounded-2xl border border-lavender/50 bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex flex-col items-start gap-2">
              <p className="text-sm font-bold text-ink">{m.photoLabel}</p>
              <span className="relative block h-44 w-32 shrink-0 overflow-hidden rounded-xl border border-lavender/40 bg-mist/40">
                {t.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaImage(t.image, base)} alt="" aria-hidden="true" className="h-full w-full object-cover object-top" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center px-2 text-center text-[12px] font-semibold text-ink/50">
                    {m.noPhoto}
                  </span>
                )}
              </span>
              <button
                type="button"
                disabled={busyIdx !== -1}
                onClick={() => fileRefs.current[i]?.click()}
                className={miniBtn}
              >
                {busyIdx === i ? m.uploading : t.image ? m.replaceImage : m.uploadPhoto}
              </button>
              <input
                ref={(el) => {
                  fileRefs.current[i] = el;
                }}
                type="file"
                accept="image/*"
                tabIndex={-1}
                aria-hidden="true"
                suppressHydrationWarning
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  replace(file, i);
                }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <Field label={m.instaLabel}>
                <input
                  value={t.insta || ""}
                  onChange={(e) => setValue(items.map((x, k) => (k === i ? { ...x, insta: e.target.value } : x)))}
                  suppressHydrationWarning
                  className={inputCls}
                  placeholder={m.instaPlaceholder}
                />
              </Field>
              <p className="mt-1 text-[12px] text-ink/60">{m.instaHint}</p>
              <span className="mt-2 inline-flex max-w-full items-center gap-2 rounded-full border border-lavender/50 bg-mist/50 px-3 py-1.5 text-[12px] font-semibold text-plum">
                <InstagramIcon className="h-3.5 w-3.5 shrink-0 text-orchid" />
                <span className="truncate">@{String(t.insta || "").replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/+$/, "") || fallbackHandle}</span>
              </span>
              <button type="button" onClick={() => setValue(items.filter((_, k) => k !== i))} className={`${dangerBtn} mt-4`}>
                {m.remove}
              </button>
            </div>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setValue([...items, { image: "", insta: "", w: 1080, h: 1200 }])} className={miniBtn}>
          {m.addQuote}
        </button>
        <button type="button" onClick={() => save()} disabled={saving || busyIdx !== -1} className={saveBtn}>
          {m.save}
        </button>
      </div>
    </div>
  );
}

export function FaqManager() {
  const m = site.dashboard.homeMgr;
  const { value, setValue, loading, saving, save } = useContent("faq");
  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;
  if (!value) return null;
  return (
    <div className="mt-6 flex flex-col gap-4">
      {(value || []).map((f, i) => (
        <div key={i} className="rounded-2xl border border-lavender/50 bg-white p-5">
          <Field label={m.qLabel}>
            <input value={f.q || ""} onChange={(e) => setValue(value.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)))} suppressHydrationWarning className={inputCls} />
            <TaField
              label={m.qLabel}
              value={f.qTa || ""}
              onChange={(e) => setValue(value.map((x, k) => (k === i ? { ...x, qTa: e.target.value } : x)))}
              placeholder={site.dashboard.bilingual.placeholder}
            />
          </Field>
          <div className="mt-3">
            <Field label={m.aLabel}>
              <textarea value={f.a || ""} onChange={(e) => setValue(value.map((x, k) => (k === i ? { ...x, a: e.target.value } : x)))} rows={3} suppressHydrationWarning className={`${inputCls} resize-y max-h-44 overflow-y-auto`} />
              <TaField
                label={m.aLabel}
                textarea
                rows={3}
                value={f.aTa || ""}
                onChange={(e) => setValue(value.map((x, k) => (k === i ? { ...x, aTa: e.target.value } : x)))}
                placeholder={site.dashboard.bilingual.placeholder}
              />
            </Field>
          </div>
          <button type="button" onClick={() => setValue(value.filter((_, k) => k !== i))} className={`${dangerBtn} mt-3`}>
            {m.remove}
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setValue([...(value || []), { q: "", a: "", qTa: "", aTa: "" }])} className={miniBtn}>
          {m.addQa}
        </button>
        <button type="button" onClick={() => save()} disabled={saving} className="rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60">
          {m.save}
        </button>
      </div>
    </div>
  );
}

// Dashboard -> Clients. Currently one switch: whether the Clients
// section is public. The nav link and the /clients page both follow
// (the page is also server-checked, so a direct URL stays dead too).
export function ClientsManager() {
  const m = site.dashboard.clientsMgr;
  const { value, setValue, loading, saving, save } = useContent("clients");
  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;
  if (!value) return null;
  return (
    <div className="mt-6 flex max-w-2xl flex-col gap-4 rounded-2xl border border-lavender/50 bg-white p-5 sm:p-6">
      <div>
        <p className="font-tagline text-3xl font-bold text-plum">{m.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink/70">{m.intro}</p>
      </div>
      <label className="flex items-center justify-between gap-4 rounded-xl border border-plum/30 bg-white px-4 py-3">
        <span>
          <span className="block text-sm font-bold text-ink">{m.visibleLabel}</span>
          <span className="block text-[13px] text-ink/60">{m.note}</span>
        </span>
        <input
          type="checkbox"
          checked={Boolean(value.visible)}
          onChange={(e) => setValue({ ...value, visible: e.target.checked })}
          suppressHydrationWarning
          className="h-5 w-5 shrink-0 accent-[#9C5BB5]"
        />
      </label>
      <div>
        <button type="button" onClick={() => save()} disabled={saving} className={saveBtn}>
          {m.save}
        </button>
      </div>
    </div>
  );
}
