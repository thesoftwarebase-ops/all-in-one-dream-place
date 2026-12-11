"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { showBusy, hideBusy } from "@/lib/busy";
import { site } from "@/data/site";
import { authHeaders } from "./upload";

const card =
  "rounded-2xl border border-lavender/50 bg-white p-5 sm:p-6";
const chip =
  "inline-flex max-w-full items-center rounded-full bg-mist/70 px-2.5 py-1 text-[12px] font-semibold text-plum";
const copyBtn =
  "rounded-full border border-plum/25 px-3 py-1.5 text-[12px] font-bold text-plum transition-colors hover:border-orchid hover:bg-lavender/10";
const miniBtn =
  "rounded-full bg-plum px-3.5 py-1.5 text-[12px] font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-50";
const ghostBtn =
  "rounded-full border border-plum/25 px-3 py-1.5 text-[12px] font-bold text-plum transition-colors hover:border-orchid hover:bg-lavender/10 disabled:opacity-50";
const inputCls =
  "min-w-0 flex-1 rounded-full border border-plum/30 bg-white px-4 py-2 text-[13px] text-ink focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/30";

function countTone(n, good, ok) {
  if (n <= good) return "text-green-700";
  if (n <= ok) return "text-amber-700";
  return "text-red-600";
}

