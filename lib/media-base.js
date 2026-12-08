// SERVER-ONLY: resolve the media delivery base for URL building.
// Dashboard -> Settings "URL endpoint" wins at runtime; NEXT_PUBLIC_MEDIA_URL
// is only a fallback for a fresh install where Settings is still empty.
// React cache() dedupes the lookup across all components in one render pass
// (e.g. every ServiceCard on a page), so it is one Mongo read per request.
import { cache } from "react";
import { getMediaSettings } from "./media-settings";

export const getMediaBase = cache(async () => {
  const stored = await getMediaSettings();
  return (stored.urlEndpoint || process.env.NEXT_PUBLIC_MEDIA_URL || "").replace(/\/+$/, "");
});
