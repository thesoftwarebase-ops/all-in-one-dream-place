"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { showBusy, hideBusy } from "@/lib/busy";
import { site } from "@/data/site";
import { mediaImage } from "@/lib/media";
import { useMediaBase } from "@/components/MediaBaseProvider";
import { uploadImage, adminToken, authHeaders } from "./upload";
import { TaField, TaLabel, taInputCls } from "./Bilingual";

const inputCls =
  "w-full rounded-xl border border-plum/30 bg-white px-4 py-2.5 text-[15px] text-ink focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/40";
const miniBtn =
  "rounded-full border border-lavender/60 px-4 py-2 text-sm font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-lavender disabled:opacity-60";
const dangerBtn =
  "rounded-full border border-plum/30 px-4 py-2 text-sm font-semibold text-plum transition-colors hover:border-plum";
const solidDanger =
  "rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60";

function Row({ label, children }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-bold text-ink">{label}</p>
      {children}
    </div>
  );
}

function XButton({ onClick, label }) {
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

// ImageKit stored path from a saved value ("folder/name.webp" stays as-is).
// Local /public paths return null (nothing to delete remotely).
function remoteId(src) {
  const s = String(src || "");
  if (!s || s.startsWith("/")) return null;
  return s.replace(/^\/+/, "");
}

export default function ServicesManager() {
  const base = useMediaBase();
  const t = site.dashboard.servicesMgr;
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [confirmIdx, setConfirmIdx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState("");
  const [wiping, setWiping] = useState(false);
  const fileRefs = useRef({});

  useEffect(() => {
    let live = true;
    fetch("/api/admin/services", { headers: authHeaders() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not load services.");
        if (live) {
          setServices(data.services || []);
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

  const patch = (i, key, value) =>
    setServices((ss) => ss.map((s, k) => (k === i ? { ...s, [key]: value } : s)));

  const patchList = (i, key, idx, value) =>
    setServices((ss) =>
      ss.map((s, k) => (k === i ? { ...s, [key]: (s[key] || []).map((x, j) => (j === idx ? value : x)) } : s))
    );

  const addToList = (i, key, value) =>
    setServices((ss) => ss.map((s, k) => (k === i ? { ...s, [key]: [...(s[key] || []), value] } : s)));

  const removeFromList = (i, key, idx) =>
    setServices((ss) => ss.map((s, k) => (k === i ? { ...s, [key]: (s[key] || []).filter((_, j) => j !== idx) } : s)));

  // Paired English + Tamil lists stay index-aligned: adding or removing
  // a line always touches both arrays.
  const patchPairedTa = (i, key, taKey, idx, value) =>
    setServices((ss) =>
      ss.map((s, k) => {
        if (k !== i) return s;
        const ta = (s[key] || []).map((_, j) => (s[taKey] || [])[j] || "");
        ta[idx] = value;
        return { ...s, [taKey]: ta };
      })
    );

  const addPaired = (i, key, taKey, value) =>
    setServices((ss) =>
      ss.map((s, k) =>
        k === i
          ? { ...s, [key]: [...(s[key] || []), value], [taKey]: [...(s[taKey] || []), ""] }
          : s
      )
    );

  const removePaired = (i, key, taKey, idx) =>
    setServices((ss) =>
      ss.map((s, k) =>
        k === i
          ? {
              ...s,
              [key]: (s[key] || []).filter((_, j) => j !== idx),
              [taKey]: (s[taKey] || []).filter((_, j) => j !== idx)
            }
          : s
      )
    );

  const patchShot = (i, j, value) =>
    setServices((ss) =>
      ss.map((s, k) =>
        k === i ? { ...s, gallery: (s.gallery || []).map((g, jj) => (jj === j ? { ...g, ...value } : g)) } : s
      )
    );

  const patchClient = (i, j, value) =>
    setServices((ss) =>
      ss.map((s, k) =>
        k === i ? { ...s, clients: (s.clients || []).map((g, jj) => (jj === j ? { ...g, ...value } : g)) } : s
      )
    );

  const patchSubtopic = (i, j, value) =>
    setServices((ss) =>
      ss.map((s, k) =>
        k === i
          ? { ...s, subtopics: (s.subtopics || []).map((st, jj) => (jj === j ? { ...st, ...value } : st)) }
          : s
      )
    );

  const addSubtopic = (i) =>
    setServices((ss) =>
      ss.map((s, k) =>
        k === i && (s.subtopics || []).length < 5
          ? {
              ...s,
              subtopics: [
                ...(s.subtopics || []),
                { title: "", titleTa: "", text: "", textTa: "", image: "" }
              ]
            }
          : s
      )
    );

  const removeSubtopic = (i, j) =>
    setServices((ss) =>
      ss.map((s, k) =>
        k === i ? { ...s, subtopics: (s.subtopics || []).filter((_, jj) => jj !== j) } : s
      )
    );

  const moveSubtopic = (i, j, dir) =>
    setServices((ss) =>
      ss.map((s, k) => {
        if (k !== i) return s;
        const list = [...(s.subtopics || [])];
        const target = j + dir;
        if (target < 0 || target >= list.length) return s;
        [list[j], list[target]] = [list[target], list[j]];
        return { ...s, subtopics: list };
      })
    );

  const removeSubtopicGallery = (i, j, k) =>
    setServices((ss) =>
      ss.map((s, si) =>
        si === i
          ? {
              ...s,
              subtopics: (s.subtopics || []).map((st, sj) =>
                sj === j ? { ...st, gallery: (st.gallery || []).filter((_, gi) => gi !== k) } : st
              )
            }
          : s
      )
    );

  async function uploadSubtopicGallery(i, j, k, file) {
    if (!file) return;
    const key = `${i}-subg-${j}-${k}`;
    setBusy(key);
    showBusy(t.uploading);
    try {
      const path = await uploadImage(file, "all-in-one-dream-place/services", adminToken());
      setServices((ss) =>
        ss.map((s, si) => {
          if (si !== i) return s;
          return {
            ...s,
            subtopics: (s.subtopics || []).map((st, sj) => {
              if (sj !== j) return st;
              const gallery = [...(st.gallery || [])];
              if (k < gallery.length) gallery[k] = path;
              else gallery.push(path);
              return { ...st, gallery: gallery.slice(0, 4), image: st.image || path };
            })
          };
        })
      );
      toast.success(t.uploaded);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setBusy("");
    }
  }

  const moveService = (i, dir) => {
    const target = i + dir;
    if (target < 0 || target >= services.length) return;
    setServices((ss) => {
      const next = [...ss];
      [next[i], next[target]] = [next[target], next[i]];
      return next;
    });
    setSelected(target);
  };

  async function uploadFor(i, slot, file, shotIdx = -1) {
    if (!file) return;
    const key = `${i}-${slot}-${shotIdx}`;
    setBusy(key);
    showBusy(t.uploading);
    try {
      const path = await uploadImage(file, "all-in-one-dream-place/services", adminToken());
      if (slot === "image") patch(i, "image", path);
      else if (slot === "clientshot") patchClient(i, shotIdx, { src: path });
      else if (slot === "subtopic") patchSubtopic(i, shotIdx, { image: path });
      else patchShot(i, shotIdx, { src: path });
      toast.success(t.uploaded);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setBusy("");
    }
  }

  function pick(i, slot, shotIdx = -1) {
    fileRefs.current[`${i}-${slot}-${shotIdx}`]?.click();
  }

  function addService() {
    const i = services.length;
    setServices((ss) => [
      ...ss,
      {
        slug: `new-service-${ss.length + 1}`,
        title: "New Service",
        titleTa: "",
        tileLabel: "",
        tileLabelTa: "",
        blurb: "",
        blurbTa: "",
        icon: "gift",
        image: "/random.jpg",
        details: [],
        detailsTa: [],
        whyUs: [],
        whyUsTa: [],
        gallery: [],
        clients: [],
        subtopics: []
      }
    ]);
    setSelected(i);
  }

  // Captions stay tiny: trim to 4 words on every save (both shot lists).
  function trimmed(list) {
    const trim4 = (cap) =>
      String(cap || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 4)
        .join(" ");
    return (list || []).map((s) => ({
      ...s,
      gallery: (s.gallery || []).map((g) => ({
        ...g,
        caption: trim4(g.caption),
        captionTa: trim4(g.captionTa)
      })),
      clients: (s.clients || []).map((g) => ({
        ...g,
        src: String(g.src || ""),
        caption: trim4(g.caption),
        captionTa: trim4(g.captionTa),
        text: String(g.text || "").trim().slice(0, 220),
        textTa: String(g.textTa || "").trim().slice(0, 220)
      }))
    }));
  }

  async function save(next = null) {
    setSaving(true);
    showBusy(t.save);
    try {
      const payload = trimmed(next || services);
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ services: payload })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed.");
      setServices(data.services || payload);
      toast.success(t.saved);
      return data;
    } catch (err) {
      toast.error(err.message);
      return null;
    } finally {
      hideBusy();
      setSaving(false);
    }
  }

  async function wipeService(i) {
    const s = services[i];
    if (!s) return;
    setWiping(true);
    showBusy(t.deleting);
    try {
      // 1. Delete every ImageKit asset of this service first.
      const assets = [
        s.image,
        ...(s.gallery || []).map((g) => g.src),
        ...(s.clients || []).map((c) => c.src),
        ...(s.subtopics || []).map((st) => st.image)
      ]
        .map(remoteId)
        .filter(Boolean);
      for (const publicId of assets) {
        try {
          await fetch("/api/admin/media", {
            method: "DELETE",
            headers: authHeaders(),
            body: JSON.stringify({ publicId })
          });
        } catch (err) {
          toast.error(err.message);
        }
      }
      // 2. Drop the service, then persist.
      const next = services.filter((_, k) => k !== i);
      const data = await (async () => {
        setSaving(true);
        try {
          const res = await fetch("/api/admin/services", {
            method: "PUT",
            headers: authHeaders(),
            body: JSON.stringify({ services: next })
          });
          const d = await res.json().catch(() => ({}));
          if (!res.ok || !d.ok) throw new Error(d.error || "Save failed.");
          return d;
        } finally {
          setSaving(false);
        }
      })();
      if (data) {
        setServices(data.services || next);
      }
      setConfirmIdx(null);
      setSelected(null);
      toast.success(t.serviceDeleted);
    } finally {
      hideBusy();
      setWiping(false);
    }
  }

  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;

  // ---------- Detail view ----------
  if (selected !== null && services[selected]) {
    const i = selected;
    const s = services[selected];
    const shots = s.gallery || [];
    const remoteShots = shots.filter((g) => remoteId(g.src)).length + (remoteId(s.image) ? 1 : 0);
    return (
      <div className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setSelected(null)} className="group inline-flex items-center gap-2 rounded-full border border-lavender/60 px-5 py-2.5 text-sm font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-lavender">
            <span aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5">←</span>
            {t.back}
          </button>
          <button type="button" onClick={() => moveService(i, -1)} disabled={i === 0} aria-label={t.moveUp} title={t.moveUp} className={miniBtn}>
            ↑
          </button>
          <button type="button" onClick={() => moveService(i, 1)} disabled={i === services.length - 1} aria-label={t.moveDown} title={t.moveDown} className={miniBtn}>
            ↓
          </button>
        </div>
        <p className="mt-4 rounded-2xl border border-lavender/40 bg-lavender/10 px-5 py-3 text-sm font-medium leading-relaxed text-ink/80">
          {t.galleryRule}
        </p>

        <div className="mt-4 overflow-hidden rounded-3xl border border-lavender/50 bg-white">
          <div className="relative aspect-[21/9] overflow-hidden border-b border-lavender/40 bg-mist/50">
            {s.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaImage(s.image, base)} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
            ) : null}
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-deep/55 via-transparent to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-5">
              <input
                value={s.title || ""}
                onChange={(e) => patch(i, "title", e.target.value)}
                suppressHydrationWarning
                aria-label={t.titleLabel}
                className="w-full bg-transparent font-tagline text-4xl font-bold leading-tight text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-orchid/60 rounded-lg"
                placeholder={t.titleLabel}
              />
            </span>
          </div>

          <div className="flex flex-col gap-4 p-5 sm:p-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Row label={t.slugLabel}>
                <input value={s.slug || ""} onChange={(e) => patch(i, "slug", e.target.value)} suppressHydrationWarning className={inputCls} />
              </Row>
              <Row label={t.iconLabel}>
                <select value={s.icon || "gift"} onChange={(e) => patch(i, "icon", e.target.value)} suppressHydrationWarning className={inputCls}>
                  {site.serviceIcons.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </Row>
            </div>
            <Row label={t.blurbLabel}>
              <input value={s.blurb || ""} onChange={(e) => patch(i, "blurb", e.target.value)} suppressHydrationWarning className={inputCls} />
              <TaField
                label={t.blurbLabel}
                value={s.blurbTa || ""}
                onChange={(e) => patch(i, "blurbTa", e.target.value)}
                placeholder={site.dashboard.bilingual.placeholder}
              />
            </Row>
            <Row label={t.titleLabel}>
              <TaField
                label={t.titleLabel}
                value={s.titleTa || ""}
                onChange={(e) => patch(i, "titleTa", e.target.value)}
                placeholder={site.dashboard.bilingual.placeholder}
              />
            </Row>
            <Row label={t.tileLabelLabel}>
              <p className="-mt-1 mb-2 text-[13px] text-ink/60">{t.tileLabelNote}</p>
              <input
                value={s.tileLabel || ""}
                onChange={(e) => patch(i, "tileLabel", e.target.value)}
                suppressHydrationWarning
                placeholder={s.title || t.titleLabel}
                className={inputCls}
              />
              <TaField
                label={t.tileLabelLabel}
                value={s.tileLabelTa || ""}
                onChange={(e) => patch(i, "tileLabelTa", e.target.value)}
                maxLength={40}
                placeholder={site.dashboard.bilingual.placeholder}
              />
            </Row>
            <Row label={t.imageLabel}>
              <span className="flex flex-wrap items-center gap-3">
                <button type="button" disabled={busy === `${i}-image--1`} onClick={() => pick(i, "image")} className={miniBtn}>
                  {busy === `${i}-image--1` ? t.uploading : t.replaceImage}
                </button>
                <input
                  ref={(el) => {
                    fileRefs.current[`${i}-image--1`] = el;
                  }}
                  type="file"
                  accept="image/*"
                  tabIndex={-1}
                  aria-hidden="true"
                  suppressHydrationWarning
                  className="hidden"
                  onChange={(e) => {
                    uploadFor(i, "image", e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </span>
            </Row>

            <Row label={t.detailsLabel}>
              <span className="flex flex-col gap-3">
                {(s.details || []).map((d, j) => (
                  <span key={j} className="flex items-start gap-2">
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <input value={d} onChange={(e) => patchList(i, "details", j, e.target.value)} suppressHydrationWarning className={inputCls} />
                      <input
                        value={(s.detailsTa || [])[j] || ""}
                        onChange={(e) => patchPairedTa(i, "details", "detailsTa", j, e.target.value)}
                        suppressHydrationWarning
                        aria-label={`${t.detailsLabel} — ${site.dashboard.bilingual.label}`}
                        placeholder={site.dashboard.bilingual.placeholder}
                        className={taInputCls}
                      />
                    </span>
                    <XButton onClick={() => removePaired(i, "details", "detailsTa", j)} label={t.remove} />
                  </span>
                ))}
                <span>
                  <button type="button" onClick={() => addPaired(i, "details", "detailsTa", "")} className={miniBtn}>
                    {t.addLine}
                  </button>
                </span>
              </span>
            </Row>

            <Row label={t.whyUsLabel}>
              <span className="flex flex-col gap-3">
                {(s.whyUs || []).map((d, j) => (
                  <span key={j} className="flex items-start gap-2">
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <input value={d} onChange={(e) => patchList(i, "whyUs", j, e.target.value)} suppressHydrationWarning className={inputCls} />
                      <input
                        value={(s.whyUsTa || [])[j] || ""}
                        onChange={(e) => patchPairedTa(i, "whyUs", "whyUsTa", j, e.target.value)}
                        suppressHydrationWarning
                        aria-label={`${t.whyUsLabel} — ${site.dashboard.bilingual.label}`}
                        placeholder={site.dashboard.bilingual.placeholder}
                        className={taInputCls}
                      />
                    </span>
                    <XButton onClick={() => removePaired(i, "whyUs", "whyUsTa", j)} label={t.remove} />
                  </span>
                ))}
                <span>
                  <button type="button" onClick={() => addPaired(i, "whyUs", "whyUsTa", "")} className={miniBtn}>
                    {t.addLine}
                  </button>
                </span>
              </span>
            </Row>

            <Row label={t.subtopicsLabel}>
              <p className="-mt-1 mb-2 text-[13px] text-ink/60">{t.subtopicsNote}</p>
              <span className="flex flex-col gap-3">
                {(s.subtopics || []).map((st, j) => (
                  <span key={st.id || j} className="relative flex flex-col gap-3 rounded-xl border border-lavender/40 bg-mist/30 p-3 sm:flex-row sm:items-start">
                    <span className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-lavender/30 bg-mist/40">
                      {st.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={mediaImage(st.image, base)} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                      ) : (
                        <span aria-hidden="true" className="block h-full w-full bg-mist/40" />
                      )}
                      <button
                        type="button"
                        onClick={() => pick(i, "subtopic", j)}
                        disabled={busy === `${i}-subtopic-${j}`}
                        aria-label={t.subtopicImage}
                        className="absolute inset-x-0 bottom-0 bg-plum-deep/55 py-1 text-[11px] font-bold text-white"
                      >
                        {busy === `${i}-subtopic-${j}` ? t.uploading : t.replaceImage}
                      </button>
                      {st.image ? (
                        <button
                          type="button"
                          onClick={() => patchSubtopic(i, j, { image: "" })}
                          aria-label={t.remove}
                          className="absolute right-0 top-0 z-10 inline-flex h-5 w-5 items-center justify-center rounded-bl bg-plum-deep/55 text-xs leading-none text-white"
                        >
                          <span aria-hidden="true">×</span>
                        </button>
                      ) : null}
                      <input
                        ref={(el) => {
                          fileRefs.current[`${i}-subtopic-${j}`] = el;
                        }}
                        type="file"
                        accept="image/*"
                        tabIndex={-1}
                        aria-hidden="true"
                        suppressHydrationWarning
                        className="hidden"
                        onChange={(e) => {
                          uploadFor(i, "subtopic", e.target.files?.[0], j);
                          e.target.value = "";
                        }}
                      />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      <input value={st.title || ""} placeholder={t.subtopicTitle} onChange={(e) => patchSubtopic(i, j, { title: e.target.value })} suppressHydrationWarning className={inputCls} />
                      <input
                        value={st.titleTa || ""}
                        aria-label={`${t.subtopicTitle} — ${site.dashboard.bilingual.label}`}
                        placeholder={site.dashboard.bilingual.placeholder}
                        onChange={(e) => patchSubtopic(i, j, { titleTa: e.target.value })}
                        suppressHydrationWarning
                        className={taInputCls}
                      />
                      <input value={st.text || ""} placeholder={t.subtopicText} onChange={(e) => patchSubtopic(i, j, { text: e.target.value })} suppressHydrationWarning className={inputCls} />
                      <input
                        value={st.textTa || ""}
                        aria-label={`${t.subtopicText} — ${site.dashboard.bilingual.label}`}
                        placeholder={site.dashboard.bilingual.placeholder}
                        onChange={(e) => patchSubtopic(i, j, { textTa: e.target.value })}
                        suppressHydrationWarning
                        className={taInputCls}
                      />
                      <span>
                        <span className="mb-1 block text-[12px] font-bold text-ink/70">{t.subtopicGallery}</span>
                        <span className="flex flex-wrap gap-1.5">
                          {[0, 1, 2, 3].map((k) => {
                            const src = (st.gallery || [])[k];
                            return (
                              <span key={k} className="relative h-12 w-12 overflow-hidden rounded-md border border-lavender/30 bg-mist/40">
                                {src ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={mediaImage(src, base)} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                                ) : null}
                                <button
                                  type="button"
                                  disabled={busy === `${i}-subg-${j}-${k}`}
                                  onClick={() => fileRefs.current[`${i}-subg-${j}-${k}`]?.click()}
                                  aria-label={t.subtopicImage}
                                  className="absolute inset-0 flex items-center justify-center text-lg font-bold text-orchid transition-colors hover:bg-lavender/10"
                                >
                                  {!src ? <span aria-hidden="true">+</span> : null}
                                </button>
                                {src ? (
                                  <button
                                    type="button"
                                    onClick={() => removeSubtopicGallery(i, j, k)}
                                    aria-label={t.remove}
                                    className="absolute right-0 top-0 inline-flex h-4 w-4 items-center justify-center rounded-bl bg-plum-deep/55 text-[10px] leading-none text-white"
                                  >
                                    <span aria-hidden="true">×</span>
                                  </button>
                                ) : null}
                                <input
                                  ref={(el) => {
                                    fileRefs.current[`${i}-subg-${j}-${k}`] = el;
                                  }}
                                  type="file"
                                  accept="image/*"
                                  tabIndex={-1}
                                  aria-hidden="true"
                                  suppressHydrationWarning
                                  className="hidden"
                                  onChange={(e) => {
                                    uploadSubtopicGallery(i, j, k, e.target.files?.[0]);
                                    e.target.value = "";
                                  }}
                                />
                              </span>
                            );
                          })}
                        </span>
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-row gap-1 sm:flex-col">
                      <button type="button" onClick={() => moveSubtopic(i, j, -1)} disabled={j === 0} aria-label={t.moveUp} title={t.moveUp} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-lavender/50 text-sm text-ink disabled:opacity-40">↑</button>
                      <button type="button" onClick={() => moveSubtopic(i, j, 1)} disabled={j === (s.subtopics || []).length - 1} aria-label={t.moveDown} title={t.moveDown} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-lavender/50 text-sm text-ink disabled:opacity-40">↓</button>
                      <button type="button" onClick={() => removeSubtopic(i, j)} aria-label={t.remove} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-plum/30 text-lg text-plum">×</button>
                    </span>
                  </span>
                ))}
                {(s.subtopics || []).length >= 5 ? (
                  <p className="text-sm font-semibold text-plum">{t.subtopicMax}</p>
                ) : (
                  <span>
                    <button type="button" onClick={() => addSubtopic(i)} className={miniBtn}>
                      {t.addSubtopic}
                    </button>
                  </span>
                )}
              </span>
            </Row>

            <Row label={t.galleryLabel}>
              <p className="-mt-1 mb-2 text-[13px] text-ink/60">{t.webpNote}</p>
              <span className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(s.gallery || []).map((g, j) => (
                  <span key={j} className="relative overflow-hidden rounded-xl border border-lavender/40 bg-mist/40">
                    {g.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={mediaImage(g.src, base)} alt="" aria-hidden="true" className="aspect-square h-auto w-full object-cover" />
                    ) : (
                      <span aria-hidden="true" className="block aspect-square w-full bg-mist/40" />
                    )}
                    <span className="flex items-center justify-between gap-1 p-2">
                      <input
                        value={g.caption || ""}
                        placeholder={t.captionLabel}
                        onChange={(e) => patchShot(i, j, { caption: e.target.value })}
                        suppressHydrationWarning
                        aria-label={t.captionLabel}
                        className="min-w-0 flex-1 rounded-lg border border-lavender/60 bg-white px-2 py-1.5 text-[13px] text-ink focus:border-orchid focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => patchShot(i, j, { featured: !(g.featured === true) })}
                        aria-pressed={g.featured === true}
                        aria-label={t.featuredShot}
                        title={t.featuredShot}
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-base transition-all ${
                          g.featured === true
                            ? "border-plum bg-plum text-white"
                            : "border-lavender/50 text-orchid/50 hover:border-lavender hover:text-orchid"
                        }`}
                      >
                        <span aria-hidden="true">★</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => pick(i, "shot", j)}
                        disabled={busy === `${i}-shot-${j}`}
                        aria-label={t.replaceImage}
                        title={t.replaceImage}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-plum-deep/20 text-base text-orchid transition-colors hover:border-lavender disabled:opacity-60"
                      >
                        <span aria-hidden="true">⤒</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromList(i, "gallery", j)}
                        aria-label={t.remove}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-plum/30 text-lg text-plum transition-colors hover:border-plum"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </span>
                    <input
                      ref={(el) => {
                        fileRefs.current[`${i}-shot-${j}`] = el;
                      }}
                      type="file"
                      accept="image/*"
                      tabIndex={-1}
                      aria-hidden="true"
                      suppressHydrationWarning
                      className="hidden"
                      onChange={(e) => {
                        uploadFor(i, "shot", e.target.files?.[0], j);
                        e.target.value = "";
                      }}
                    />
                    <span className={`px-2 pb-1 text-xs font-semibold ${(g.caption || "").trim().split(/\s+/).filter(Boolean).length > 4 ? "text-plum" : "text-ink/60"}`}>
                      {(g.caption || "").trim().split(/\s+/).filter(Boolean).length}/4 {t.captionWords}                    </span>
                    <span className="block px-2 pb-2">
                      <TaLabel label={t.captionLabel} />
                      <input
                        value={g.captionTa || ""}
                        placeholder={site.dashboard.bilingual.placeholder}
                        onChange={(e) => patchShot(i, j, { captionTa: e.target.value })}
                        suppressHydrationWarning
                        aria-label={`${t.captionLabel} — ${site.dashboard.bilingual.label}`}
                        className={taInputCls}
                      />
                    </span>
                  </span>
                ))}
                {(s.gallery || []).length >= 16 ? (
                  <p className="text-sm font-semibold text-plum">{t.galleryMax}</p>
                ) : (
                <button
                  type="button"
                  onClick={() => addToList(i, "gallery", { src: "/random.jpg", caption: "", captionTa: "", featured: false })}
                  className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-lavender/60 text-3xl text-orchid transition-colors hover:border-lavender hover:bg-lavender/5"
                  aria-label={t.addShot}
                >
                  <span aria-hidden="true">+</span>
                </button>
                )}
              </span>
            </Row>

            <Row label={t.clientLabel}>
              <p className="-mt-1 mb-2 text-[13px] text-ink/60">{t.clientNote}</p>
              <span className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(s.clients || []).map((g, j) => (
                  <span key={`c${j}`} className="relative overflow-hidden rounded-xl border border-lavender/40 bg-mist/40">
                    {g.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={mediaImage(g.src, base)} alt="" aria-hidden="true" className="aspect-square h-auto w-full object-cover" />
                    ) : (
                      <span aria-hidden="true" className="block aspect-square w-full bg-mist/40" />
                    )}
                    <span className="flex items-center gap-1 p-2">
                      <input
                        value={g.caption || ""}
                        placeholder={t.captionLabel}
                        onChange={(e) => patchClient(i, j, { caption: e.target.value })}
                        suppressHydrationWarning
                        aria-label={t.captionLabel}
                        className="min-w-0 flex-1 rounded-lg border border-lavender/60 bg-white px-2 py-1.5 text-[13px] text-ink focus:border-orchid focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => pick(i, "clientshot", j)}
                        disabled={busy === `${i}-clientshot-${j}`}
                        aria-label={t.replaceImage}
                        title={t.replaceImage}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-plum-deep/20 text-base text-orchid transition-colors hover:border-lavender disabled:opacity-60"
                      >
                        <span aria-hidden="true">⤒</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromList(i, "clients", j)}
                        aria-label={t.remove}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-plum/30 text-lg text-plum transition-colors hover:border-plum"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </span>
                    <input
                      ref={(el) => {
                        fileRefs.current[`${i}-clientshot-${j}`] = el;
                      }}
                      type="file"
                      accept="image/*"
                      tabIndex={-1}
                      aria-hidden="true"
                      suppressHydrationWarning
                      className="hidden"
                      onChange={(e) => {
                        uploadFor(i, "clientshot", e.target.files?.[0], j);
                        e.target.value = "";
                      }}
                    />
                    <span className={`px-2 pb-1 text-xs font-semibold ${(g.caption || "").trim().split(/\s+/).filter(Boolean).length > 4 ? "text-plum" : "text-ink/60"}`}>
                      {(g.caption || "").trim().split(/\s+/).filter(Boolean).length}/4 {t.captionWords}
                    </span>
                    <textarea
                      value={g.text || ""}
                      placeholder={t.clientDescLabel}
                      onChange={(e) => patchClient(i, j, { text: e.target.value })}
                      rows={2}
                      suppressHydrationWarning
                      aria-label={t.clientDescLabel}
                      spellCheck="false"
                      className="mt-0.5 block w-full resize-none rounded-lg border border-lavender/60 bg-white px-2 py-1.5 text-[13px] leading-snug text-ink focus:border-orchid focus:outline-none"
                    />
                    <span className="block px-2 pb-2">
                      <TaLabel label={t.captionLabel} />
                      <input
                        value={g.captionTa || ""}
                        placeholder={site.dashboard.bilingual.placeholder}
                        onChange={(e) => patchClient(i, j, { captionTa: e.target.value })}
                        suppressHydrationWarning
                        aria-label={`${t.captionLabel} — ${site.dashboard.bilingual.label}`}
                        className={taInputCls}
                      />
                      <textarea
                        value={g.textTa || ""}
                        placeholder={site.dashboard.bilingual.placeholder}
                        onChange={(e) => patchClient(i, j, { textTa: e.target.value })}
                        rows={2}
                        suppressHydrationWarning
                        aria-label={`${t.clientDescLabel} — ${site.dashboard.bilingual.label}`}
                        spellCheck="false"
                        className={`${taInputCls} mt-1.5 resize-none`}
                      />
                    </span>
                  </span>
                ))}
                {(s.clients || []).length >= 15 ? (
                  <p className="text-sm font-semibold text-plum">{t.shotsMax}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToList(i, "clients", { src: "/random.jpg", caption: "", captionTa: "", text: "", textTa: "" })}
                    className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-lavender/60 text-3xl text-orchid transition-colors hover:border-lavender hover:bg-lavender/5"
                    aria-label={t.addShot}
                  >
                    <span aria-hidden="true">+</span>
                  </button>
                )}
              </span>
            </Row>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => save()}
                disabled={saving}
                className="rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {t.save}
              </button>
              <button
                type="button"
                onClick={() => setConfirmIdx(i)}
                className="rounded-full border border-plum/40 px-6 py-2.5 text-sm font-bold text-plum transition-colors hover:border-plum"
              >
                {t.remove}
              </button>
            </div>
          </div>
        </div>

        {confirmIdx === i ? (
          <div role="alertdialog" aria-modal="true" aria-label={t.delTitle} className="fixed inset-0 z-[80] flex items-center justify-center bg-plum-deep/70 p-4">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              onClick={() => !wiping && setConfirmIdx(null)}
            />
            <div className="relative w-full max-w-md rounded-3xl border-2 border-lavender bg-paper p-6 text-center shadow-[0_40px_90px_-20px_rgba(0,0,0,0.6)] sm:p-8">
              <span aria-hidden="true" className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-plum text-3xl text-white">
                !
              </span>
              <p className="mt-4 font-tagline text-4xl font-bold leading-tight text-plum">{t.delTitle || "Delete this service?"}</p>
              <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink">
                <strong className="font-bold">{s.title || t.untitled}</strong>
                {" — "}
                {t.delBody || "This cannot be undone."}
              </p>
              <p className="mx-auto mt-4 inline-block rounded-full bg-plum/10 px-4 py-1.5 text-sm font-bold text-plum">
                {remoteShots} {remoteShots === 1 ? t.photoOne : t.photoMany}
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => wipeService(i)}
                  disabled={wiping}
                  style={{ backgroundColor: "#330B45", color: "#ffffff" }}
                  className="w-full rounded-full px-6 py-3.5 text-base font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(74,21,95,0.7)] disabled:opacity-60"
                >
                  {wiping ? t.deleting || "Deleting…" : t.delConfirm || "Yes, delete everything"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmIdx(null)}
                  disabled={wiping}
                  style={{ backgroundColor: "#ffffff", color: "#2B1436" }}
                  className="w-full rounded-full border-2 border-plum-deep/30 px-6 py-3 text-base font-bold transition-all hover:-translate-y-0.5 hover:border-plum-deep disabled:opacity-60"
                >
                  {t.delCancel || "Keep it"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // ---------- Grid view ----------
  return (
    <div className="mt-6">
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((s, i) => {
          const shots = (s.gallery || []).length;
          const work = (s.gallery || []).filter((g) => g.featured === true).length;
          return (
            <li key={`${s.slug}-${i}`} className="h-full">
              <button
                type="button"
                onClick={() => setSelected(i)}
                aria-label={`${s.title}`}
                className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-lavender/50 bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-lavender hover:shadow-[0_20px_44px_-18px_rgba(51,11,69,0.45)]"
              >
                <span className="relative block aspect-[16/10] overflow-hidden bg-mist/50">
                  {s.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mediaImage(s.image, base)} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : null}
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-plum-deep/40 to-transparent" />
                  {work ? (
                    <span className="absolute right-3 top-3 rounded-full bg-plum-deep/50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-lavender-soft backdrop-blur-sm">
                      {t.workBadge} · {work}
                    </span>
                  ) : null}
                </span>
                <span className="flex flex-1 flex-col px-5 pb-5 pt-4">
                  <span className="block font-tagline text-2xl font-bold leading-snug text-ink">{s.title}</span>
                  <span className="mt-1 block text-sm text-ink/60">
                    {shots} {shots === 1 ? t.shotOne : t.shotMany} · {s.slug}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        <li className="h-full min-h-[220px]">
          <button
            type="button"
            onClick={addService}
            className="flex h-full min-h-[220px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-lavender/70 text-plum transition-all hover:-translate-y-1 hover:border-lavender hover:bg-lavender/5"
          >
            <span aria-hidden="true" className="font-tagline text-5xl font-bold leading-none text-orchid">+</span>
            <span className="text-base font-bold">{t.add}</span>
          </button>
        </li>
      </ul>
      <div className="mt-4">
        <button
          type="button"
          onClick={() => save()}
          disabled={saving}
          className="rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {t.save}
        </button>
      </div>
    </div>
  );

  function addService() {
    setServices((ss) => [
      ...ss,
      {
        slug: `new-service-${ss.length + 1}`,
        title: "New Service",
        titleTa: "",
        tileLabel: "",
        tileLabelTa: "",
        blurb: "",
        blurbTa: "",
        icon: "gift",
        image: "/random.jpg",
        details: [],
        detailsTa: [],
        whyUs: [],
        whyUsTa: [],
        gallery: [],
        clients: [],
        subtopics: []
      }
    ]);
    setSelected(services.length);
  }
}
