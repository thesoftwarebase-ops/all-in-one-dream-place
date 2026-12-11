# Client Modifications — Planning

> Status: **IMPLEMENTED in the local build** — pending production deploy + client review.
> Original requirements, confirmed decisions and the implementation plan are captured below.

## Home Page (public) — 5 sections only

Final structure: the home page must contain only these 5 things.

1. **Hero section** — no changes. Do not touch.
2. **Our Services** — changes required:
   - Right now there are 9 services. The home page must not filter by featured / not-featured — all 9 services must always be shown.
   - **Mobile UX must be completely changed**: users should not scroll up and down through the service cards. On mobile, all 9 services must be displayed as small boxes, each box containing an image. Tapping a box opens that service's **individual page** (normal navigation — no popups/modals anywhere).
   - The services data model needs a drastic change — client will record the details later. Do not implement before that.
   - Each service card carries an **Add to cart** option — see the pseudo e-commerce / cart flow section below.
3. **Small note** — confirmed: this is the current **Brand Intro** block. No changes.
4. **Owner section (new)** — an image of the owner on the left side, with a description on the right side. Similar layout concept to the section on the About page, but this is a different section with different content.
5. **Testimonials** — already present. No changes.

### Untouched existing content (confirmed)

- **FAQ section** — stays on the home page. Do not touch.
- **Closing CTA band** — stays. Do not touch.

### Explicitly out of scope for now

- **How It Works** — currently commented out by the user. Do not touch.
- **Our Work / WorkGrid** — currently commented out by the user. Do not touch.

### Open points to confirm later

- Desktop layout of the Services section: only the mobile UX was specified; confirm whether desktop keeps the current card grid.
- Owner section content: will need fields/data source (likely dashboard-managed) — to be planned together with the admin CRUD work.

## Services — pseudo e-commerce / cart flow (confirmed decisions)

The application must act like a **pseudo e-commerce** — selections only, **no payment details at all**.

- **Add to cart on every service card** and on every **subtopic card** (each service will have 4–5 subtopics, per the services model to be recorded).
- A service **with** subtopics: both the **service itself** and its **subtopics** can be added — selected together at the same time, based on the user's choice.
- A service **without** subtopics: Add to cart applies to the service alone.
- **Cart persistence: localStorage** (survives refresh).
- The **navbar cart icon shows the live selected count**, updating as items are added.
- Clicking the cart opens an **Order page**.
- **Order page fields:** name, phone number, date of event, location (plus the selected items list).
- On **Confirm**, the order is **sent to the owner's WhatsApp number** (already configured for the site).

## Services model — proposed draft (based on the client's description; correct if anything is off)

### Service
- Card image (used in the home 9-box grid and the services page)
- Title
- Short line (blurb)
- Feature lines (`details` — existing)
- Why-book points (`whyUs` — existing)
- Photo gallery (existing, kept)
- Client photos (existing, kept — Clients page stays as is)
- **Subtopics: 0–5 per service**, each with:
  - Image
  - Title
  - Short description
  - Add to cart (same as service cards)

### Cart rules
- A service **with** subtopics: the service card and each subtopic card can each be added independently.
- A service **without** subtopics: the service card adds the service itself.
- Cart lines identify either `service` or `service + subtopic` (each subtopic needs a stable id).

### Mobile services UX (home)
- All 9 services as small image boxes, no vertical card scrolling.
- Tap a box → navigates to the **individual service page** (no popups/modals). That page contains the service content, subtopic cards with Add to cart, and its own Add to cart.
- Cart icon lives in the navbar with a live count.

### Admin CRUD (complete)
- Services: create / edit / delete / reorder.
- Subtopics: create / edit / delete (per service), image upload each.
- All existing service fields editable; deletions clean up ImageKit assets.
- Owner section on home: full CRUD too (image, heading, description).

### Assumptions to confirm (correct me if wrong)
- No price field shown anywhere (pseudo e-commerce is selection-only).
- Subtopics do not get their own pages — they exist as cards on the individual service page.
- The existing 9 services and their photos are kept and edited into the new model (not rebuilt from scratch).

## Second public page: Services (`/services`)

Confirmed as the second public page to receive UI/UX + core functionality modifications.

### Mobile UX — extreme, no vertical product scrolling

- Users must **not scroll up and down to view the products**.
- All service cards must be visible in a compact layout (same extreme pattern as the home services grid).
- Every service card carries an **Add to cart** option.

