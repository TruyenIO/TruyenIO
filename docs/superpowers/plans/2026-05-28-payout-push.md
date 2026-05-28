# Author Payout + Push Notifications Plan

**Goal:** Implement author payout/revenue split + push notifications

---

### Task 1: Author Payout - Migration + API

**Files:**
- Create: `api/src/db/migrations/009_payouts.sql`
- Create: `api/src/routes/author/earnings.service.ts`
- Create: `api/src/routes/author/earnings.routes.ts`
- Create: `api/src/routes/admin/payout.service.ts`
- Modify: `api/src/server.ts`

### Task 2: Author Payout - Frontend

**Files:**
- Create: `web/src/hooks/use-payout.ts`
- Create: `web/src/app/author/earnings/page.tsx`
- Create: `web/src/app/admin/payouts/page.tsx`
- Modify: `web/src/app/author/page.tsx` (add bank info section)

### Task 3: Push Notifications

**Files:**
- Create: `api/src/db/migrations/010_push_subscriptions.sql`
- Create: `api/src/routes/notifications/push.service.ts`
- Modify: `api/src/routes/notifications/notification.routes.ts`
- Modify: `web/src/app/layout.tsx` (register push)
