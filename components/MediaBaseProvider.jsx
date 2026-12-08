"use client";

import { createContext, useContext, useEffect, useState } from "react";

// Holds the media delivery base (Dashboard -> Settings URL endpoint).
// Server-rendered pages get the current value through layout; the client
// refreshes it from /api/media-base after mount, so changes saved in
// Settings apply without a rebuild. SettingsManager also dispatches
// "media-base-changed" right after a save for an instant update.
const MediaBaseContext = createContext("");

export default function MediaBaseProvider({ initial = "", children }) {
  const [base, setBase] = useState(initial);

  useEffect(() => {
    let live = true;
    fetch("/api/media-base")
      .then((res) => res.json().catch(() => ({})))
      .then((data) => {
        if (live && data.ok && typeof data.urlEndpoint === "string") setBase(data.urlEndpoint);
      })
      .catch(() => {});
    const onChange = (e) => setBase(String(e.detail || ""));
    window.addEventListener("media-base-changed", onChange);
    return () => {
      live = false;
      window.removeEventListener("media-base-changed", onChange);
    };
  }, []);

  return <MediaBaseContext.Provider value={base}>{children}</MediaBaseContext.Provider>;
}

export function useMediaBase() {
  return useContext(MediaBaseContext);
}
