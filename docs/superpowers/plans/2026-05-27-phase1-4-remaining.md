# Phase 1-4 Remaining Features — Implementation Plan

> **For agentic workers:** Each task produces working, testable code. Independent tasks can be dispatched in parallel.

**Goal:** Complete all remaining features across reading experience, user features, payment UI, search, batch upload, testing, and SEO.

**Architecture:** Feature-first 3-layer API (routes → service → supabase) + Next.js 16 App Router with Server Components by default.

**Tech Stack:** Fastify 5 + TypeScript, Next.js 16.2.6 (Turbopack) + React 19, Supabase, TanStack Query, Tailwind CSS v4

**Plan file structure:**
- Each work package below is independent and can be executed in parallel
- No shared file conflicts between packages
- After all packages complete, a final integration step registers new routes in server.ts

---

### Work Package A: Reading Experience (Reader Settings + Audio + Progress)

**Goal:** Complete reader with font/size/theme settings, audio playback via Web Speech API, and auto-saving reading progress.

**Dependencies:** None (independent feature)

**Files to create:**
- `api/src/routes/reading/reading.service.ts` — save/get reading progress, update history
- `api/src/routes/reading/reading.routes.ts` — POST/GET reading progress
- `web/src/hooks/use-reading.ts` — React Query hooks for reading progress
- `web/src/components/reader/reader-settings.tsx` — font size, font family, line spacing, theme picker
- `web/src/components/reader/audio-player.tsx` — Web Speech API controls (play/pause/seek/speed)
- `web/src/app/(public)/doc/[slug]/[chapterNum]/settings-panel.tsx` — slide-out settings panel

### Work Package B: User Features (Profile + Reading History + Password Reset)

**Goal:** Profile/settings page, reading history list, forgot password + email verify flow.

**Dependencies:** None (independent feature)

**Files to create:**
- `api/src/routes/users/user.service.ts` — getProfile, updateProfile, changePassword, getReadingHistory
- `api/src/routes/users/user.routes.ts` — GET/PATCH /api/v1/users/me, GET /api/v1/users/me/history
- `api/src/routes/auth/password.service.ts` — requestReset (generate token, store), resetPassword
- `api/src/routes/auth/password.routes.ts` — POST /api/v1/auth/forgot-password, POST /api/v1/auth/reset-password
- `web/src/app/dashboard/settings/page.tsx` — edit display_name, avatar_url, password change
- `web/src/app/dashboard/history/page.tsx` — reading history list with story cover, progress, continue reading button
- `web/src/app/(auth)/forgot-password/page.tsx` — email form + success state
- `web/src/app/(auth)/reset-password/page.tsx` — new password form with token
- `web/src/hooks/use-users.ts` — profile mutations, history query

### Work Package C: VNPay Payment UI + Xu Shop Purchase Flow

**Goal:** Complete VNPay callback integration on frontend, Xu package purchase flow with transaction status polling.

**Dependencies:** Uses existing wallet/payment API routes (already created).

**Files to create:**
- `web/src/hooks/use-payment.ts` — createTopup, checkTransaction status
- `web/src/components/shop/xu-package-card.tsx` — Xu package display card with price/gold/silver
- `web/src/components/shop/payment-modal.tsx` — confirm purchase modal, redirect to VNPay, poll for result

### Work Package D: Search Page

**Goal:** Full-text search page with filters (genre, status, sort) and paginated results.

**Dependencies:** API stories list endpoint already supports search/genre/sort params.

**Files to create:**
- `web/src/hooks/use-search.ts` — debounced search query
- `web/src/app/(public)/tim-kiem/page.tsx` — search input + facet filters + results grid + pagination

### Work Package E: Batch TXT Upload (Author)

**Goal:** Drag-and-drop .txt file upload with encoding detection, chapter splitting, preview, and batch insert.

**Dependencies:** None (independent feature)

**Files to create:**
- `api/src/routes/upload/upload.service.ts` — parse TXT (encoding detect via jschardet, split by chapter regex), validate, batch insert
- `api/src/routes/upload/upload.routes.ts` — POST /api/v1/upload/txt
- `api/src/utils/txt-parser.ts` — encoding detection, chapter splitting regex, word count
- `web/src/hooks/use-upload.ts` — upload mutation with progress tracking
- `web/src/components/upload/txt-upload-zone.tsx` — drag-and-drop zone + file info
- `web/src/components/upload/upload-preview.tsx` — parsed chapters preview table + confirm button

### Work Package F: SEO + Structured Data + Testing

**Goal:** schema.org/Book structured data on story pages, add OG images, basic E2E test setup with Playwright.

**Dependencies:** None (independent feature)

**Files to create/modify:**
- Modify: `web/src/app/(public)/truyen/[slug]/page.tsx` — add JSON-LD structured data
- Modify: `web/src/app/(public)/truyen/[slug]/content.tsx` — add structured data script tag
- Create: `e2e/homepage.spec.ts` — basic Playwright test
- Create: `e2e/auth.spec.ts` — register + login flow test
- Create: `playwright.config.ts` — Playwright config

### Work Package G: Notifications + Referral + Events (Stretch)

**Goal:** Bell notification dropdown in header, referral link/share, events banner.

**Dependencies:** None (independent feature)

**Files to create:**
- `api/src/routes/notifications/notification.service.ts` — list, markRead, markAllRead
- `api/src/routes/notifications/notification.routes.ts` — GET/PATCH /api/v1/notifications
- `api/src/routes/referral/referral.service.ts` — create referral, claim reward
- `api/src/routes/referral/referral.routes.ts` — POST /api/v1/referral/claim
- `api/src/routes/events/event.service.ts` — listActive, claimReward
- `api/src/routes/events/event.routes.ts` — GET /api/v1/events, POST /api/v1/events/:id/claim
- `web/src/components/layout/notification-bell.tsx` — bell icon + dropdown with unread count
- `web/src/hooks/use-notifications.ts` — list/markRead mutations
- Modify: `web/src/components/layout/header.tsx` — add notification bell next to theme toggle

---

## Execution Order

All work packages (A-G) are independent and can be executed in parallel. After all complete:

1. Register new API routes in `api/src/server.ts`
2. Run `npm run typecheck` in `api/`
3. Run `npm run build` in `web/`
4. Run `npx playwright test` if Playwright is configured
