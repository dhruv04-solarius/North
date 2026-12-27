# North

> "Everything an Editor Needs." — Learn, Sell, Buy, Showcase.
>
> Formerly developed as CineVault and then Moth; renamed to **North** in Phase 29.

## Overview

North is a full-stack platform where video editors buy and sell assets, take courses, share work and get hired.

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, Tailwind CSS |
| Backend | Node.js, Express REST API |
| Database | PostgreSQL with SQL migrations |
| Auth | Better Auth |
| Media | Cloudinary signed image uploads |

## Project structure

```
north/
├── backend/src/
│   ├── config/        database and auth setup
│   ├── routes/        URL definitions
│   ├── controllers/   request handling and queries
│   ├── middleware/    authentication and roles
│   ├── db/            migrations and seed data
│   └── utils/
└── frontend/src/
    ├── app/           pages (Next.js App Router)
    ├── components/    reusable UI, grouped by feature
    ├── context/       auth and theme state
    ├── hooks/
    └── lib/           API client and helpers
```

Payments are in demo mode. From the `north` folder, `npm run setup` installs both apps.

## Quick Start

### Prerequisites
- Node.js 18+  
- PostgreSQL database (Supabase free tier: https://supabase.com)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Set DATABASE_URL to your Supabase connection string
node src/db/migrate.js   # Run all 17 migrations
node src/db/seed.js      # Optional — adds free starter content so the store isn't empty (see below)
npm run dev              # Starts on http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev              # Starts on http://localhost:3000
```

---

## Pages Built

| Route | Description |
|-------|-------------|
| `/` | Homepage — hero, featured products, sell CTA |
| `/explore` | Marketplace — search, filter, categories |
| `/products/[slug]` | Product detail — buy, wishlist, reviews |
| `/courses` | Course listing with search + filter |
| `/courses/[slug]` | Course landing page with curriculum |
| `/learn/[courseId]` | Lesson player with progress tracking |
| `/community` | Post feed with categories + voting |
| `/community/[id]` | Post detail with replies |
| `/u/[username]` | Public creator profile |
| `/login` | Sign in |
| `/register` | Sign up with role selection |
| `/dashboard` | Overview with stats |
| `/dashboard/seller` | Revenue + top products + recent sales |
| `/dashboard/products` | Manage listings |
| `/dashboard/products/new` | Upload product |
| `/dashboard/products/[id]/edit` | Edit product |
| `/dashboard/products/[id]/curriculum` | Course curriculum editor |
| `/dashboard/courses` | Enrolled courses with progress |
| `/dashboard/orders` | Purchase history |
| `/dashboard/downloads` | Purchased file downloads |
| `/dashboard/wishlist` | Saved products |
| `/dashboard/notifications` | Notification center |
| `/dashboard/messages` | Inbox — conversation list |
| `/dashboard/messages/[id]` | Message thread with a buyer or seller |
| `/dashboard/analytics` | Seller analytics — 30-day revenue trend, category breakdown, order status mix |
| `/dashboard/followers` | Followers / following lists with follow-back and message actions |
| `/dashboard/jobs` | My Job Posts — manage hiring/collaboration listings you've posted |
| `/dashboard/jobs/[id]/applicants` | Review and accept/reject applicants for a listing |
| `/dashboard/applications` | Listings you've applied to, and their status |
| `/dashboard/coupons` | Create and manage discount codes for your products |
| `/dashboard/bundles` | Combine your published products into a discounted bundle listing |
| `/dashboard/settings` | Edit profile |
| `/dashboard/support` | My support tickets — create and reply |
| `/dashboard/support/[id]` | Support ticket thread |
| `/hire` | Public Hire board — browse hiring & collaboration listings |
| `/hire/new` | Post a hiring or collaboration listing |
| `/hire/[id]` | Listing detail — apply, message the poster |
| `/admin` | Admin overview — platform KPIs, signup trend |
| `/admin/users` | Manage users — change role, verify, suspend |
| `/admin/products` | Moderate products — change status, feature, delete |
| `/admin/categories` | Create/edit/delete categories |
| `/admin/orders` | Platform-wide order oversight |
| `/admin/support` | Support ticket queue — reply, change status |
| `/admin/support/[id]` | Support ticket detail (staff view) |
| `/admin/blog` | Blog post list — create/edit/delete |
| `/admin/blog/new` | New blog post |
| `/admin/blog/[id]/edit` | Edit blog post |
| `/leaderboard` | Public top-creators-by-XP ranking |
| `/cart` | Shopping cart — multi-item checkout with coupon support |
| `/about` | Company story and vision |
| `/pricing` | Buyer/seller pricing — how the 10% commission works |
| `/terms` | Terms of Service (template — needs legal review) |
| `/privacy` | Privacy Policy (template — needs legal review) |
| `/blog` | Public blog — list of published posts |
| `/blog/[slug]` | Blog post detail |

## Phases Complete

| Phase | What was built |
|-------|---------------|
| 1 | Monorepo, Express, PostgreSQL, migration runner |
| 2 | Better Auth, login/register, AuthContext |
| 3 | Products, categories (18 seeded), /explore, /products/[slug], homepage |
| 4 | Orders, downloads, wishlist, buying flow, dashboard |
| 5 | Seller dashboard, product upload/edit, public creator profiles, reviews |
| 6 | User settings, notifications, community (posts + replies + voting), follows |
| 7 | Courses — curriculum editor, lesson player, enrollment, progress tracking |
| 8 | Direct messaging — buyer ↔ seller inbox, threads, unread badges, "Message" entry points on product & profile pages |
| 9 | Seller analytics (revenue trend, category/status breakdowns), Followers/Following page, and a working Follow button on creator profiles (endpoints existed since Phase 6 but were never wired to any UI until now) |
| 10 | Hiring & Collaboration — public /hire board, post a listing, apply with cover letter, owner applicant review (accept/reject), My Job Posts & My Applications dashboard pages |
| 11 | Coupons & Bundles — sellers create discount codes (percentage/fixed, scoped to one product or all of theirs) with real server-side redemption at checkout; bundles combine 2+ of a seller's own products into one discounted listing that unlocks every included product on purchase |
| 12 | Admin Panel — platform overview (KPIs + 30-day signup trend), user management (role changes, verification, suspension), product moderation (status/feature/delete), category CRUD, order oversight |
| 13 | Gamification — XP, levels, and badges (Top Seller, 1K Downloads, Verified Creator, etc.) computed live from existing sales/products/followers/courses/hiring data, with zero writes into any other table; public leaderboard, level card on creator profiles, XP widget on the dashboard |
| 14 | Shopping Cart & Multi-Item Checkout — server-side persisted cart (survives across devices), Add to Cart on the product page alongside the existing direct Buy Now, `/cart` page with coupon support and order summary, live cart badge in the header |
| 15 | Static & Legal Pages — closed 5 of the 6 dead links that had sat in the Footer since an early phase: `/about`, `/pricing`, `/terms`, `/privacy` built; `/tutorials` fixed to link to `/courses?free=true` (and the courses page fixed to actually read that query param, which it wasn't doing before). `/blog` intentionally left as a known gap — see below. |
| 16 | Batch phase closing the remaining known gaps: (1) functional header search bar (was decorative); (2) Related Products + seller-authored FAQ on the product page, both named in the original spec's Product Page section; (3) Support Tickets — full user + admin ticket system, distinct from buyer↔seller DMs; (4) Blog CMS — admin authoring, public `/blog` list & detail pages, closing the last dead Footer link |
| 17 | Launch seed content — `backend/src/db/seed.js`, an idempotent script that creates a real "CineVault Official" seller account and populates 8 free products, 1 free course, and 2 blog posts, so the marketplace isn't empty for a launch's first visitors. No fake activity, no payment-related content (everything is free, since checkout is still the Phase 1 demo flow). |
| 18 | Bug fixes (profile stray divider line, generic registration errors) + a **critical dependency-drift fix**: Better Auth's `accounts` table gained a required `issuer` column in 1.7.x, which any fresh `npm install` would silently pull and break registration for. Also: safe `qs`/`express` audit fixes, `better-auth` pinned to an exact tested version, and a design-system refresh (color palette, typography scale, buttons, product cards) aimed at a more premium, less "default AI dark mode" look. |
| 19 | **Rebrand: CineVault → North**, a full like-for-like rename across 21 backend/frontend files, `package.json` names, and seed content — no functional changes, verified end-to-end (fresh install → migrate → seed → real sign-up/login) against a real database afterward. New geometric north logo mark (`NorthLogo.jsx`, replacing the generic Film icon) used consistently as the wordmark across header, footer, and auth pages. Design pass two, taking direct cues from the Nike/Artlist/MotionArray references supplied: a rare second "premium" gold accent reserved only for genuinely special moments (Featured badges, #1 leaderboard rank) so it doesn't dilute into "just another color," and a rebuilt homepage category section — a real icon-tile grid driven by actual category data from the database (not a hardcoded 5-item pill row), echoing Nike's "Spotlight" category-icon layout. |
| 20 | **Design system v2 + real light/dark theming**, built against a detailed brand spec and Nike/Apple/Rolex/Artlist/MotionArray references. New `north-*` CSS-variable token system (full light + dark palettes), a working theme toggle (Light/Dark/System, persisted, no flash-of-wrong-theme, respects `prefers-color-scheme`), a refined minimal logo mark, a rebuilt glass navbar and footer, `framer-motion` added for real (scroll-reveal, menu transitions, hover lift), and a full homepage rebuild — editorial hero, image-backed category grid, curated "North Edit" spotlight (1 large + 4 supporting cards), a real-creators section (leaderboard data, gracefully handles fewer than 4), horizontally-scrolling new arrivals, and a CTA section. **Deliberately scoped**: this retheme covers Header, Footer, and the Homepage — not the other ~70 existing pages, which remain on the Phase 18 dark-only system and are unaffected by the toggle. See "Design system v2" below for the honest scope note and why. |

## Seeding starter content (recommended before a public launch)

A fresh database has zero products, zero courses, and zero blog posts — which makes the site feel dead to a first visitor. `node src/db/seed.js` fixes that with **real, honest content**, not fake activity:

- Creates one clearly-labeled **"CineVault Official"** seller account (verified badge, real login)
- 8 free starter products spread across LUTs, transitions, SFX, motion graphics, color presets, CapCut templates, overlays, and a project file — all price ₹0, since there's no payment gateway wired up yet
- 1 free 2-section course ("Editing Fundamentals: Getting Started") with real, original written lessons — not placeholder lorem ipsum
- 2 blog posts introducing the platform and explaining why everything is free for now

**Nothing here is fabricated activity** — no fake reviews, no fake sale counts, no fake other users. It's real rows owned by one real, transparently-labeled account, exactly like a small team's own listings would look on day one. Thumbnails use placeholder stock images (`picsum.photos`) — swap in real product images before launch.

Run it once after migrating:
```bash
node src/db/seed.js
```
It's **idempotent** — safe to run again; it skips anything that already exists instead of duplicating it.

The script prints the official account's login at the end:
```
email: hello@north.local
password: North2026!Starter
```
**Change that password (or delete the account) before a real public launch** — it's meant for you to log in as, edit, replace, or delete this starter content, not to stay as a permanent shared login.

I ran this script end-to-end against a real Postgres database while building it — all 15 migrations, both a fresh run and a re-run to confirm idempotency, then verified the seeded products, course, and blog posts through the actual API endpoints the frontend calls, and confirmed login works. It works as described.

## Becoming an admin (required — read this before using /admin)
There's no public signup path to the admin role, on purpose. To get your first admin account:
1. Register a normal account through the app.
2. Promote it directly in the database — run this against your Postgres/Supabase instance:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
   ```
3. Log out and back in (or just refresh) so your session picks up the new role, then open `/admin` — it'll also appear in your account dropdown in the header once you're an admin.

Once you have one admin account, you can promote/demote any other user from `/admin/users` — you don't need to touch SQL again.

## Post-launch hotfixes
- **Better Auth table/field mapping** — `backend/src/config/auth.js` now explicitly maps `modelName`/`fields` for all four Better Auth models to this project's plural, snake_case schema (Better Auth's defaults are singular camelCase and don't match this schema out of the box).
- **Better Auth ID generation** — `advanced.database.generateId` is forced to `crypto.randomUUID()` because `users.id` is a native Postgres `UUID` column, but Better Auth's default ID generator emits non-UUID strings.
- **Critical: `accounts.issuer` column missing (found in the Phase 18 pass)** — `package.json` pinned `better-auth` as `"^1.1.0"`, which lets `npm install` pull any 1.x release. Better Auth 1.7.x added a required `issuer` field to the account model (for distinguishing OAuth vs. local-credential origins) that our schema never had. Without it, **every sign-up silently half-fails**: the `users` row gets created, but the matching `accounts` credential row does not, leaving an account that exists but can never log in — and the next `npm install` someone runs pulls this same broken state again. Fixed with `016_account_issuer.sql` (adds the column, backfills existing credential rows with the same synthetic value Better Auth generates internally) and `better-auth` pinned to the exact tested version (`1.7.2`) instead of a caret range, so this class of bug can't silently reintroduce itself on a future install. Verified end-to-end against a real Postgres instance: fresh install → migrate → sign up a brand-new account → log in — both succeeded with a real session token.
- Registration's generic "Failed to create user" (duplicate email/username) replaced with a specific pre-check (`GET /api/users/availability`) that shows exactly which field is taken, before ever calling Better Auth. Password validation also strengthened (letter + number required, clear message) and the email regex tightened.
- Fixed a stray divider line on the creator profile page's cover banner — same "empty `border-b` with nothing around it" visual bug pattern as an earlier progress-bar issue. Removed the redundant border.
- `qs` (a transitive dependency via `express`/`body-parser`) pinned to `6.16.0` via `package.json` `overrides` to close a real, verified npm audit vulnerability, without touching Express itself. Verified with real request round-trips afterward (query-string parsing, JSON body parsing) to confirm nothing broke.
- Deliberately **not** force-upgraded: `next` 14→16 (a breaking major version bump — the frontend's remaining audit flag is in Next's own internal build-tooling dependency, not a runtime-exploitable path for end users of this app; treat a Next major upgrade as its own dedicated phase with real regression testing, not a drive-by audit fix).

## Design notes worth knowing
- `orders.coupon_code` and `orders.discount` existed since Phase 4 but were unused placeholders until Phase 11 wired real coupon redemption into `createOrder`.
- Bundles are not a separate entity — a bundle is a normal row in `products` with `product_type = 'bundle'` (that enum value and the "Bundles" category were both already seeded since Phase 3). A `bundle_items` table records which real products it unlocks. This means bundles automatically get search, cards, wishlists, and reviews for free — no new UI surface was needed beyond a "What's included" section on the product page.
- Account suspension (`users.is_suspended`) is enforced centrally in `requireAuth` — a suspended user's session is rejected with 403 on every authenticated route, not just admin-gated ones. This required adding `isSuspended` as a Better Auth `additionalField` (same pattern as `role`/`username`) so it comes back on `session.user` without an extra DB query per request.
- Gamification (XP/levels/badges) is entirely computed on read from existing tables — no `xp` column, no `badges` table, no writes triggered from orders/reviews/courses/follows/jobs controllers. This trades a bit of query cost for a guarantee that gamification state can never drift out of sync with real activity, and meant zero changes were needed to any pre-existing controller.
- The cart is persisted server-side (`cart_items` table), not `localStorage` — it survives across devices and browser sessions. `createOrder` already accepted a `product_ids` array since the Phase 11 coupon rewrite, so cart checkout needed no backend changes to the order flow itself, only the cart storage layer around it.
- The Pricing page (`/pricing`) describes the 10% commission model from the original spec's Revenue Model section as informational copy — it is **not** wired to real commission deduction or seller payouts. Checkout still runs on the Phase 1 demo-payment flow, and Withdrawals were explicitly out of scope in Phase 12's admin panel (they need a real payment gateway). Don't take the pricing page's copy as a sign that payout automation exists yet — it doesn't.
- `/blog` is still a dead Footer link, left that way on purpose. Terms/Privacy/About/Pricing are static content and low-risk to build directly; a real Blog needs an authoring flow (likely an admin-side CMS: create/edit/publish posts) plus public list/detail pages, which is closer in scope to a full phase than a page fix. Worth doing as its own phase.
- **Update:** `/blog` was built in Phase 16 — see that entry in Phases Complete.

## Design system refresh (Phase 18)
A first real design pass, not just feature work — aimed at moving away from the generic "default AI dark-mode SaaS" look toward something closer to Linear/Stripe/Apple-level restraint:
- **Color** — dark surfaces moved from a navy tint (`#0B1120`-family) to a true cool near-black (`#08090D`-family); the accent indigo got a real tonal scale (50/100/400/500/600/700) instead of one flat value, so gradients and hover states have actual depth instead of a single color swap.
- **Typography** — added a real display type scale (`text-display-sm` through `text-display-xl`) with tightened letter-spacing at large sizes, and `h1`/`h2`/`h3` get `font-display tracking-tight` by default at the base layer instead of relying on every page to opt in individually.
- **Buttons** — primary buttons moved from a flat color fill to a subtle vertical gradient with an inset top highlight and a real hover/active shadow state (`shadow-button` / `shadow-button-hover`), and tightened to `rounded-lg` — cards and marketing surfaces stay softer (`rounded-xl`/`2xl`/`3xl`), which is the "mixed radius" signal that separates considered design from "everything is a rounded pill."
- **Product cards** — rebuilt image-forward: bigger thumbnail area (`aspect-[4/3]` instead of `16:9`), a bottom image gradient so badges stay legible over any photo without extra chrome, real price/title hierarchy (price is now bold `font-display`, title dropped to `font-medium`), and a hover state that lifts the whole card (`-translate-y-1` + `shadow-card-hover`) with a slower image zoom, not just a border-color change.
- **Homepage hero** — switched to the new display scale, more generous vertical spacing between sections (`py-20` instead of `py-14`).
- **Scope note, stated plainly:** this pass touched the shared design tokens (`tailwind.config.js`, `globals.css`) and the components that cascade site-wide (`Button`, `ProductCard`, `ProductCardSkeleton`) plus the homepage hero — not a page-by-page rewrite of all ~70 pages. Because every product grid across the app already reuses the one shared `ProductCard` component, and every primary button either uses the shared `Button` component or the exact `bg-accent hover:bg-accent-600 text-white` class string (mechanically swapped across 31 files), the improvement reaches the whole site without a manual per-page pass. What it does *not* touch: page-specific layout decisions, spacing choices inside individual dashboard/admin pages, or imagery — those would be the next design-focused phase if you want to keep going deeper.

- **Update (Phase 16):** `/blog` is no longer a dead link — a full CMS was built (`blog_posts` table, admin authoring at `/admin/blog`, public `/blog` + `/blog/[slug]`). Post content renders as plain text (`whitespace-pre-line`, same approach as product descriptions) rather than through a markdown renderer, to avoid adding a new frontend dependency.
- Product FAQ is seller-authored (`products.faq`, a JSONB array of `{question, answer}`), edited from the same `ProductForm` used for everything else about a listing — not a separate admin-only feature.
- Related Products on the product page reuses the existing `fetchProducts` category filter client-side; no new backend endpoint was needed for it.
- Support Tickets (`support_tickets` / `support_ticket_messages`) are deliberately separate from the Phase 8 buyer↔seller messaging system — tickets are user↔platform with a status lifecycle (`open → in_progress → resolved/closed`) that admins manage; DMs have no such lifecycle. A user replying to a resolved/closed ticket automatically reopens it.

## Design direction, round two (Phase 19)
Building on the Phase 18 refresh, this pass was aimed specifically at the "premium/luxury brand" references supplied (Nike, Apple, Porsche, Louis Vuitton, Audemars Piguet, and category-specific ones: MotionArray, Artlist, FilmSupply):
- **A second, deliberately rare accent color** (`premium`, a muted gold) — used *only* for Featured product badges and the #1 leaderboard spot. The Audemars Piguet/Louis Vuitton references all share one trait: a single luxury material color (gold, in their case) that appears rarely enough to still mean something when it shows up. Using it everywhere would just make it "another color"; the restraint is the point.
- **A real logo mark** — `NorthLogo.jsx`, a simple geometric north silhouette in `currentColor` (works in any context: dark header, light footer, small favicon-scale), replacing the generic Lucide `Film` icon that was standing in as a placeholder logo since the earliest phases. This directly addresses the "logo should be simple and recognizable" point — a single monochrome shape, the way a Nike swoosh or Apple mark works, not an icon borrowed from a UI library.
- **Homepage category section rebuilt Nike-style** — the reference screenshots showed Nike's "Spotlight" section: a bold editorial heading over a clean icon/thumbnail grid. The old version was a 5-item row of small text pills. It's now a real grid pulling from all 18 seeded categories' actual icon data (not hardcoded), styled as icon tiles with a hover lift — structurally the same pattern as the Nike reference, adapted to available assets (icons, since there's no category photography yet).
- **Honest scope note:** this did not include a mega-menu navigation rebuild (Nike's and MotionArray's multi-column dropdown menus), parallax/video hero treatment, or a page-by-page pass beyond the homepage and shared components. Those are real, achievable next steps if you want to keep pushing in this direction — flagged rather than attempted half-heartedly.

