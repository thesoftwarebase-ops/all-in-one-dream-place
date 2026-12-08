"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { showBusy, hideBusy } from "@/lib/busy";
import { site } from "@/data/site";
import { authHeaders } from "./upload";

const inputCls =
  "w-full rounded-xl border border-teal-mid/30 bg-white px-4 py-2.5 text-[15px] text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40";
const saveBtn =
  "rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 disabled:opacity-60";
const dangerBtn =
  "rounded-full border border-plum/30 px-4 py-2 text-sm font-semibold text-plum transition-colors hover:border-plum";

// Dashboard → Settings. Stores the ImageKit URL endpoint + API keys in
// MongoDB; lib/imagekit.js reads them for every upload, delete and
// signed upload. The private key is write-only here — the form only
// ever shows a masked preview. An empty field keeps the saved value.
export default function SettingsManager() {
  const t = site.dashboard.settingsMgr;
  const [source, setSource] = useState("none");
  const [urlEndpoint, setUrlEndpoint] = useState("");
  const [publicPreview, setPublicPreview] = useState("");
  const [privatePreview, setPrivatePreview] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/admin/settings", { headers: authHeaders() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not load.");
        if (live) apply(data);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);

  function apply(data) {
    setSource(data.source || "none");
    setUrlEndpoint(typeof data.urlEndpoint === "string" ? data.urlEndpoint : "");
    setPublicPreview(data.publicKeyPreview || "");
    setPrivatePreview(data.privateKeyPreview || "");
  }

  async function save() {
    setSaving(true);
    showBusy(t.save);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ urlEndpoint: urlEndpoint.trim(), publicKey: publicKey.trim(), privateKey: privateKey.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || t.errors.saveFailed);
      apply(data);
      setPublicKey("");
      setPrivateKey("");
      window.dispatchEvent(new CustomEvent("media-base-changed", { detail: data.urlEndpoint || "" }));
      toast.success(t.saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setSaving(false);
    }
  }

  async function forget() {
    if (!window.confirm(t.removeConfirm)) return;
    setSaving(true);
    showBusy(site.dashboard.working);
    try {
      const res = await fetch("/api/admin/settings", { method: "DELETE", headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || t.errors.saveFailed);
      apply(data);
      setPublicKey("");
      setPrivateKey("");
      window.dispatchEvent(new CustomEvent("media-base-changed", { detail: data.urlEndpoint || "" }));
      toast.success(t.removed);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
      setSaving(false);
    }
  }

  if (loading) return <p className="mt-6 text-ink/60">{site.dashboard.loading}</p>;

  const sourceTone =
    source === "dashboard"
      ? "bg-gold/15 text-[#8a6a1f]"
      : source === "env"
        ? "bg-teal-deep/10 text-teal-bright"
        : "bg-plum/10 text-plum";

  return (
    <div className="mt-6 flex max-w-2xl flex-col gap-4 rounded-2xl border border-gold/50 bg-white p-5 sm:p-6">
      <div>
        <p className="font-tagline text-3xl font-bold text-plum">{t.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink/70">{t.intro}</p>
      </div>

      <p className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold ${sourceTone}`}>
        {t.source[source] || t.source.none}
        {source !== "none" ? (
          <>
            <span aria-hidden="true">·</span>
            {privatePreview || publicPreview}
          </>
        ) : null}
      </p>

      <div>
        <p className="mb-1.5 text-sm font-bold text-ink">{t.urlLabel}</p>
        <input
          value={urlEndpoint}
          onChange={(e) => setUrlEndpoint(e.target.value)}
          suppressHydrationWarning
          autoComplete="off"
          spellCheck="false"
          inputMode="url"
          placeholder={t.urlPlaceholder}
          className={inputCls}
        />
      </div>

      <div>
        <p className="mb-1.5 text-sm font-bold text-ink">{t.publicLabel}</p>
        <input
          value={publicKey}
          onChange={(e) => setPublicKey(e.target.value)}
          suppressHydrationWarning
          autoComplete="off"
          spellCheck="false"
          placeholder={publicPreview || t.publicPlaceholder}
          className={inputCls}
        />
      </div>

      <div>
        <p className="mb-1.5 text-sm font-bold text-ink">{t.privateLabel}</p>
        <p className="mb-2 text-[13px] text-ink/60">{t.privateNote}</p>
        <input
          value={privateKey}
          onChange={(e) => setPrivateKey(e.target.value)}
          suppressHydrationWarning
          autoComplete="off"
          spellCheck="false"
          placeholder={privatePreview || t.privatePlaceholder}
          className={inputCls}
        />
      </div>

      <p className="text-[13px] text-ink/60">{t.keepEmpty}</p>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={save} disabled={saving} className={saveBtn}>
          {t.save}
        </button>
        {source === "dashboard" ? (
          <button type="button" onClick={forget} disabled={saving} className={`${dangerBtn} ml-auto`}>
            {t.remove}
          </button>
        ) : null}
      </div>
    </div>
  );
}