// Dashboard → Service SEO. Runs the same generator the public pages use,
// shows every service's current tags and manages per-service keyword
// overrides. Generated terms stay live; edits are stored as add/remove.
export default function SeoManager() {
  const t = site.dashboard.seoMgr;
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [busySlug, setBusySlug] = useState("");
  const [drafts, setDrafts] = useState({});
  const [editing, setEditing] = useState(null);

  const run = useCallback(
    async (manual) => {
      if (manual) {
        setRunning(true);
        showBusy(t.running);
      }
      try {
        const res = await fetch("/api/admin/seo", { headers: authHeaders() });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "SEO report failed.");
        setReport(data.report);
        if (manual) toast.success(t.updated);
      } catch (err) {
        toast.error(err.message);
      } finally {
        hideBusy();
        setLoading(false);
        setRunning(false);
      }
    },
    [t.running, t.updated]
  );

  useEffect(() => {
    run(false);
  }, [run]);

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t.copied);
    } catch {
      toast.error(t.copyFailed);
    }
  }

  async function changeKeywords(slug, action, payload = {}, reset = false) {
    if (reset && !window.confirm(t.resetConfirm)) return;
    setBusySlug(slug);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ slug, action, ...payload })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not update keywords.");
      setReport(data.report);
      setEditing(null);
      if (action === "add") setDrafts((d) => ({ ...d, [slug]: "" }));
      toast.success(action === "reset" ? t.keywordsReset : t.keywordSaved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusySlug("");
    }
  }

  function startEdit(item, keyword) {
    setEditing({ slug: item.slug, original: keyword, value: keyword });
  }

  const busy = (slug) => busySlug === slug;

  return (
    <div className="mt-6 flex flex-col gap-5">
      <div className={card}>
        <p className="font-tagline text-3xl font-bold text-plum">{t.title}</p>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/70">{t.intro}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => run(true)}
            disabled={running}
            className="rounded-full bg-plum px-6 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {running ? t.running : t.run}
          </button>
          {report ? (
            <p className="text-[13px] font-semibold text-ink/60">
              {report.summary.services} {t.summaryServices} · {report.summary.subtopics} {t.summarySubtopics}
              {report.summary.missingImages ? ` · ${report.summary.missingImages} ${t.summaryImages}` : ""}
              {report.summary.missingDescriptions ? ` · ${report.summary.missingDescriptions} ${t.summaryDescriptions}` : ""}
              {report.summary.customKeywordServices ? ` · ${report.summary.customKeywordServices} ${t.summaryCustom}` : ""}
            </p>
          ) : null}
        </div>
        <p className="mt-3 rounded-xl bg-paper px-4 py-3 text-[12px] leading-relaxed text-ink/60">{t.note}</p>
      </div>

      {loading ? (
        <p className="text-ink/60">{t.loading}</p>
      ) : !report?.services?.length ? (
        <p className={card}>{t.empty}</p>
      ) : (
        report.services.map((item) => (
          <section key={item.slug} className={card}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-tagline text-2xl font-bold text-plum">{item.title}</h3>
                <p className="mt-0.5 text-[12px] font-semibold text-ink/60">{item.slug}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span className={chip}>
                  {item.subtopicCount} {t.subtopics}
                </span>
                <a
                  href={item.canonical}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={copyBtn}
                >
                  {t.viewPage} ↗
                </a>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink/60">{t.titleLabel}</p>
                  <p className={`text-[12px] font-bold ${countTone(item.titleLength, 60, 70)}`}>
                    {item.titleLength} {t.chars}
                  </p>
                </div>
                <p className="mt-1 break-words rounded-xl bg-paper px-4 py-3 text-[15px] font-semibold leading-relaxed text-ink">
                  {item.metaTitle}
                </p>
                <button type="button" onClick={() => copy(item.metaTitle)} className={`${copyBtn} mt-2`}>
                  {t.copyTitle}
                </button>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink/60">{t.descriptionLabel}</p>
                  <p className={`text-[12px] font-bold ${countTone(item.descriptionLength, 160, 180)}`}>
                    {item.descriptionLength} {t.chars}
                  </p>
                </div>
                <p className="mt-1 rounded-xl bg-paper px-4 py-3 text-[14px] leading-relaxed text-ink/80">
                  {item.description}
                </p>
                <button type="button" onClick={() => copy(item.description)} className={`${copyBtn} mt-2`}>
                  {t.copyDescription}
                </button>
              </div>

              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink/60">{t.keywordsLabel}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink/55">{t.keywordHint}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.keywords.map((keyword) => {
                    const isEditing = editing?.slug === item.slug && editing.original === keyword;
                    if (isEditing) {
                      return (
                        <span
                          key={`edit-${keyword}`}
                          className="inline-flex max-w-full items-center gap-1 rounded-full border border-orchid bg-white p-0.5 pl-3"
                        >
                          <input
                            value={editing.value}
                            onChange={(e) => setEditing((v) => ({ ...v, value: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                changeKeywords(item.slug, "update", {
                                  keyword: editing.value,
                                  oldKeyword: editing.original
                                });
                              }
                              if (e.key === "Escape") setEditing(null);
                            }}
                            autoFocus
                            suppressHydrationWarning
                            aria-label={t.editKeyword}
                            className="w-40 min-w-0 bg-transparent text-[12px] font-semibold text-ink focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={busy(item.slug)}
                            onClick={() =>
                              changeKeywords(item.slug, "update", {
                                keyword: editing.value,
                                oldKeyword: editing.original
                              })
                            }
                            className="rounded-full bg-plum px-2 py-1 text-[11px] font-bold text-white disabled:opacity-50"
                          >
                            {t.saveKeyword}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing(null)}
                            aria-label={t.cancel}
                            className="rounded-full px-1.5 py-1 text-[13px] font-bold text-ink/60 hover:text-plum"
                          >
                            ×
                          </button>
                        </span>
                      );
                    }
                    return (
                      <span key={keyword} className={`${chip} gap-1 pr-1`}>
                        <button
                          type="button"
                          onClick={() => startEdit(item, keyword)}
                          title={t.editKeyword}
                          className="max-w-[16rem] truncate text-left hover:text-orchid"
                        >
                          {keyword}
                        </button>
                        <button
                          type="button"
                          disabled={busy(item.slug)}
                          onClick={() => changeKeywords(item.slug, "remove", { keyword })}
                          aria-label={`${t.removeKeyword}: ${keyword}`}
                          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[13px] leading-none text-plum/55 transition-colors hover:bg-red-100 hover:text-red-700 disabled:opacity-40"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    value={drafts[item.slug] || ""}
                    onChange={(e) => setDrafts((d) => ({ ...d, [item.slug]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (String(drafts[item.slug] || "").trim()) {
                          changeKeywords(item.slug, "add", { keyword: drafts[item.slug] });
                        }
                      }
                    }}
                    placeholder={t.keywordPlaceholder}
                    suppressHydrationWarning
                    aria-label={t.keywordPlaceholder}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    disabled={busy(item.slug) || !String(drafts[item.slug] || "").trim()}
                    onClick={() => changeKeywords(item.slug, "add", { keyword: drafts[item.slug] })}
                    className={miniBtn}
                  >
                    {t.addKeyword}
                  </button>
                  {item.hasKeywordOverride ? (
                    <button
                      type="button"
                      disabled={busy(item.slug)}
                      onClick={() => changeKeywords(item.slug, "reset", {}, true)}
                      className={ghostBtn}
                    >
                      {t.resetKeywords}
                    </button>
                  ) : null}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink/60">{t.canonicalLabel}</p>
                <p className="mt-1 break-all text-[13px] font-medium text-orchid">{item.pageUrl}</p>
              </div>

              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink/60">{t.checksLabel}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className={`${chip} ${item.checks.image ? "!bg-green-100 !text-green-800" : "!bg-red-100 !text-red-700"}`}>
                    {item.checks.image ? t.imageOk : t.imageMissing}
                  </span>
                  <span className={`${chip} ${item.checks.blurb ? "!bg-green-100 !text-green-800" : "!bg-red-100 !text-red-700"}`}>
                    {item.checks.blurb ? t.blurbOk : t.blurbMissing}
                  </span>
                </div>
              </div>
            </div>
          </section>
        ))
      )}
    </div>
  );
}
