# Remaining Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete remaining high-priority items: tests, email system, comment improvements, achievements UI, UI/UX polish, and performance basics.

**Architecture:** Feature-first, 3-layer (routes → services → Supabase) for API; App Router + React Query for frontend.

**Tech Stack:** Fastify 5 + TypeScript (API), Next.js 16 + React 19 + Tailwind CSS v4 (Web), Supabase PostgreSQL (DB), Resend (Email)

**Phases (logical order):**

---

### Phase 1: Tests Foundation

- [ ] **Task 1:** Unit tests for auth service
- [ ] **Task 2:** Unit tests for Xu/wallet service
- [ ] **Task 3:** Integration test for register → login → read flow

### Phase 2: Email System

- [ ] **Task 4:** Email service + templates (verification, password reset)
- [ ] **Task 5:** Integrate email into registration flow (verify email)
- [ ] **Task 6:** Integrate email into forgot/reset password flow

### Phase 3: Comment & Achievement Polish

- [ ] **Task 7:** Comment likes + reply UI
- [ ] **Task 8:** Achievement display on dashboard + profile

### Phase 4: UI/UX Polish

- [ ] **Task 9:** Page transitions and animations
- [ ] **Task 10:** Better empty states with illustrations
- [ ] **Task 11:** Mobile responsiveness (<320px, touch targets)
- [ ] **Task 12:** Accessibility (ARIA labels, keyboard navigation)
- [ ] **Task 13:** Confirmation dialogs for destructive actions

### Phase 5: Performance Basics

- [ ] **Task 14:** Code splitting + lazy loading
- [ ] **Task 15:** Image optimization (WebP, lazy loading)
