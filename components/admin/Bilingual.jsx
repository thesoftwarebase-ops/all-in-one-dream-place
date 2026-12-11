"use client";

import { site } from "@/data/site";

// Consistent Tamil input styling for every dashboard editor. Tamil is
// always optional; an empty box means the English value is shown.
export const taInputCls =
  "w-full rounded-xl border border-dashed border-orchid/60 bg-lavender-soft/50 px-4 py-2.5 text-[15px] text-ink placeholder:text-ink/45 focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/40";

export function TaLabel({ label }) {
  return (
    <span className="mb-1 mt-1.5 flex flex-wrap items-center gap-1.5 text-[12px] font-bold text-orchid">
      <span className="rounded bg-lavender/70 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.14em] text-plum">
        Tamil
      </span>
      {label ? <span>{label}</span> : null}
      <span className="font-medium text-ink/45">{site.dashboard.bilingual.hint}</span>
    </span>
  );
}

export function TaField({ label, textarea = false, rows = 2, className = "", ...props }) {
  return (
    <label className={`block ${className}`}>
      <TaLabel label={label} />
      {textarea ? (
        <textarea
          rows={rows}
          suppressHydrationWarning
          className={`${taInputCls} resize-y max-h-44 overflow-y-auto`}
          {...props}
        />
      ) : (
        <input suppressHydrationWarning className={taInputCls} {...props} />
      )}
    </label>
  );
}