### Card interaction

- Tapping a service card navigates to the **individual service page** (no popups/modals).
- The service page contains the service's content, its **subtopic cards** (images + their own **Add to cart**), and the service's own Add to cart.

### Notes

- Desktop layout: only mobile was specified as "extreme"; desktop keeps the current card grid unless corrected.
- Same cart, order page, and WhatsApp confirm flow as the home page.

## Services: existing vs requested — gap analysis

| # | Requested | What exists today | Gap / change needed |
|---|-----------|-------------------|---------------------|
| 1 | Home shows **all 9 services** (no featured filter) | Home renders only the 6 slugs in `featuredServices` (`Services.jsx` `featuredOnly`); the admin **Featured** tab controls them | Render all services on home; the Featured tab becomes redundant on home (decide: remove or repurpose) |
| 2 | Mobile: **9 small image boxes, no vertical scrolling**; tap → **individual service page** (no popup) | Mobile renders 1-column vertical `ServiceCard`s that navigate to `/services/[slug]` | New mobile-only compact grid; existing pages stay as the destination; desktop grid unchanged (assumed) |
| 3 | **Subtopics** (4–5 per service: image, title, description) | No subtopics anywhere in the model, validation, admin, or UI | Add `subtopics[]` to the service model + `content.js` validation + admin editor with image upload per subtopic |
| 4 | **Add to cart** on service cards and subtopic cards; service itself addable even when it has subtopics | No cart at all | Cart state layer (localStorage) + buttons on cards and on the individual service page |
| 5 | **Navbar cart icon with live count** | Navbar has no cart | Cart icon + count badge in desktop nav and mobile menu, linking to the Order page |
| 6 | **Order page** (name, phone, date, location + items) → **Confirm → WhatsApp** to owner | `/enquire` exists (form → MongoDB + Web3Forms email + WhatsApp fallback); no order page | New `/order` route reusing existing form styles + WhatsApp message builder using the configured number |
| 7 | **Complete CRUD** for the two pages' content | Services CRUD exists (create/edit/delete, main image, gallery, client photos, ImageKit cleanup). No subtopics. No reorder. Featured tab exists. Owner section has no editor (AboutManager is the About page) | Subtopic CRUD (nested, full), owner-section CRUD (Home tab), optional reorder; featured tab decision |
| 8 | Keep existing 9 services + photos, move into new model | 9 services with images live in MongoDB/ImageKit | Model change is additive (`subtopics: []` default) — existing content survives; nothing rebuilt |
| 9 | Tapping a card opens the **individual service page** — no popups | Full `/services/[slug]` pages already exist (SEO + sitemap) | No page-route gap; add subtopics + Add to cart to those pages |

### Decisions (confirmed)

- **Featured tab: removed.** Home shows all 9 services; the featured-services concept is dropped from the home page and admin. (The separate "Our Work" featured gallery shots are untouched — that section is commented out and out of scope.)
- **Orders: WhatsApp only.** Confirmed orders are not saved to the database/dashboard — they go straight to the owner's WhatsApp.

## Admin panel — full CRUD

CRUD must be **completely done** for the content behind both public pages (create / read / update / delete for every entity — services, subtopics, owner section, and anything else introduced by these changes).

---

# Implementation Plan (proposed — awaiting approval)

## A. Data model changes

### A1. Service (extends the existing model — additive, nothing rebuilt)
Existing fields kept: `slug`, `title`, `blurb`, `icon`, `image`, `details[]`, `whyUs[]`, `gallery[]`, `clients[]`.

Added fields:
- `subtopics[]` (0–5 per service), each:
  - `id` — stable slug-style id generated on create (used as the cart line key)
  - `title`
  - `text` — short description
  - `image` — ImageKit path (uploaded via the existing admin media route)
- Services become reorderable (array order = display order).

Removed concept: **featured services** (home no longer filters; admin tab removed). `gallery[].featured` for Our Work is untouched (section out of scope).

### A2. Owner section (new home content block)
Stored as a new CMS key `homeOwner`:
- `heading`
- `text`
- `image` (owner photo, ImageKit)
Validation and defaults added to `lib/content.js` (+ seed in `data/site.js`).

## B. Public UI changes

