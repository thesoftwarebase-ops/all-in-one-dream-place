# All in One Dream Place

Next.js App Router site for All in One Dream Place, Chennai.
Tagline: "Your Celebration, Our Creation."

## Quick start

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill values.
3. `npm run dev` - http://localhost:3000
4. `npm run build` then `npm run start` to verify production.

## Adding a service (one-line change)

Edit the `services` array at the top of `data/site.js` and append one object:

```js
{ slug: "my-new-service", title: "My New Service", blurb: "One line.", icon: "gift", image: "/random.jpg", details: ["..."], whyUs: ["..."] },
```

Everything (home, services page, detail page + sitemap entry, work grid, footer) renders from `data/site.js` - the single source of truth.

## Media (fullstack)

Delivery (what visitors see): all media paths live in `data/site.js`.
URLs are built by `lib/media.js` from the URL endpoint saved in
Dashboard -> Settings, resolved at runtime: server components call
`getMediaBase()`, client components read `MediaBaseProvider` (refreshed
from `/api/media-base`, so a saved change applies without a rebuild).
`NEXT_PUBLIC_MEDIA_URL` is only the fallback for a fresh install before
Settings is saved.

Keep the folder `all-in-one-dream-place/videos/...` and `all-in-one-dream-place/images/...` identical in both places.

Management (uploads/deletes): `lib/imagekit.js` is server-only. It reads the
ImageKit credentials from **Dashboard -> Settings** (stored in MongoDB) and
falls back to `IMAGEKIT_PUBLIC_KEY` / `IMAGEKIT_PRIVATE_KEY` /
`IMAGEKIT_URL_ENDPOINT` in env (never `NEXT_PUBLIC_` on the private key,
never committed - `.env.local` is gitignored). The dashboard panel is the
place to rotate keys; env keeps a fresh deploy working before anyone logs in.
The private key is masked in the admin API; clearing the saved keys in
Settings falls back to env.

- `POST /api/media/sign` with `{ folder }` returns ImageKit client-side
  upload auth (`publicKey`, `token`, `expire`, `signature`, `uploadUrl`);
  post `file`, `fileName`, `folder` + those params to `uploadUrl`.
  Folders are locked inside `all-in-one-dream-place/`.
- Set `UPLOAD_TOKEN` env to gate the endpoint with an `x-upload-token` header.
- Server-side uploads (`POST /api/admin/media`, admin only) convert every
  photo to WebP and push it to ImageKit; `DELETE /api/admin/media` removes
  the asset by its stored path.
- Coolify swap: reimplement `signUpload()` / `deleteAsset()` in
  `lib/imagekit.js` against your self-hosted server + point
  `NEXT_PUBLIC_MEDIA_URL` at it. Components don't change.
- Switching providers: stored paths are relative, so after changing the
  URL endpoint (Settings) or `NEXT_PUBLIC_MEDIA_URL`, re-upload old photos
  from the dashboard so the files exist at the new base (legacy
  `res.cloudinary.com` is still allowed in `next.config.mjs` until that
  migration is done).
- One-time Cloudinary -> ImageKit migration: save the ImageKit keys in
  Dashboard -> Settings first, then run `npm run migrate:media -- --dry-run`
  to list what would move, and `npm run migrate:media` to copy every asset
  under `all-in-one-dream-place/` into ImageKit with the same folder and
  filename. Already-copied files are skipped and nothing is deleted from
  Cloudinary. When it reports complete, production picks the URL endpoint up
  from Settings on the next revalidation — no env var or rebuild needed.

## Enquiry email (Web3Forms)

Dashboard -> Email: paste the free access key created with the client's
inbox at https://web3forms.com, Save, then "Send test email". While a
key is on file, every enquiry is emailed automatically. Submissions go
from the visitor's browser (Web3Forms' edge accepts browser traffic
only on the free plan); the server just stores the key and composes
the payloads - the key is public-grade by Web3Forms design: it can
only send INTO that inbox, nothing more. Email failures never lose an
enquiry - the dashboard always keeps it. Key preview is masked in the
admin API.

The same Email tab also stores the business Gmail address: it shows up
as a Gmail row (mailto link) in the Enquiry page's contact panel, and
an empty value hides the row.

## Replace placeholders

- Logo: `public/logo.jpg` (+ `app/icon.jpg` favicon copy). Already using the real logo.
- `data/site.js` - `hero` + `work` entries marked PLACEHOLDER.
- Footer - `BUSINESS-HOURS-PLACEHOLDER` block (business hours to be added later).

## Coolify

- Same env vars as `.env.example`.
- Keep Atlas, or add a Coolify MongoDB service and point `MONGODB_URI` at it.
- `nixpacks.toml` handles build/start. No Dockerfile.
- For self-hosted media, attach a persistent volume and set `NEXT_PUBLIC_MEDIA_URL` to that host.
