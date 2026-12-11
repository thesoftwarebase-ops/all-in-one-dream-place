"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { showBusy, hideBusy } from "@/lib/busy";
import { site } from "@/data/site";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { uploadImage, adminToken, authHeaders } from "./upload";
import { TaField } from "./Bilingual";

export default function HeroManager() {
  const base = useMediaBase();
  const m = site.dashboard.heroMgr;
  const [slides, setSlides] = useState([]);
  const [note, setNote] = useState("");
  const [noteTa, setNoteTa] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyIdx, setBusyIdx] = useState(-1);
  const fileRefs = useRef({});

  useEffect(() => {
    let live = true;
    fetch("/api/admin/hero", { headers: authHeaders() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not load slides.");
        if (live) {
          setSlides(data.slides || []);
          setNote(typeof data.note === "string" ? data.note : "");
          setNoteTa(typeof data.noteTa === "string" ? data.noteTa : "");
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

  function setAlt(i, alt) {
    setSlides((ss) => ss.map((s, k) => (k === i ? { ...s, alt } : s)));
  }

  function setAltTa(i, altTa) {
    setSlides((ss) => ss.map((s, k) => (k === i ? { ...s, altTa } : s)));
  }

  async function replace(i, file) {
    if (!file) return;
    setBusyIdx(i);
    showBusy(m.uploading);
    try {
      const path = await uploadImage(file, "all-in-one-dream-place/hero", adminToken());
      setSlides((ss) => ss.map((s, k) => (k === i ? { ...s, src: path } : s)));
      toast.success(m.uploaded);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setBusyIdx(-1);
    }
  }

  async function save() {
    setSaving(true);
    showBusy(m.save);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ slides, note, noteTa })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed.");
      setSlides(data.slides || slides);
      if (typeof data.note === "string") setNote(data.note);
      if (typeof data.noteTa === "string") setNoteTa(data.noteTa);
      toast.success(m.saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setSaving(false);
    }
  }

  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;

  return (
    <div className="mt-6">
      <p className="max-w-2xl text-sm leading-relaxed text-ink/70">{site.dashboard.heroHint}</p>
      <p className="mt-1 text-[13px] text-ink/60">{m.webpNote}</p>

      <div className="mt-4 max-w-2xl rounded-2xl border border-lavender/40 bg-white p-4">
        <p className="mb-1.5 text-sm font-bold text-ink">{m.noteLabel}</p>
        <p className="mb-2 text-[13px] text-ink/60">{m.noteHint}</p>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={120}
          suppressHydrationWarning
          spellCheck="false"
          aria-label={m.noteLabel}
          placeholder={m.notePlaceholder}
          className="w-full rounded-xl border border-plum/30 bg-white px-4 py-2.5 text-[15px] text-ink focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/40"
        />
        <TaField
          label={m.noteLabel}
          value={noteTa}
          onChange={(e) => setNoteTa(e.target.value)}
          maxLength={120}
          placeholder={site.dashboard.bilingual.placeholder}
        />
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {slides.map((s, i) => (
          <li
            key={`${s.src}-${i}`}
            className="group overflow-hidden rounded-2xl border border-lavender/50 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-lavender hover:shadow-[0_20px_44px_-18px_rgba(51,11,69,0.45)]"
          >
            <span className="relative block aspect-[16/10] overflow-hidden bg-mist/50">
              {s.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaImage(s.src, base)} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
              ) : null}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-plum-deep/50 to-transparent" />
              <span aria-hidden="true" className="absolute left-3 top-3 rounded-full bg-plum-deep/50 px-2.5 py-1 font-tagline text-lg font-bold leading-none text-white backdrop-blur-sm">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-3">
                <input
                  value={s.alt || ""}
                  onChange={(e) => setAlt(i, e.target.value)}
                  suppressHydrationWarning
                  aria-label={m.alt}
                  placeholder={m.alt}
                  className="w-full rounded-xl border border-white/40 bg-plum-deep/45 px-3 py-2 text-sm font-medium text-white backdrop-blur-sm placeholder:text-white/60 focus:border-orchid focus:outline-none"
                />
                <input
                  value={s.altTa || ""}
                  onChange={(e) => setAltTa(i, e.target.value)}
                  suppressHydrationWarning
                  aria-label={`${m.alt} — ${site.dashboard.bilingual.label}`}
                  placeholder={site.dashboard.bilingual.placeholder}
                  className="w-full rounded-xl border border-dashed border-white/50 bg-plum-deep/55 px-3 py-2 text-sm font-medium text-white backdrop-blur-sm placeholder:text-white/60 focus:border-orchid focus:outline-none"
                />
              </span>
            </span>
            <span className="flex items-center gap-2 p-3">
              <button
                type="button"
                disabled={busyIdx === i}
                onClick={() => fileRefs.current[i]?.click()}
                className="flex-1 rounded-full bg-plum-deep px-4 py-2.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busyIdx === i ? m.uploading : m.replace}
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
                  replace(i, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => setSlides((ss) => ss.filter((_, k) => k !== i))}
                aria-label={m.remove}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-plum/30 text-xl text-plum transition-all hover:scale-105 hover:border-plum hover:bg-plum hover:text-white"
              >
                <span aria-hidden="true">×</span>
              </button>
            </span>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => setSlides((ss) => [...ss, { src: "/random.jpg", alt: "", altTa: "" }])}
            className="flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-lavender/60 text-plum transition-all hover:-translate-y-1 hover:border-lavender hover:bg-lavender/5"
          >
            <span aria-hidden="true" className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-plum font-tagline text-3xl font-bold leading-none text-white">
              +
            </span>
            <span className="text-base font-bold">{m.add}</span>
          </button>
        </li>
      </ul>
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="mt-4 rounded-full bg-plum px-8 py-3 text-base font-bold text-white shadow-[0_10px_30px_-10px_rgba(74,21,95,0.9)] transition-all hover:-translate-y-0.5 disabled:opacity-60"
      >
        {m.save}
      </button>
    </div>
  );
}