### B1. Home (`/`)
- **Our Services**: render **all 9** services (drop `featuredOnly` filtering). New **mobile compact grid**: 3×3 square image boxes fitting the viewport (no up/down scrolling to see all products). Desktop keeps the current card grid.
- **Service cards**: image + title + **Add to cart** button (button is a separate action; card itself still navigates to the service page).
- **Owner section (new)**: image left, description right — About-page styling family but its own section, placed as the 4th block (between Brand Intro and Testimonials per the 5-section list).
- Untouched: Hero, Brand Intro, Testimonials, FAQ, closing CTA. How It Works + WorkGrid left exactly as they are (client marked them commented/out of scope).

### B2. Services page (`/services`)
- Mobile: compact card layout (same extreme pattern) — all cards visible without vertical product scrolling.
- Every card: **Add to cart**.
- Tapping a card → navigates to the **individual service page** (no popups anywhere). Desktop layout unchanged.

### B3. Individual service page (`/services/[slug]`)
- Keeps all current content + SEO/metadata.
- Adds **subtopic cards** (image, title, short description, **Add to cart** each).
- Adds **Add to cart** for the service itself (services with subtopics can still be added on their own).
- Existing gallery/showcase stays.

## C. Cart architecture
- New client `CartProvider` (React context) mounted in `app/(site)/layout.jsx`; state persisted to **localStorage** (versioned key), hydration-safe.
- Line identity: `service:<slug>` or `subtopic:<serviceSlug>:<subtopicId>`.
- **Default behavior (confirm):** each item toggles add/remove (one of each, no quantities); cart badge = number of selected lines. If quantities are wanted later, the model supports adding a `qty` field.
- **Navbar**: cart icon + live count badge in the main bar (desktop + mobile) → links to `/order`. Cart count updates instantly from context.
- Cart is client-only — nothing stored server-side.

## D. Order page (`/order`)
- New public route under the `(site)` layout (navbar/footer included).
- Shows selected items (name, service/subtopic label, remove button) + **fields: name, phone, date of event, location** (same validation/format as the inquiry form).
- **Confirm** builds a WhatsApp message and opens `wa.me/<owner number>`:
  - Items list (service / subtopic)
  - Name, phone, date, location
- Order is **not saved** anywhere (WhatsApp only). After opening WhatsApp: show a success state and clear the cart.
- Empty-cart state links back to services.

## E. Admin (dashboard) — complete CRUD
- **Services tab (extended)**:
  - Service create / edit / delete / reorder (up/down).
  - Subtopics: create / edit / delete per service (max 5), image upload each (folder `all-in-one-dream-place/services/subtopics`), cleanup of ImageKit assets on delete.
  - Existing fields unchanged (main image, gallery, client photos).
- **Featured tab**: removed (tab, manager, `featuredServices` plumbing). Home reads all services.
- **Home → Owner Section tab (new)**: edit heading, text, image; save through the content API.
- APIs: existing `/api/admin/services` extended (validation in `lib/content.js`); `homeOwner` added to the content keys. No other API changes.
- Deleting a service removes its subtopic images from ImageKit too.

## F. Files touched (estimate)
- `data/site.js` (defaults, dashboard strings, homeOwner seed)
- `lib/content.js` (subtopics validation, homeOwner key, featured removal)
- `lib/whatsapp.js` (order message builder)
- `components/home/Services.jsx` (all services + mobile grid)
- `components/ui/ServiceCard.jsx` (compact mobile variant + Add to cart)
- `components/home/OwnerSection.jsx` (**new**)
- `components/cart/CartProvider.jsx`, `AddToCartButton.jsx` (**new**)
- `components/layout/Navbar.jsx` (cart icon + badge)
- `app/(site)/layout.jsx` (mount provider)
- `app/(site)/page.jsx` (owner section; services config)
- `app/(site)/services/page.jsx` (mobile compact grid)
- `app/(site)/services/[slug]/page.jsx` (subtopics + add to cart)
- `app/(site)/order/page.jsx` (**new**)
- `components/admin/ServicesManager.jsx` (subtopic editor, reorder)
- `components/admin/HomeManagers.jsx` (remove FeaturedManager; add OwnerManager)
- `components/admin/DashboardPanel.jsx` (tab wiring)
- `app/api/admin/services/route.js` (unchanged shape; validation handled upstream)

