# Phase 0: Scaffold Project

> **Goal:** Initialize Next.js + Fastify projects, cấu trúc thư mục, config, shared types
> **Stack:** Next.js 14+ (App Router), Fastify, TypeScript, Supabase
> **Kiến trúc:** Feature-first, 3-layer (Controller → Service → Repository)

---

### Task 0.1: Khởi tạo Next.js project

**Files:**
- Create: `web/` (Next.js project)
- Create: `web/package.json`
- Create: `web/tsconfig.json`
- Create: `web/next.config.ts`
- Create: `web/src/app/layout.tsx`
- Create: `web/src/app/page.tsx`
- Create: `web/tailwind.config.ts`
- Create: `web/postcss.config.js`

- [ ] **Init Next.js**
- [ ] **Cấu hình Tailwind CSS**
- [ ] **Verify build**

### Task 0.2: Khởi tạo Fastify project

**Files:**
- Create: `api/` (Fastify project)
- Create: `api/package.json`
- Create: `api/tsconfig.json`
- Create: `api/src/server.ts`
- Create: `api/src/config/index.ts`

- [ ] **Init Fastify + TypeScript**
- [ ] **Health check endpoint**
- [ ] **Verify server starts**

### Task 0.3: Shared types + .env

**Files:**
- Create: `shared/types/index.ts`
- Create: `.env.example`
- Create: `.gitignore`

- [ ] **Shared types**
- [ ] **.env.example**
- [ ] **.gitignore**

### Task 0.4: Cấu trúc thư mục chi tiết

- [ ] **Tạo web/src directory structure**
- [ ] **Tạo api/src directory structure**
