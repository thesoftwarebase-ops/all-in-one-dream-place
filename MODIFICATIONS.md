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