## G. Phases & effort
| Phase | Work | Estimate |
|---|---|---|
| 1 | Data model + validation + admin CRUD (subtopics, owner, reorder, featured removal) | 2–3 days |
| 2 | Cart provider + navbar badge + add-to-cart buttons | 1–2 days |
| 3 | Order page + WhatsApp confirm + cart clearing | 1 day |
| 4 | Home mobile grid + owner section + /services mobile grid + service page subtopics | 2 days |
| 5 | QA: gates, build, cart e2e, ImageKit upload/delete, deploy + production verify | 1 day |

**Total: ~7–9 dev days.**

## H. Risks & mitigations
- **"No-scroll" mobile grid** must still be legible at 320px width → 3×3 square tiles, 2-line truncated labels, large tap targets.
- **Existing content survives**: `subtopics` defaults to `[]`; no destructive migration. Take a production DB backup before deploy.
- **SEO**: service pages stay; no URL changes; subtopics live inside the page.
- **ISR 60s**: admin edits appear within a minute (existing behavior).
- **Cart hydration**: provider reads localStorage in an effect; SSR-safe.
- **Featured removal**: ensure no component still imports `featuredServices`; the Our Work gallery's `featured` flags stay untouched.
- **ImageKit**: subtopic images under the locked folder; deleting service/subtopic cleans assets.

## I. Open micro-decisions (defaults proposed — veto if wrong)
1. Cart lines: one per item, button toggles add/remove (no +/− quantity).
2. After Confirm (WhatsApp opens): cart clears automatically.
3. Cart icon placement: main navbar bar, right of the Enquire button (desktop) and visible on mobile too.
4. Desktop keeps the existing service card grid (only mobile changes).
5. Subtopic count: max 5 per service; no price shown anywhere.

---

# Bilingual Website — English ↔ Tamil (plan — confirmed)

> Status: **IMPLEMENTED in the local build** — pending production deploy + Tamil copy review. Same-URL English/Tamil switch confirmed, plus a **Website text** dashboard tab for every remaining label. The dashboard stays in English, with Tamil boxes beside each editable text field.

## Confirmed behaviour

- One switch in the navbar changes the **whole public site**: navigation, home, services, individual services and subtopics, clients, about, FAQs, forms, cart, order page, validation messages, WhatsApp messages, page metadata and footer.
- **English is the default.** The visitor's choice is remembered on their device (and in a cookie, so the server can render the chosen language on first load).
- **English stays required; Tamil is optional.** Any Tamil box left empty falls back to the English text, so the site never shows a blank line.
- **No separate Tamil routes.** Every page keeps its current address; the switch changes the text in place on the same page. There are no `/ta/...` URLs.
- **All public wording becomes dashboard-editable.** Menus, buttons, form labels/errors, section headings, footer headings, SEO text and the WhatsApp greeting get a new **Website text** tab with English + Tamil boxes.
- Existing lavender/white theme, gold logo, photo carousel and all current English copy stay as they are.

## Data model — text twins in the same record

Each text value gets a Tamil twin in the same record. Media, links, flags and ordering stay shared.

| Area | Existing English fields | Tamil fields added |
|---|---|---|
| Services | `title`, `tileLabel`, `blurb`, `details[]`, `whyUs[]` | `titleTa`, `tileLabelTa`, `blurbTa`, `detailsTa[]`, `whyUsTa[]` |
| Subtopics | `title`, `text` | `titleTa`, `textTa` |
| Service / client photos | `gallery[].caption`, `clients[].caption`, `clients[].text` | `captionTa`, `textTa` (same pairing) |
| Hero | `slides[].alt`, `note` | `altTa`, `noteTa` |
| Brand intro | `heading`, `text` | `headingTa`, `textTa` |
| Owner section | `heading`, `text` | `headingTa`, `textTa` |
| How It Works steps | `title`, `text`, `rich[].t`, `points[]` | `titleTa`, `textTa`, `richTa[].t`, `pointsTa[]` |
| FAQs | `q`, `a` | `qTa`, `aTa` |
| About Us | `heading`, `intro`, `ownerRole`, `lede`, `paragraphs[]` | `headingTa`, `introTa`, `ownerRoleTa`, `ledeTa`, `paragraphsTa[]` |
| Testimonials | photos only, no quote text | no record text; section labels and photo alt are handled in Website text |

**Shared, never duplicated:** `slug`, image paths, links/hrefs, visibility and featured flags, display order, step numbers/illustrations/rich-line styles, Instagram handles, photo dimensions.