## Design system v2 (Phase 20)

Built against a detailed ~70-section brand spec and reference screenshots (Nike, Apple, Porsche, Louis Vuitton, Audemars Piguet, Artlist, MotionArray) calling for a premium, editorial, "quietly expensive" identity with a real light/dark system.

**What's real and working:**
- **`north-*` CSS-variable token system** (`globals.css` `:root` / `.dark`) — the full light and dark palettes from the spec (background, two surface layers, three text tones, border, accent + soft variant, success/warning/error), mapped into Tailwind as theme-reactive colors (`bg-north-bg`, `text-north-text-2`, etc.) via `rgb(var(--x) / <alpha-value>)`, so opacity modifiers (`/60`, `/10`) work normally.
- **A real theme toggle** — Light / Dark / System, persisted to `localStorage`, defaults to the OS's `prefers-color-scheme`, and live-updates if the OS preference changes while on System. No flash of the wrong theme on load: a small inline script in `layout.js` sets the correct class on `<html>` before React hydrates, the same technique libraries like `next-themes` use.
- **Refined logo mark** — `NorthLogo.jsx` simplified to two clean wing paths + a body ellipse, tested for legibility down to 16px.
- **Rebuilt navbar** — sticky glass header, no navbar search (per spec — search lives only in the hero), correct icon order (cart → messages → notifications → theme toggle → profile), a redesigned profile menu with a real `framer-motion` entrance animation.
- **Rebuilt footer** — condensed to spec's column structure, theme-reactive.
- **Full homepage rebuild** — editorial hero (headline + hero search + quick-filter capsules + a cinematic visual panel), an image-backed category grid pulling real category data, a "North Edit" curated section (1 large + 4 supporting cards, using real product data), a creators section pulling from the real leaderboard endpoint (gracefully handles however many real creators exist — currently 1, the seeded official account — rather than faking a full grid), a horizontally-scrolling new-arrivals row, and a CTA section. All driven by real API data, no placeholder copy.
- **`framer-motion` added as a real dependency** and used for the things the spec called out: scroll-reveal (`Reveal.jsx`, fires once per section as it enters the viewport), the profile menu's open/close animation, and card hover lift.

