"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { showBusy, hideBusy } from "@/lib/busy";
import { site } from "@/data/site";
import HeroManager from "./HeroManager";
import ServicesManager from "./ServicesManager";
import AboutManager from "./AboutManager";
import EmailManager from "./EmailManager";
import SettingsManager from "./SettingsManager";
import WebsiteTextManager from "./WebsiteTextManager";
import SeoManager from "./SeoManager";
import {
  BrandManager,
  OwnerManager,
  StepsManager,
  WorkNote,
  TestimonialsManager,
  FaqManager,
  ClientsManager
} from "./HomeManagers";

const TABS = site.dashboard.tabOrder;

const ORDER = ["new", "contacted", "done"];

const TAB_ICONS = {
  enquiries: "M4 6h16v9H4zM4 15h4l1.5 2h5L16 15h4",
  email: "M4 6h16v12H4zM4 7l8 6 8-6",
  home: "m4 11 8-7 8 7M6.5 9.5V20h11V9.5",
  services: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  seo: "M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l5 5M8 10.5l1.8 1.8 3.4-3.6",
  clients: "M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0M17 11a3 3 0 1 0-2-5.2M22 20a5.5 5.5 0 0 0-4-5.3",
  about: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 7.5h.01",
  website: "M4 5h16M4 10h16M4 15h10M4 20h7",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0"
};