- **No data migration is needed.** English records stay valid; missing Tamil fields simply fall back.
- **Tamil seed copy:** new draft file `data/site-ta.js` holds the first Tamil wording (`servicesTa`, `contentTa`, `heroTa`, `uiTa`, `waOrder`), merged into the defaults at read time. The owner can correct every line in the dashboard; once saved, the database wins.

### Website text — labels that were code-only

The strings that currently live only in `data/site.js` become one new CMS key, `uiText`:

- Flat list of stable ids, grouped in the dashboard: `nav.services`, `form.nameLabel`, `form.errors.phone`, `footer.visitTitle`, `meta.title`, `waMsg.name`, `whatsappGreeting`, and so on.
- Each entry stores `{ en, ta }`. English defaults come from `data/site.js`; Tamil drafts come from `data/site-ta.js`.
- A manifest defines every id, its group and its English label. The validator accepts only known ids, ignores unknown ones and caps each value to a sensible length.
- Missing or empty values fall back to English. New ids can be added later without a data migration.
- The admin UI itself (dashboard labels, buttons, errors) stays English and is **not** part of `uiText`.

## Dashboard changes

- Every existing text input/textarea gets a second field directly below it, labelled **Tamil (optional)**.
- New **Website text** tab (after About, before Settings): grouped rows — Navigation, Buttons, Home & sections, Forms, Cart & Order, WhatsApp, Footer, SEO, Accessibility — each with an English box and a Tamil box. A search filter keeps the longer list manageable.
- English validation stays as today; an empty Tamil box never blocks a save.
- Parallel lists (`details`, `whyUs`, `paragraphs`, `points`, FAQ rows, slides) keep each row paired — adding or removing a row does both languages together.
- Replacing a photo keeps its `captionTa` / `textTa`.
- One Save button per manager; the new **Website text** tab is the only additional screen.
- All dashboard labels, buttons and error messages stay in English.

## Safety — the biggest risk

`cleanService` and `cleanContent` rebuild each record field by field. Any field they do not explicitly name is silently dropped — so an ordinary English save would **erase the Tamil fields** unless every `*Ta` field is added to the validators.

Required checks before shipping:

1. Save English only → existing Tamil values survive.
2. Save Tamil → English values survive.
3. Round-trip all 9 services, every content key and the About/Home managers.
4. Website text: save English-only → Tamil survives; unknown ids are rejected; empty values fall back.

The public site reads through one helper (for example `pick(en, ta)`): show Tamil when the language is Tamil **and** the Tamil value is non-empty; otherwise show English. The same helper covers both dashboard records and `uiText`.

## Frontend details

- **Language switch:** desktop navbar (EN / தமிழ்) and inside the mobile menu. Changing it updates the page and remembers the choice.
- **Server rendering:** store the choice in a cookie as well as localStorage, so the first paint is already in the right language (localStorage alone causes a flash of English).
- **Metadata:** page title/description follow the visitor's chosen language through the cookie. Search engines and shared links continue to see the existing English URL and English metadata — no duplicate pages, `hreflang` or sitemap changes.
- **Fonts:** import the full Fontsource `400/500/600/700.css` files (they include the Tamil unicode-range subsets). Do **not** import the standalone `tamil-*.css` files — they omit `unicode-range` and would take over Latin text. Load the same subsets in the admin layout for the new Tamil inputs.
- **WhatsApp:** greeting and field labels follow the selected language; the number and message structure do not change.
- **Validation and forms:** all public labels, placeholders, hints, errors and success messages need Tamil twins, with the existing English rules unchanged.

## Decision confirmed — same URL, no separate Tamil routes

The client confirmed there will be **no `/ta/...` routes**. Every page keeps its current address; the navbar switch changes the language in place.

- No new routes, no duplicate pages, no sitemap or `hreflang` work.
- The choice is remembered per visitor (cookie + localStorage) and applied on their next visit.
- A link shared with someone else opens in the default English; the recipient can switch with one tap.
- Search engines continue to see the existing English URLs and English metadata. Tamil text is not separately indexed — accepted with the same-URL decision.
- Switching updates the page in place without navigation or a reload; metadata and the `lang` attribute update client-side, and the cookie keeps the next load consistent.

## Decision confirmed — Website text tab (Option B)

The client chose **Option B**: every public string is editable from the dashboard, not just the content that already had fields.

- New top-level **Website text** tab, grouped by area and searchable.
- English + Tamil side by side for menus, buttons, form labels and errors, section headings, footer, SEO metadata and WhatsApp messages.
- **No public string stays locked in code** — the owner can correct any wording without a developer.
- English defaults remain in `data/site.js` as the fallback; once the owner saves, the database wins.