**Scoped out, stated plainly — this is the important part:** the retheme covers the Header, Footer, and Homepage only. Before this phase, the entire site had dark mode permanently hardcoded (`<html className="dark">`, no toggle existed at all) and only one line of CSS in the whole codebase used Tailwind's `dark:` variant — every other page's components use fixed dark-specific classes directly. Re-theming all ~70 other pages (dashboard, admin, explore, product detail, courses, hire, community, etc.) onto the new token system is a real, large undertaking of its own — doing it half-attempted across every page in one phase would have meant shallow, inconsistent results everywhere instead of a genuinely solid result on the pages that matter most for a first impression. Those other pages are **not broken** by this change — they continue to render exactly as before, dark-only, regardless of the toggle, since they don't use `dark:`-prefixed or `north-*` classes at all. But if you switch to Light mode and navigate from the new homepage into (say) `/explore`, you will see the old dark-styled page — that inconsistency is real and expected until those pages get their own retheme pass.

**Also not built, all named explicitly in the spec but out of scope for one phase:** the multi-column mega-menu nav, the cursor-follow "North Light" glow effect, magnetic-hover buttons, page-transition animations between routes, a product-detail-page retheme, and sourcing/hosting real licensed photography (the homepage currently uses `picsum.photos` placeholder images — same approach as the seed script's product thumbnails — clearly not final imagery; Unsplash's old hotlinkable `source.unsplash.com` API is deprecated and returns 404s, so it was deliberately not used).

**Verified for real, not just syntax-checked:** installed a live Postgres instance, ran migrations + the seed script (twice — the sandbox environment reset mid-phase and this was rebuilt and reverified from scratch afterward), booted the real backend and frontend dev servers, and confirmed the homepage plus six other pages (`/explore`, `/login`, `/register`, `/dashboard`, `/about`, a product detail page) all return 200 with zero regressions from the global `layout.js` change. Confirmed the leaderboard endpoint (used for the new creators section) returns correctly-shaped real data, and confirmed the new design tokens and theme script are present in the actual rendered HTML.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TailwindCSS, Lucide icons, Framer Motion- **Frontend:** Next.js 14 (App Router), TailwindCSS, Lucide icons
- **Backend:** Express, PostgreSQL (pg pool)
- **Auth:** Better Auth (Kysely adapter)
- **Storage:** Cloudinary (configure in .env)
- **Email:** Resend (configure in .env)