function TabIcon({ name, className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={className}>
      <path d={TAB_ICONS[name] || TAB_ICONS.services} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function authHeaders() {
  const token = sessionStorage.getItem("admin-jwt") || "";
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export default function DashboardPanel() {
  const t = site.dashboard;
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState("enquiries");
  const [tabReady, setTabReady] = useState(false);
  const [homeOpen, setHomeOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState({ currentPassword: "", newEmail: "", newPassword: "" });

  // Restore the last opened dashboard tab across refreshes (URL wins, then storage).
  useEffect(() => {
    try {
      const urlTab = new URL(window.location.href).searchParams.get("tab") || "";
      const saved = urlTab || localStorage.getItem("admin-tab") || "";
      const isHomeTab = saved.startsWith("home-") && site.dashboard.homeOrder.includes(saved.slice(5));
      const isTopTab = saved !== "home" && TABS.includes(saved);
      if (isHomeTab || isTopTab) {
        setTab(saved);
        if (isHomeTab) setHomeOpen(true);
      }
    } catch {}
    // Never persist a tab before this restore has run (StrictMode re-runs effects).
    setTabReady(true);
  }, []);

  useEffect(() => {
    // Only persist after the restore above — otherwise the initial
    // "enquiries" default overwrites the saved tab in dev (StrictMode).
    if (!tabReady || !tab) return;
    try {
      localStorage.setItem("admin-tab", tab);
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState(null, "", url.toString());
    } catch {}
  }, [tab, tabReady]);

  const logout = useCallback(() => {
    sessionStorage.removeItem("admin-jwt");
    router.push("/login");
    router.refresh();
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/enquiries", { headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || !data.ok) throw new Error(t.sessionExpired);
      setRows(data.rows || []);
    } catch (err) {
      if (String(err.message || "").includes("Session expired")) {
        logout();
        return;
      }
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [logout, t.sessionExpired]);

  useEffect(() => {
    let live = true;
    fetch("/api/admin/auth/me", { headers: authHeaders() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error("unauthorized");
        if (live) {
          setEmail(data.email || "");
          setAccount((a) => ({ ...a, newEmail: data.email || "" }));
          setReady(true);
        }
      })
      .catch(() => logout());
    return () => {
      live = false;
    };
  }, [logout]);

  useEffect(() => {
    if (ready && tab === "enquiries") load();
  }, [ready, tab, load]);

  // Re-verify the session whenever the tab regains focus or a cached
  // page is restored (back/forward) — logged-out sessions bounce to login.
  useEffect(() => {
    if (!ready) return;
    let live = true;
    const verify = () => {
      fetch("/api/admin/auth/me", {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionStorage.getItem("admin-jwt") || ""}` }
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (live && (!res.ok || !data.ok)) logout();
        })
        .catch(() => {});
    };
    const onVis = () => {
      if (document.visibilityState === "visible") verify();
    };
    window.addEventListener("focus", verify);
    window.addEventListener("pageshow", verify);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      live = false;
      window.removeEventListener("focus", verify);
      window.removeEventListener("pageshow", verify);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ready, logout]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  async function advance(row) {
    const next = ORDER[(ORDER.indexOf(row.status) + 1) % ORDER.length];
    showBusy(t.working);
    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ id: row.id, status: next })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Update failed.");
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, status: data.status } : r)));
      toast.success(t.updated);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
    }
  }

  async function remove(row) {
    if (!window.confirm(t.removeConfirm)) return;
    showBusy(t.working);
    try {
      const res = await fetch(`/api/admin/enquiries?id=${encodeURIComponent(row.id)}`, {
        method: "DELETE",
        headers: authHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Delete failed.");
      setRows((rs) => rs.filter((r) => r.id !== row.id));
      toast.success(t.deleted);
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
    }
  }

  async function saveAccount(e) {
    e.preventDefault();
    showBusy(t.save);
    try {
      const res = await fetch("/api/admin/auth/account", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(account)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Update failed.");
      toast.success(t.saved);
      setAccount({ currentPassword: "", newEmail: data.email || "", newPassword: "" });
      if (data.email) setEmail(data.email);
      // The message says "log in again" — actually end the stale session.
      logout();
    } catch (err) {
      toast.error(err.message);
    } finally {
      hideBusy();
    }
  }

  const pill =
    "inline-flex items-center rounded-full px-3 py-1 text-[13px] font-bold ";
  const pillTone = (s) =>
    s === "new"
      ? "bg-lavender/20 text-plum"
      : s === "contacted"
        ? "bg-plum-deep/10 text-orchid"
        : "bg-green-100 text-green-800";

  const inputCls =
    "w-full rounded-xl border border-plum/30 bg-white px-4 py-3 text-base text-ink placeholder:text-ink/60 focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/40";

  if (!ready) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-paper">
        <p className="text-ink/60">{t.loading}</p>
      </div>
    );
  }

  const nav = (
    <>
      <div className="flex items-center gap-3 px-1">
        <span className="inline-flex rounded-full ring-2 ring-gold">
          <Image src={site.logoSm} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
        </span>
        <div className="min-w-0">
          <p className="font-tagline text-2xl font-bold leading-none text-plum">{t.title}</p>
          {email ? <p className="mt-1 truncate text-xs font-medium text-ink/60">{email}</p> : null}
        </div>
      </div>
      <div aria-hidden="true" className="mt-4 h-px bg-gradient-to-r from-lavender/50 to-transparent" />
      <nav
        aria-label={t.title}
        data-lenis-prevent
        className="no-scrollbar mt-3 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain pb-2 pr-1"
      >
        {TABS.map((k) => (
          <Fragment key={k}>
            {k === "enquiries" ? (
              <p className="mb-1 mt-1 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-ink/60">Workspace</p>
            ) : null}
            {k === "home" ? (
              <p className="mb-1 mt-3 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-ink/60">Site content</p>
            ) : null}
            {k === "settings" ? (
              <p className="mb-1 mt-3 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-ink/60">System</p>
            ) : null}
            {k === "home" ? (
              <div>
                <button
                  type="button"
                  onClick={() => setHomeOpen((v) => !v)}
                  aria-expanded={homeOpen}
                  className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14px] font-bold transition-colors ${
                    tab.startsWith("home-") ? "bg-lavender/30 text-plum" : "text-ink/65 hover:bg-lavender/10 hover:text-ink"
                  }`}
                >
                  {tab.startsWith("home-") ? (
                    <span aria-hidden="true" className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-orchid" />
                  ) : null}
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                      tab.startsWith("home-") ? "bg-plum text-white" : "bg-lavender/10 text-orchid"
                    }`}
                  >
                    <TabIcon name="home" />
                  </span>
                  <span className="flex-1">{t.homeLabel}</span>
                  <span aria-hidden="true" className={`text-orchid transition-transform duration-300 ${homeOpen ? "rotate-90" : ""}`}>
                    ›
                  </span>
                </button>
                <div className={`grid transition-all duration-300 ${homeOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <div className="ml-[1.45rem] flex flex-col gap-0.5 border-l border-lavender/25 py-1 pl-2">
                      {site.dashboard.homeOrder.map((h) => {
                        const id = `home-${h}`;
                        const isActive = tab === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              setTab(id);
                              setDrawer(false);
                            }}
                            aria-current={isActive ? "page" : undefined}
                            className={`rounded-lg px-3 py-1.5 text-left text-[13px] font-semibold transition-colors ${
                              isActive ? "bg-plum text-white" : "text-ink/60 hover:bg-lavender/10 hover:text-ink"
                            }`}
                          >
                            {t.homeTabs[h]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setTab(k);
                  setDrawer(false);
                }}
                aria-current={tab === k ? "page" : undefined}
                className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14px] font-bold transition-colors ${
                  tab === k
                    ? "bg-plum text-white shadow-[0_10px_24px_-14px_rgba(74,21,95,0.6)]"
                    : "text-ink/65 hover:bg-lavender/10 hover:text-ink"
                }`}
              >
                {tab === k ? (
                  <span aria-hidden="true" className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-lavender" />
                ) : null}
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                    tab === k ? "bg-white/15 text-white" : "bg-lavender/10 text-orchid"
                  }`}
                >
                  <TabIcon name={k} />
                </span>
                <span className="flex-1 truncate">{t.tabs[k]}</span>
                {tab === k ? <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white/70" /> : null}
              </button>
            )}
          </Fragment>
        ))}
      </nav>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[6.4rem] h-8 bg-gradient-to-t from-white to-transparent"
      />
      <div className="mt-auto border-t border-lavender/20 pt-3">
        <button
          type="button"
          onClick={logout}
          className="w-full rounded-xl px-3.5 py-2.5 text-left text-[13px] font-bold text-ink/60 transition-colors hover:bg-plum/5 hover:text-plum"
        >
          {t.logout}
        </button>
        <Link
          href={site.homeHref}
          className="group mt-1.5 flex items-center justify-center gap-2 rounded-xl bg-plum-deep px-4 py-2.5 text-center text-[13px] font-bold text-white transition-all hover:-translate-y-0.5"
        >
          {t.viewLive}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
        </Link>
      </div>
    </>
  );

  return (
    <div className="relative min-h-svh overflow-clip bg-paper lg:pl-64">
      <img src={site.flower} alt="" aria-hidden="true" draggable={false} loading="lazy" className="pointer-events-none fixed left-0 top-0 z-0 h-auto w-40 rotate-180 select-none opacity-40 [mask-image:radial-gradient(farthest-side_at_0%_0%,black_55%,transparent)] sm:w-56" />
      <img src={site.flower} alt="" aria-hidden="true" draggable={false} loading="lazy" className="pointer-events-none fixed right-0 top-0 z-0 h-auto w-40 -rotate-90 select-none opacity-40 [mask-image:radial-gradient(farthest-side_at_100%_0%,black_55%,transparent)] sm:w-56" />
      <img src={site.flower} alt="" aria-hidden="true" draggable={false} loading="lazy" className="pointer-events-none fixed bottom-0 left-0 z-0 h-auto w-40 rotate-90 select-none opacity-40 [mask-image:radial-gradient(farthest-side_at_0%_100%,black_55%,transparent)] sm:w-56" />
      <img src={site.flower} alt="" aria-hidden="true" draggable={false} loading="lazy" className="pointer-events-none fixed bottom-0 right-0 z-0 h-auto w-40 select-none opacity-40 [mask-image:radial-gradient(farthest-side_at_100%_100%,black_55%,transparent)] sm:w-56" />

      {/* Sidebar — desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-hidden border-r border-lavender/40 bg-gradient-to-b from-white/95 to-white/85 px-4 py-5 shadow-[10px_0_40px_-30px_rgba(51,11,69,0.45)] backdrop-blur lg:flex">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-lavender/20 via-orchid to-lavender/20" />
        {nav}
      </aside>

      {/* Top bar + drawer — mobile */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-lavender/40 bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <p className="font-tagline text-2xl font-bold text-plum">{t.title}</p>
        <button
          type="button"
          onClick={() => setDrawer(true)}
          aria-label={site.menuClosedLabel}
          aria-expanded={drawer}
          aria-controls="dash-drawer"
          className="inline-flex items-center gap-2 rounded-full bg-plum-deep px-5 py-2.5 text-sm font-bold text-white"
        >
          <span aria-hidden="true" className="flex flex-col gap-1">
            <span className="h-0.5 w-5 bg-lavender-soft" />
            <span className="h-0.5 w-5 bg-lavender-soft" />
            <span className="h-0.5 w-3.5 bg-lavender-soft" />
          </span>
          {site.menuClosedLabel}
        </button>
      </div>
      <div
        id="dash-drawer"
        aria-hidden={!drawer}
        className={`fixed inset-0 z-[70] transition-all duration-300 lg:hidden ${
          drawer ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div aria-hidden="true" className="absolute inset-0 bg-plum-deep/50" onClick={() => setDrawer(false)} />
        <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-paper px-5 py-6 shadow-2xl">
          <button
            type="button"
            onClick={() => setDrawer(false)}
            aria-label={t.logout}
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-lavender/60 text-2xl leading-none text-plum"
          >
            <span aria-hidden="true">×</span>
          </button>
          {nav}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {tab === "enquiries" ? (
          <div>
            <p className="text-sm font-medium text-ink/60">
              {rows.length} {t.showing}
            </p>
            {loading ? (
              <p className="mt-6 text-ink/60">{t.loading}</p>
            ) : rows.length === 0 ? (
              <p className="mt-6 rounded-2xl border border-lavender/40 bg-white p-6 text-center text-ink/70">
                {t.empty}
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-4">
                {rows.map((r) => {
                  const next = ORDER[(ORDER.indexOf(r.status) + 1) % ORDER.length];
                  return (
                    <li key={r.id} className="rounded-2xl border border-lavender/50 bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-tagline text-2xl font-bold text-ink">{r.name}</p>
                        <span className={pill + pillTone(r.status)}>{t.status[r.status] || r.status}</span>
                      </div>
                      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-[15px] text-ink/80 sm:grid-cols-2">
                        <div><dt className="sr-only">{site.form.phoneLabel}</dt><dd><a className="font-semibold text-orchid" href={`tel:${r.phone}`}>{r.phone}</a></dd></div>
                        <div><dt className="sr-only">{site.form.dateLabel}</dt><dd>{r.date}</dd></div>
                        <div><dt className="sr-only">{site.form.locationLabel}</dt><dd>{r.location}</dd></div>
                        <div><dt className="sr-only">{site.form.functionLabel}</dt><dd>{r.functionType}</dd></div>
                        {r.budget ? <div><dt className="sr-only">{site.form.budgetLabel}</dt><dd>{r.budget}</dd></div> : null}
                        {r.createdAt ? <div><dt className="sr-only">{t.received}</dt><dd className="text-ink/60">{new Date(r.createdAt).toLocaleString()}</dd></div> : null}
                      </dl>
                      <p className="mt-3 rounded-xl bg-mist px-4 py-3 text-[15px] leading-relaxed text-ink/85">
                        {r.requirement}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => advance(r)}
                          className="rounded-full bg-plum px-5 py-2 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
                        >
                          {t.next} {t.status[next]}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(r)}
                          className="rounded-full border border-lavender px-5 py-2 text-sm font-semibold text-plum transition-colors hover:border-orchid hover:bg-lavender/10"
                        >
                          {t.remove}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : tab === "email" ? (
          <EmailManager />
        ) : tab === "home-hero" ? (
          <HeroManager />
        ) : tab === "home-brand" ? (
          <BrandManager />
        ) : tab === "home-owner" ? (
          <OwnerManager />
        ) : tab === "home-steps" ? (
          <StepsManager />
        ) : tab === "home-work" ? (
          <WorkNote onGoServices={() => setTab("services")} />
        ) : tab === "home-testimonials" ? (
          <TestimonialsManager />
        ) : tab === "home-faq" ? (
          <FaqManager />
        ) : tab === "clients" ? (
          <ClientsManager />
        ) : tab === "services" ? (
          <ServicesManager />
        ) : tab === "seo" ? (
          <SeoManager />
        ) : tab === "about" ? (
          <AboutManager />
        ) : tab === "website" ? (
          <WebsiteTextManager />
        ) : tab === "settings" ? (
          <SettingsManager />
        ) : (
          <form onSubmit={saveAccount} className="max-w-md rounded-2xl border border-lavender/50 bg-white p-6">
            <p className="font-tagline text-3xl font-bold text-plum">{t.accountTitle}</p>
            <p className="mt-1 text-sm text-ink/70">{t.accountIntro}</p>
            {email ? (
              <p className="mt-3 rounded-xl bg-paper px-4 py-2.5 text-sm font-bold text-orchid">
                {email}
              </p>
            ) : null}
            <label htmlFor="acc-current" className="mb-1.5 mt-5 block text-sm font-bold text-ink">
              {site.adminLogin.passwordLabel} *
            </label>
            <input
              id="acc-current"
              type="password"
              autoComplete="current-password"
              required
              value={account.currentPassword}
              onChange={(e) => setAccount((a) => ({ ...a, currentPassword: e.target.value }))}
              suppressHydrationWarning
              className={inputCls}
            />
            <label htmlFor="acc-email" className="mb-1.5 mt-4 block text-sm font-bold text-ink">
              {t.newEmailLabel}
            </label>
            <input
              id="acc-email"
              type="email"
              autoComplete="email"
              value={account.newEmail}
              onChange={(e) => setAccount((a) => ({ ...a, newEmail: e.target.value }))}
              suppressHydrationWarning
              className={inputCls}
            />
            <label htmlFor="acc-new" className="mb-1.5 mt-4 block text-sm font-bold text-ink">
              {t.newPasswordLabel}
            </label>
            <input
              id="acc-new"
              type="password"
              autoComplete="new-password"
              value={account.newPassword}
              onChange={(e) => setAccount((a) => ({ ...a, newPassword: e.target.value }))}
              suppressHydrationWarning
              className={inputCls}
            />
            <button
              type="submit"
              className="mt-5 w-full rounded-full bg-plum-deep px-6 py-3 text-base font-bold text-white transition-transform hover:-translate-y-0.5"
            >
              {t.save}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