## Phases & effort

| Phase | Work | Estimate |
|---|---|---|
| 1 | Data model, Tamil seed copy, defaults and validator safety | 1–1.5 days |
| 2 | Dashboard Tamil boxes in every manager + Website text tab | 2 days |
| 3 | Language switch, cookie, in-place metadata, no new routes | 1 day |
| 4 | Public wiring for Website text, forms/validation, cart/order, WhatsApp, fonts | 1–1.5 days |
| 5 | QA: build, bilingual round-trip, mobile overflow, production content check | 1 day |

**Total: ~6–7.5 dev days.**

## Risks & mitigations

- **Validator stripping (highest risk):** add every `*Ta` field and the `uiText` validator to `cleanService` / `cleanContent` and test both save directions before any deploy.
- **Paired lists drift:** a Tamil row without its English row (or the reverse) must be impossible — add/remove them together in the managers.
- **Website text list is long:** group it and keep the search filter; stable ids ensure saved wording never loses its place.
- **Tamil is longer than English:** test buttons, cards and headings at 320px; allow wrapping rather than truncating.
- **Font subsets:** use the combined Fontsource files only; verify Tamil and Latin render together on public and admin pages.
- **SEO under one URL:** Tamil is not separately indexed by design. Keep English as the canonical version and make the switch easy to find.
- **Production content differs from code:** existing database records will show English until Tamil is filled in; the seed Tamil covers code defaults only.
- **No deploy:** nothing is committed, pushed or deployed until the client approves the Tamil wording.

---

# Implementation status — local build

## What is now working

- **Same-URL switch:** `components/language/LanguageToggle.jsx` writes the `aidp-lang` cookie and calls `router.refresh()`. The page stays on the same URL; no `/ta` routes.
- **Remembered choice:** `lib/public-site.js` reads the cookie server-side, so the first paint is already English or Tamil. The language toggle updates `<html lang>` and refreshes the server tree.
- **Fallback:** `lib/i18n.js` (`pick`, `pickList`, `richList`) always returns English when the Tamil value is empty. Public reads never auto-fill Tamil; clearing a Tamil box restores English.
- **Tamil drafts:** `data/site-ta.js` holds `servicesTa`, `contentTa`, `heroTa`, `uiTa` and the bilingual order template. Admin GETs merge drafts into empty Tamil boxes (`withServiceDrafts`, `withContentDrafts`, `heroDefaults`), but public reads do not.
- **Bilingual records:** every editable text field now has a Tamil twin in the same record — services, subtopics, photo captions/descriptions, hero note, brand, owner, steps, FAQs, about and footer labels. Links, media, slugs, visibility and ordering stay shared.
- **Website text tab:** `components/admin/WebsiteTextManager.jsx` (dashboard → **Website text**) edits every code-level public string grouped by area with English + Tamil boxes, search and one save. Stored under the `uiText` CMS key; English defaults continue to come from `data/site.js`.
- **Dashboard UI stays English:** only the public site switches. The new `components/admin/Bilingual.jsx` helpers keep the Tamil fields visually distinct and optional.
- **Public coverage:** navbar, mobile menu, footer, loader, home hero/brand/owner/services/FAQs/testimonials, services list and detail pages, client pages and gallery lightbox, about, enquiry form, cart sheet, order page, floating cart, WhatsApp enquiry/order messages, metadata and accessibility labels.
- **Responsive Tamil layout:** the navbar switches to the hamburger below `lg` (1024px) because the Tamil link labels no longer fit at tablet widths. From `lg`, the full links use a tighter gap and the CTA tightens below `xl`. Tamil hero headings use `text-4xl sm:text-6xl`; English keeps `text-5xl sm:text-7xl`.
- **Long Tamil words:** `app/(site)/layout.jsx` renders a `data-lang={lang}` wrapper and `app/globals.css` sets `overflow-wrap: anywhere` for Tamil, so compound labels wrap inside the screen instead of widening the page. The compact cart buttons use the shorter `சேர்` / `சேர்த்தது`.
- **WhatsApp spacing:** the order builder inserts the separator space before `waOrder.fullService`, so a trimmed Tamil template still reads cleanly as “ … — முழு சேவை …”.
- **Fonts:** `app/layout.jsx` imports the full `@fontsource/hind-madurai/400–700.css` files (Tamil + Latin unicode ranges). The standalone `tamil-*.css` files remain unused.
- **Paired lists:** services, subtopics, gallery/client photos, FAQs, about paragraphs, steps and rich text add/remove English and Tamil rows together. `cleanService` / `cleanContent` rebuild every `*Ta` field, so an English-only save cannot erase Tamil.
- **Empty English safety:** saving the Website text tab with an empty English box falls back to the `data/site.js` default instead of blanking the public label.

