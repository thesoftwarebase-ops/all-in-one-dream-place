"use client";

import { useEffect, useState } from "react";
import { subscribeBusy } from "@/lib/busy";

export default function BusyOverlay() {
  const [busy, setBusy] = useState({ on: false, message: "" });

  useEffect(() => subscribeBusy(setBusy), []);

  if (!busy.on) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-plum-deep/60 p-4"
    >
      <div className="flex items-center gap-4 rounded-3xl border border-lavender/60 bg-paper px-6 py-5 shadow-[0_30px_80px_-20px_rgba(51,11,69,0.45)]">
        <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0">
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-lavender/25" />
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-orchid [animation-duration:0.9s]" />
        </span>
        <p className="font-tagline text-2xl font-bold text-ink">{busy.message}</p>
      </div>
    </div>
  );
}
