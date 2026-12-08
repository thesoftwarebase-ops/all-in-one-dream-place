import { getMediaBase } from "@/lib/media-base";

// Public media delivery base for client components (image URLs are public
// by nature). Always read live from Dashboard -> Settings, never cached.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const urlEndpoint = await getMediaBase();
    return Response.json({ ok: true, urlEndpoint }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false, urlEndpoint: "" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