## Files added / changed for this feature

- Added: `data/site-ta.js`, `lib/i18n.js`, `lib/ui-catalog.js`, `lib/public-site.js`, `components/language/LanguageProvider.jsx`, `components/language/LanguageToggle.jsx`, `components/admin/Bilingual.jsx`, `components/admin/WebsiteTextManager.jsx`, `app/api/admin/website-text/route.js`.
- Extended: `lib/content.js` (Tamil validators, draft merging, `uiText`, admin getters), `lib/whatsapp.js` (localized enquiry/order messages and the order separator fix), `data/site.js` (`waOrder`, language labels, Website text labels), `app/(site)/layout.jsx` (cookie language, provider, localized chrome, `data-lang` wrapper), `app/globals.css` (Tamil long-word wrapping), `app/(site)/page.jsx` (absolute localized home title), `components/layout/Navbar.jsx` (1024px nav breakpoint), `components/home/Hero.jsx` (Tamil heading size), `app/layout.jsx` (Tamil font subsets, language-safe `<html>`), all public page/component files listed above, and the dashboard managers.
- Audit scripts were updated for the new bilingual architecture: `scripts/full-check.cjs` (new client components), `scripts/hydrate-check.cjs` (cookie/`<html lang>` effects and the `(site)` Suspense boundary) and `scripts/truth-check.cjs` (`site-ta.js` is the only additional data module; UI may read the server-localized config or language context).

## Verification

- `npm run build` passes (Next.js 16.5.1, Turbopack).
- `node scripts/full-check.cjs` — clean.
- `node scripts/hydrate-check.cjs` — clean.
- `node scripts/truth-check.cjs` — clean.
- Public routes render server-side in Tamil with the `aidp-lang=ta` cookie and fall back to English without it. The document shell still starts as `<html lang="en">`; the pre-hydration script and `LanguageProvider` set it to `ta`, while the server-rendered `data-lang="ta"` wrapper supplies the Tamil wrapping rules before hydration.
- Dynamic service/client/about metadata uses the database Tamil when present. Production records currently have no Tamil, so those titles/descriptions fall back to English until the owner saves them from the dashboard.
- Admin reads were verified read-only against production with a locally signed JWT: `website-text` (12 groups plus Tamil drafts), `services` (9, with Tamil title/blurb/details), and the `about`, `brand`, `faq`, `homeOwner`, `steps` and `hero` GETs. No PUT/save was sent and no production content was changed.
- Browser test (headless Chrome over CDP): the EN → தமிழ் → EN switch changes the title, body and `<html lang>`, writes the `aidp-lang` cookie, refreshes in place and keeps the same URL; the choice persists across reload.
- Tamil order flow: a seeded cart and completed form produced a WhatsApp URL whose greeting, field labels, service/subtopic titles, Tamil date and closing text were all checked.
- Enquiry fallback: an isolated `next start` on port 3011 with an unreachable MongoDB (not production) returned the 503 Tamil error and a Tamil WhatsApp fallback containing every submitted field.
- Layout audit at 320, 768, 1024 and 1280px: no page-level horizontal overflow; the nav fits at 1024/1280 and collapses to the hamburger below 1024. The only remaining “overflow” entries are the intentionally scrolling testimonial slides and the `sr-only` skip link.
- The dashboard save round-trip is covered by the validator/code-path audit (English-only saves preserve Tamil, Tamil saves preserve English, empty Tamil falls back). No production write was performed.

## Remaining before production

- Fill/correct Tamil copy from the dashboard for production database records (the seed covers code defaults; existing DB English content shows English until translated).
- Owner should spot-check the Tamil wording and the 320px layout on a real phone before approval.
- The dormant `HowItWorks`, `WorkGrid` and `ShowcaseSlider` components still read the static English seed; they are not rendered on any public route. If either section is re-enabled, localize it through the same helpers first.
- No commit, push or deploy has been made.
