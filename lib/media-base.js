// SERVER-ONLY: resolve the media delivery base for URL building.
// Dashboard -> Settings "URL endpoint" wins at runtime; NEXT_PUBLIC_MEDIA_URL
// is only a fallback for a fresh install where Settings is still empty.
import { getMediaSettings } from "./media-settings";

export async function getMediaBase() {
  const stored = await getMediaSettings();
  return (stored.urlEndpoint || process.env.NEXT_PUBLIC_MEDIA_URL || "").replace(/\/+$/, "");
}
