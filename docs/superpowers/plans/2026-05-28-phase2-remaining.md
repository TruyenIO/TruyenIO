# Phase 2 Remaining Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete all remaining features from PLAN.md in priority order.

**Architecture:** Feature-first (routes → services → Supabase) for API; App Router + React Query for frontend.

**Tech Stack:** Fastify 5 + TypeScript (API), Next.js 16 + React 19 + Tailwind v4 (Web), Supabase PostgreSQL (DB)

---

### Task 1: Comment Vote/Like API + Frontend

**Files:**
- Modify: `api/src/routes/comments/comment.routes.ts`
- Modify: `api/src/routes/comments/comment.service.ts`
- Modify: `api/src/routes/comments/comment.schema.ts` (or create)
- Create: `web/src/hooks/use-comment-votes.ts`
- Modify: `web/src/components/comment/comment-section.tsx`

- [ ] **Step 1: Add vote endpoint to comment.routes.ts**

Add route: `POST /api/v1/comments/:id/vote` with body `{ vote: 1 | -1 }`

- [ ] **Step 2: Add vote/upvote logic to comment.service.ts**

Insert/update `comment_votes` table, update `upvotes` count on `comments` table.

- [ ] **Step 3: Add frontend hook useCommentVote**

```ts
export function useCommentVote() {
  return useMutation({
    mutationFn: ({ commentId, vote }: { commentId: string; vote: 1 | -1 }) =>
      api.post(`/api/v1/comments/${commentId}/vote`, { vote }),
  });
}
```

- [ ] **Step 4: Add vote buttons to comment-section.tsx**

Show upvote/downvote buttons next to each comment with count.

---

### Task 2: PATCH Story Endpoint

**Files:**
- Modify: `api/src/routes/stories/story.routes.ts`
- Modify: `api/src/routes/stories/story.service.ts`

- [ ] **Step 1: Add PATCH route**

Add `PATCH /api/v1/stories/:slug` with auth middleware.

- [ ] **Step 2: Add updateStory service method**

Update story fields (title, description, status, cover_url, genres, is_mature).

---

### Task 3: Reading Lists API + Frontend

**Files:**
- Create: `api/src/routes/reading-lists/reading-list.routes.ts`
- Create: `api/src/routes/reading-lists/reading-list.service.ts`
- Create: `web/src/hooks/use-reading-lists.ts`
- Create: `web/src/app/dashboard/lists/page.tsx`
- Modify: `api/src/server.ts`

- [ ] **Step 1: Create reading-list.service.ts**

CRUD for reading_lists + reading_list_items tables.

- [ ] **Step 2: Create reading-list.routes.ts**

GET /api/v1/reading-lists, POST create, POST add item, DELETE item, GET list detail.

- [ ] **Step 3: Register routes in server.ts**

- [ ] **Step 4: Create useReadingLists hook**

- [ ] **Step 5: Create dashboard/lists page**

---

### Task 4: Wire Sensitive Words Routes

**Files:**
- Modify: `api/src/routes/admin/admin.routes.ts`
- Modify: `api/src/server.ts`

- [ ] **Step 1: Register sensitive words routes**

The service `sensitive-word.service.ts` already exists. Wire endpoints into admin.routes.ts.

- [ ] **Step 2: Build + verify**

---

### Task 5: Integration Test

**Files:**
- Create: `api/src/__tests__/auth.integration.test.ts`

- [ ] **Step 1: Write integration test for register → login → read flow**

Test the full circuit: register user → login → get token → read a story → read a chapter.

---

### Task 6: Mod Dashboard

**Files:**
- Create: `web/src/app/mod/page.tsx`
- Create: `web/src/app/mod/layout.tsx`
- Create: `web/src/app/mod/reports/page.tsx`
- Create: `web/src/app/mod/stories/page.tsx`

- [ ] **Step 1: Create mod layout with sidebar**

- [ ] **Step 2: Create mod pages (reports queue, stories pending approval)**

---

### Task 7: Admin Missing Pages

**Files:**
- Create: `web/src/app/admin/audit-log/page.tsx`
- Create: `web/src/app/admin/broadcast/page.tsx`

- [ ] **Step 1: Create audit-log page**

- [ ] **Step 2: Create broadcast page**

---

### Task 8: Anti-Screenshot / Watermark

**Files:**
- Create: `web/src/components/reader/anti-screenshot.tsx`
- Modify: `web/src/app/(public)/doc/[slug]/[chapterNum]/content.tsx`

- [ ] **Step 1: Create AntiScreenshot component**

Overlay on mouseleave/visibilitychange, watermark (username), disable copy/print/context menu.

- [ ] **Step 2: Integrate into chapter content**

---

### Task 9: PWA Service Worker

**Files:**
- Create: `web/public/sw.js`
- Modify: `web/src/app/layout.tsx`

- [ ] **Step 1: Create service worker**

Basic offline page, cache strategies for static assets.

- [ ] **Step 2: Register in root layout**

---

### Task 10: Low Priority Items

- Rating system API + UI
- Follow/unfollow system
- Author payout / revenue split
- User reporting API
- Chapter error reporting API
- Push notifications API
- Events CRUD (admin)
- Story promotion system
