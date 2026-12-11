"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { showBusy, hideBusy } from "@/lib/busy";
import { site } from "@/data/site";
import { authHeaders } from "./upload";
import { TaLabel, taInputCls } from "./Bilingual";

const inputCls =
  "w-full rounded-xl border border-plum/30 bg-white px-4 py-2.5 text-[15px] text-ink focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/40";

// Every code-level public string: menus, buttons, form copy, footer,
// SEO and WhatsApp templates. Content records (services, FAQs, about)
// keep their own tabs; this screen covers everything that used to live
// only in data/site.js.
export default function WebsiteTextManager() {
  const m = site.dashboard.websiteMgr;
  const [groups, setGroups] = useState([]);
  const [value, setValue] = useState(null);
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/admin/website-text", { headers: authHeaders() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not load website text.");
        if (!live) return;
        setGroups(Array.isArray(data.groups) ? data.groups : []);
        setValue(data.value || {});
      })
      .catch((err) => toast.error(err.message))
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);

  const visibleGroups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return groups
      // A search looks across every group; otherwise show the open group.
      .filter((g) => needle || group === "all" || g.id === group)
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => {
          if (!needle) return true;
          const entry = value?.[item.path] || {};
          return [item.label, item.path, entry.en, entry.ta]
            .filter(Boolean)
            .some((text) => String(text).toLowerCase().includes(needle));
        })
      }))
      .filter((g) => g.items.length);
  }, [groups, group, query, value]);

  function setEntry(path, field, text) {
    setValue((current) => {
      const previous = current?.[path] || {};
      return { ...current, [path]: { en: "", ta: "", ...previous, [field]: text } };
    });
  }

  async function save() {
    setSaving(true);
    showBusy(m.save);
    try {
      const res = await fetch("/api/admin/website-text", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed.");
      setValue(data.value || value);
      toast.success(m.saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setSaving(false);
    }
  }

  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;
  if (!value) return null;

  const searching = Boolean(query.trim());
  const showGroupCards = !searching && group === "all";

  return (
    <div className="mt-6 flex max-w-5xl flex-col gap-4">
      <div className="rounded-2xl border border-lavender/50 bg-white p-5 sm:p-6">
        <p className="font-tagline text-3xl font-bold text-plum">{m.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink/70">{m.intro}</p>

        <div className="mt-4 flex flex-col gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={m.search}
            aria-label={m.search}
            suppressHydrationWarning
            className={inputCls}
          />
          {group !== "all" && !searching ? (
            <button
              type="button"
              onClick={() => setGroup("all")}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-lavender/70 bg-white px-3.5 py-1.5 text-[12px] font-bold text-plum transition-colors hover:border-orchid hover:bg-lavender/10"
            >
              <span aria-hidden="true">←</span>
              {m.back}
            </button>
          ) : null}
        </div>
      </div>

      {showGroupCards ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className="group flex flex-col items-start gap-2 rounded-2xl border border-lavender/50 bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-orchid hover:shadow-[0_16px_34px_-22px_rgba(74,21,95,0.4)]"
            >
              <span className="flex w-full items-start justify-between gap-3">
                <span className="font-tagline text-xl font-bold leading-tight text-plum">{g.label}</span>
                <span aria-hidden="true" className="shrink-0 text-lg text-orchid transition-transform group-hover:translate-x-0.5">→</span>
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/50">
                {g.items.length} {m.items}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {showGroupCards ? null : visibleGroups.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-lavender bg-white/60 p-6 text-center text-ink/60">
          {m.empty}
        </p>
      ) : null}

      {showGroupCards ? null : visibleGroups.map((g) => (
        <section key={g.id} className="rounded-2xl border border-lavender/50 bg-white p-5 sm:p-6">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-orchid">{g.label}</h3>
          <div className="mt-3 flex flex-col gap-4">
            {g.items.map((item) => {
              const entry = value[item.path] || { en: "", ta: "" };
              const long = String(entry.en || "").length > 60;
              return (
                <div key={item.path} className="border-b border-lavender/25 pb-4 last:border-0 last:pb-0">
                  <p className="mb-1.5 text-sm font-bold text-ink">{item.label}</p>
                  <p className="mb-1.5 text-[11px] font-medium text-ink/45">{item.path}</p>
                  {long ? (
                    <textarea
                      rows={3}
                      value={entry.en || ""}
                      onChange={(e) => setEntry(item.path, "en", e.target.value)}
                      aria-label={`${item.label} — ${m.english}`}
                      suppressHydrationWarning
                      className={`${inputCls} resize-y max-h-44 overflow-y-auto`}
                    />
                  ) : (
                    <input
                      value={entry.en || ""}
                      onChange={(e) => setEntry(item.path, "en", e.target.value)}
                      aria-label={`${item.label} — ${m.english}`}
                      suppressHydrationWarning
                      className={inputCls}
                    />
                  )}
                  <label className="mt-1.5 block">
                    <TaLabel label={item.label} />
                    {long ? (
                      <textarea
                        rows={3}
                        value={entry.ta || ""}
                        onChange={(e) => setEntry(item.path, "ta", e.target.value)}
                        placeholder={site.dashboard.bilingual.placeholder}
                        aria-label={`${item.label} — ${m.tamil}`}
                        suppressHydrationWarning
                        className={`${taInputCls} resize-y max-h-44 overflow-y-auto`}
                      />
                    ) : (
                      <input
                        value={entry.ta || ""}
                        onChange={(e) => setEntry(item.path, "ta", e.target.value)}
                        placeholder={site.dashboard.bilingual.placeholder}
                        aria-label={`${item.label} — ${m.tamil}`}
                        suppressHydrationWarning
                        className={taInputCls}
                      />
                    )}
                  </label>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <div className="sticky bottom-4 z-10 flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-full bg-plum px-8 py-3 text-sm font-bold text-white shadow-[0_14px_34px_-12px_rgba(74,21,95,0.7)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {m.save}
        </button>
      </div>
    </div>
  );
}
