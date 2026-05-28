# Phase 0: Scaffold + Auth + Homepage + Reading — Implementation Plan

> **For agentic workers:** Each task produces working, testable code. Tasks are ordered by dependency — API first, then Web.

**Goal:** Build foundational layer — auth system, homepage, story detail, and reading experience.

**Architecture:** Feature-first, 3-layer API (Controller → Service → Repository) + Next.js 16 App Router with Server Components by default.

**Tech Stack:** Next.js 16.2.6 (Turbopack), React 19, Fastify 5, Supabase, TanStack Query, Tailwind CSS v4

**Next.js 16 Breaking Changes applied:**
- `proxy.ts` instead of `middleware.ts`
- Async `params` / `searchParams` (must `await`)
- `revalidateTag('tag', 'max')` requires 2nd arg
- Parallel routes need `default.js`
- No `next lint` — use `eslint .` directly

---

### Task 1: API — Error Hierarchy + Database Setup

**Files:**
- Create: `api/src/utils/errors.ts`
- Create: `api/src/utils/password.ts`
- Create: `api/src/db/supabase.ts`
- Create: `api/src/db/migrations/001_init.sql`
- Modify: `api/src/server.ts`

- [ ] **Create error hierarchy**

```typescript
// api/src/utils/errors.ts
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number,
    public readonly isOperational: boolean = true,
  ) { super(message); this.name = 'AppError'; }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} not found: ${id}` : `${resource} not found`,
      'NOT_FOUND', 404,
    );
  }
}

export class ValidationError extends AppError {
  constructor(public readonly errors: { field: string; message: string }[]) {
    super('Validation failed', 'VALIDATION_ERROR', 422);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 'UNAUTHORIZED', 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, 'FORBIDDEN', 403);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 'CONFLICT', 409);
  }
}
```

- [ ] **Create password utilities**

```typescript
// api/src/utils/password.ts
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

- [ ] **Create Supabase client**

```typescript
// api/src/db/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { config } from '../config/index.js';

export const supabase = createClient(config.supabase.url, config.supabase.serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
  db: { schema: 'public' },
});
```

- [ ] **Create initial migration**

```sql
-- api/src/db/migrations/001_init.sql
-- ===== Extensions =====
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ===== Users & Auth =====
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'mod', 'admin')),
  trust_score INT NOT NULL DEFAULT 0,
  email_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_token TEXT NOT NULL UNIQUE,
  device_info TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_refresh_token ON user_sessions(refresh_token);

-- ===== Genres =====
CREATE TABLE genres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  sort_order INT NOT NULL DEFAULT 0
);

-- ===== Stories =====
CREATE TABLE stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed', 'paused')),
  cover_url TEXT,
  avg_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  view_count INT NOT NULL DEFAULT 0,
  follow_count INT NOT NULL DEFAULT 0,
  word_count INT NOT NULL DEFAULT 0,
  is_mature BOOLEAN NOT NULL DEFAULT false,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_stories_slug ON stories(slug);
CREATE INDEX idx_stories_author_id ON stories(author_id);
CREATE INDEX idx_stories_avg_rating ON stories(avg_rating DESC);
CREATE INDEX idx_stories_created_at ON stories(created_at DESC);

-- ===== Story-Genre Join =====
CREATE TABLE story_genres (
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (story_id, genre_id)
);

-- ===== Chapters =====
CREATE TABLE chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number INT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  word_count INT NOT NULL DEFAULT 0,
  price INT NOT NULL DEFAULT 0,
  is_paid BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'rejected')),
  views INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(story_id, chapter_number)
);

CREATE INDEX idx_chapters_story_id ON chapters(story_id);
CREATE INDEX idx_chapters_story_number ON chapters(story_id, chapter_number);

-- ===== Reading History =====
CREATE TABLE reading_history (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  progress REAL NOT NULL DEFAULT 0,
  last_read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, chapter_id)
);

CREATE INDEX idx_reading_history_user ON reading_history(user_id, last_read_at DESC);
```

- [ ] **Update server.ts with global error handler**

```typescript
// api/src/server.ts — add before app.listen
app.setErrorHandler((error, request, reply) => {
  if (error instanceof AppError && error.isOperational) {
    return reply.status(error.statusCode).send({
      title: error.code,
      status: error.statusCode,
      detail: error.message,
      request_id: request.id,
    });
  }
  request.log.error({ error: error.message, stack: error.stack }, 'Unhandled error');
  return reply.status(500).send({
    title: 'Internal Error',
    status: 500,
    detail: 'An unexpected error occurred',
    request_id: request.id,
  });
});
```

---

### Task 2: API — Auth Middleware + JWT

**Files:**
- Create: `api/src/utils/jwt.ts`
- Create: `api/src/middleware/auth.ts`

- [ ] **Create JWT utilities**

```typescript
// api/src/utils/jwt.ts
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import type { JWTPayload } from '../../shared/types/index.js';

export function signAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, config.auth.jwtSecret, {
    expiresIn: config.auth.expiresIn,
  });
}

export function signRefreshToken(userId: string): string {
  return jwt.sign({ userId }, config.auth.jwtRefreshSecret, {
    expiresIn: config.auth.refreshExpiresIn,
  });
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, config.auth.jwtSecret) as JWTPayload;
}

export function verifyRefreshToken(token: string): { userId: string } {
  return jwt.verify(token, config.auth.jwtRefreshSecret) as { userId: string };
}
```

- [ ] **Create auth middleware**

```typescript
// api/src/middleware/auth.ts
import type { FastifyRequest, FastifyReply } from 'fastify';
import { verifyAccessToken } from '../utils/jwt.js';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: { userId: string; role: string; permissions: string[] };
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new UnauthorizedError();

  try {
    const payload = verifyAccessToken(header.slice(7));
    request.user = { userId: payload.userId, role: payload.role, permissions: payload.permissions };
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}

export function authorize(...roles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) throw new UnauthorizedError();
    if (!roles.includes(request.user.role)) throw new ForbiddenError();
  };
}
```

---

### Task 3: API — Auth Routes

**Files:**
- Create: `api/src/routes/auth/auth.routes.ts`
- Create: `api/src/routes/auth/auth.service.ts`
- Create: `api/src/routes/auth/auth.schema.ts`
- Modify: `api/src/server.ts` (register routes)

- [ ] **Create auth schema**

```typescript
// api/src/routes/auth/auth.schema.ts
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, underscore'),
  password: z.string().min(6, 'At least 6 characters'),
  display_name: z.string().max(50).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
```

- [ ] **Create auth service**

```typescript
// api/src/routes/auth/auth.service.ts
import { supabase } from '../../db/supabase.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { NotFoundError, ConflictError, UnauthorizedError } from '../../utils/errors.js';
import type { RegisterInput, LoginInput } from './auth.schema.js';

export class AuthService {
  async register(input: RegisterInput) {
    const { email, username, password, display_name } = input;

    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .maybeSingle();

    if (existing) throw new ConflictError('Email or username already exists');

    const password_hash = await hashPassword(password);

    const { data: user, error } = await supabase
      .from('users')
      .insert({ email, username, password_hash, display_name: display_name || username })
      .select('id, email, username, display_name, avatar_url, role, created_at')
      .single();

    if (error) throw error;
    return user;
  }

  async login(input: LoginInput) {
    const { email, password } = input;

    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (!user) throw new UnauthorizedError('Invalid email or password');

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const accessToken = signAccessToken({
      userId: user.id, role: user.role, permissions: [],
    });
    const refreshToken = signRefreshToken(user.id);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await supabase.from('user_sessions').insert({
      user_id: user.id,
      refresh_token: refreshToken,
      expires_at: expiresAt.toISOString(),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id, email: user.email, username: user.username,
        display_name: user.display_name, avatar_url: user.avatar_url,
        role: user.role, created_at: user.created_at,
      },
    };
  }

  async refresh(token: string) {
    let payload: { userId: string };
    try { payload = verifyRefreshToken(token); }
    catch { throw new UnauthorizedError('Invalid refresh token'); }

    const { data: session } = await supabase
      .from('user_sessions')
      .select('id, user_id')
      .eq('refresh_token', token)
      .gte('expires_at', new Date().toISOString())
      .single();

    if (!session) throw new UnauthorizedError('Session expired');

    const { data: user } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', session.user_id)
      .single();

    if (!user) throw new NotFoundError('User');

    // Rotate refresh token
    await supabase.from('user_sessions').delete().eq('id', session.id);

    const accessToken = signAccessToken({
      userId: user.id, role: user.role, permissions: [],
    });
    const refreshToken = signRefreshToken(user.id);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await supabase.from('user_sessions').insert({
      user_id: user.id,
      refresh_token: refreshToken,
      expires_at: expiresAt.toISOString(),
    });

    return { accessToken, refreshToken };
  }

  async logout(refreshToken: string) {
    await supabase.from('user_sessions').delete().eq('refresh_token', refreshToken);
  }
}
```

- [ ] **Create auth routes**

```typescript
// api/src/routes/auth/auth.routes.ts
import type { FastifyInstance } from 'fastify';
import { AuthService } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.schema.js';
import { ValidationError } from '../../utils/errors.js';

const authService = new AuthService();

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/v1/auth/register', async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    const user = await authService.register(parsed.data);
    return reply.status(201).send({ data: user });
  });

  app.post('/api/v1/auth/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    const result = await authService.login(parsed.data);
    return reply.send(result);
  });

  app.post('/api/v1/auth/refresh', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };
    if (!refreshToken) throw new ValidationError([{ field: 'refreshToken', message: 'Required' }]);
    const result = await authService.refresh(refreshToken);
    return reply.send(result);
  });

  app.post('/api/v1/auth/logout', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };
    if (refreshToken) await authService.logout(refreshToken);
    return reply.status(204).send();
  });
}
```

- [ ] **Register routes in server.ts**

```typescript
// In api/src/server.ts — after plugin registrations, before app.listen()
import { authRoutes } from './routes/auth/auth.routes.js';
await app.register(authRoutes);
```

---

### Task 4: API — Stories + Chapters Routes

**Files:**
- Create: `api/src/routes/stories/story.routes.ts`
- Create: `api/src/routes/stories/story.service.ts`
- Create: `api/src/routes/stories/story.schema.ts`
- Create: `api/src/routes/stories/chapter.routes.ts`
- Create: `api/src/routes/stories/chapter.service.ts`

- [ ] **Create story schema**

```typescript
// api/src/routes/stories/story.schema.ts
import { z } from 'zod';

export const createStorySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).default(''),
  genre_ids: z.array(z.string().uuid()).max(5).default([]),
  is_mature: z.boolean().default(false),
});

export const updateStorySchema = createStorySchema.partial();

export const storyQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().positive().max(100).default(20),
  sort: z.enum(['latest', 'popular', 'rating']).default('latest'),
  genre: z.string().optional(),
  search: z.string().optional(),
  status: z.enum(['ongoing', 'completed', 'paused']).optional(),
});

export type CreateStoryInput = z.infer<typeof createStorySchema>;
export type StoryQueryInput = z.infer<typeof storyQuerySchema>;
```

- [ ] **Create story service**

```typescript
// api/src/routes/stories/story.service.ts
import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';
import type { CreateStoryInput, StoryQueryInput } from './story.schema.js';

export class StoryService {
  async list(query: StoryQueryInput) {
    let dbQuery = supabase
      .from('stories')
      .select('*, genres:story_genres(genre:genres(id, name, slug))', { count: 'exact' });

    if (query.search) {
      dbQuery = dbQuery.textSearch('title', query.search, { config: 'simple' });
    }
    if (query.genre) {
      dbQuery = dbQuery.contains('story_genres.genre.slug', query.genre);
    }
    if (query.status) {
      dbQuery = dbQuery.eq('status', query.status);
    }

    const sortMap = {
      latest: { column: 'created_at', ascending: false },
      popular: { column: 'view_count', ascending: false },
      rating: { column: 'avg_rating', ascending: false },
    };
    const sort = sortMap[query.sort];
    dbQuery = dbQuery.order(sort.column, { ascending: sort.ascending });

    const from = (query.page - 1) * query.per_page;
    const to = from + query.per_page - 1;
    dbQuery = dbQuery.range(from, to);

    const { data, error, count } = await dbQuery;
    if (error) throw error;

    return {
      data: data || [],
      total: count || 0,
      page: query.page,
      per_page: query.per_page,
      has_more: count ? from + query.per_page < count : false,
    };
  }

  async getBySlug(slug: string) {
    const { data: story, error } = await supabase
      .from('stories')
      .select('*, genres:story_genres(genre:genres(id, name, slug))')
      .eq('slug', slug)
      .single();

    if (error || !story) throw new NotFoundError('Story', slug);
    return story;
  }

  async create(input: CreateStoryInput, authorId: string) {
    const slug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const { data: story, error } = await supabase
      .from('stories')
      .insert({
        title: input.title,
        slug,
        description: input.description,
        author_id: authorId,
        is_mature: input.is_mature,
      })
      .select()
      .single();

    if (error) throw error;

    if (input.genre_ids.length > 0) {
      await supabase.from('story_genres').insert(
        input.genre_ids.map(genre_id => ({ story_id: story.id, genre_id }))
      );
    }

    return story;
  }
}
```

- [ ] **Create story routes**

```typescript
// api/src/routes/stories/story.routes.ts
import type { FastifyInstance } from 'fastify';
import { StoryService } from './story.service.js';
import { createStorySchema, storyQuerySchema } from './story.schema.js';
import { ValidationError } from '../../utils/errors.js';
import { authenticate } from '../../middleware/auth.js';

const storyService = new StoryService();

export async function storyRoutes(app: FastifyInstance) {
  app.get('/api/v1/stories', async (request) => {
    const parsed = storyQuerySchema.safeParse(request.query);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    return storyService.list(parsed.data);
  });

  app.get('/api/v1/stories/:slug', async (request) => {
    const { slug } = request.params as { slug: string };
    return storyService.getBySlug(slug);
  });

  app.post('/api/v1/stories', { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = createStorySchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    const story = await storyService.create(parsed.data, request.user!.userId);
    return reply.status(201).send({ data: story });
  });
}
```

- [ ] **Create chapter service**

```typescript
// api/src/routes/stories/chapter.service.ts
import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';

export class ChapterService {
  async listByStory(storySlug: string) {
    const { data: story } = await supabase
      .from('stories')
      .select('id')
      .eq('slug', storySlug)
      .single();

    if (!story) throw new NotFoundError('Story', storySlug);

    const { data: chapters, error } = await supabase
      .from('chapters')
      .select('id, chapter_number, title, word_count, is_paid, price, created_at')
      .eq('story_id', story.id)
      .eq('status', 'published')
      .order('chapter_number', { ascending: true });

    if (error) throw error;
    return chapters || [];
  }

  async getChapter(storySlug: string, chapterNum: number) {
    const { data: story } = await supabase
      .from('stories')
      .select('id, title, slug')
      .eq('slug', storySlug)
      .single();

    if (!story) throw new NotFoundError('Story', storySlug);

    const { data: chapter, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('story_id', story.id)
      .eq('chapter_number', chapterNum)
      .eq('status', 'published')
      .single();

    if (error || !chapter) throw new NotFoundError('Chapter', `${chapterNum}`);

    // Get prev/next
    const { data: prev } = await supabase
      .from('chapters')
      .select('chapter_number')
      .eq('story_id', story.id)
      .eq('status', 'published')
      .lt('chapter_number', chapterNum)
      .order('chapter_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: next } = await supabase
      .from('chapters')
      .select('chapter_number')
      .eq('story_id', story.id)
      .eq('status', 'published')
      .gt('chapter_number', chapterNum)
      .order('chapter_number', { ascending: true })
      .limit(1)
      .maybeSingle();

    return {
      ...chapter,
      story_title: story.title,
      story_slug: story.slug,
      prev_chapter_num: prev?.chapter_number || null,
      next_chapter_num: next?.chapter_number || null,
    };
  }
}
```

- [ ] **Create chapter routes**

```typescript
// api/src/routes/stories/chapter.routes.ts
import type { FastifyInstance } from 'fastify';
import { ChapterService } from './chapter.service.js';

const chapterService = new ChapterService();

export async function chapterRoutes(app: FastifyInstance) {
  app.get('/api/v1/stories/:slug/chapters', async (request) => {
    const { slug } = request.params as { slug: string };
    return chapterService.listByStory(slug);
  });

  app.get('/api/v1/stories/:slug/chapters/:num', async (request) => {
    const { slug, num } = request.params as { slug: string; num: string };
    return chapterService.getChapter(slug, parseInt(num, 10));
  });
}
```

- [ ] **Register routes in server.ts**

```typescript
import { storyRoutes } from './routes/stories/story.routes.js';
import { chapterRoutes } from './routes/stories/chapter.routes.js';
await app.register(storyRoutes);
await app.register(chapterRoutes);
```

---

### Task 5: Web — UI Components Library

**Files:**
- Create: `web/src/components/ui/button.tsx`
- Create: `web/src/components/ui/input.tsx`
- Create: `web/src/components/ui/card.tsx`
- Create: `web/src/components/ui/modal.tsx`
- Create: `web/src/components/ui/toast.tsx`
- Create: `web/src/components/ui/skeleton.tsx`
- Create: `web/src/components/ui/pagination.tsx`

- [ ] **Create Button component**

```typescript
'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary', size = 'md', loading, children, className = '', disabled, ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-radius font-medium cursor-pointer transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<string, string> = {
    primary: 'bg-accent text-white shadow-[0_0_20px_rgba(255,90,0,0.15)] hover:bg-accent-hover hover:shadow-[0_0_30px_rgba(255,90,0,0.3)]',
    outline: 'bg-none text-text-secondary border border-border hover:border-accent hover:text-accent',
    ghost: 'bg-none text-text-secondary hover:text-accent hover:bg-accent-light',
    danger: 'bg-[#dc2626] text-white hover:bg-[#b91c1c]',
    success: 'bg-[#16a34a] text-white hover:bg-[#15803d]',
  };

  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2 text-sm',
    lg: 'px-7 py-3 text-base',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="animate-spin size-4 border-2 border-current border-t-transparent rounded-full" />}
      {children}
    </button>
  );
}
```

- [ ] **Create Input component**

```typescript
'use client';

import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-medium text-text-secondary">{label}</label>}
      <input
        className={`w-full px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none transition-colors focus:border-accent placeholder:text-text-tertiary ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
```

- [ ] **Create Card component**

```typescript
import type { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`bg-bg-card border border-border rounded-radius-lg overflow-hidden transition-shadow duration-200 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardCover({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`w-full aspect-[3/4] bg-accent-light flex items-center justify-center text-accent text-3xl relative ${className}`}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <div className={`p-3 ${className}`}>{children}</div>;
}
```

- [ ] **Create Modal component**

```typescript
'use client';

import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-bg-card rounded-radius-lg p-6 w-[480px] max-w-[90vw] border border-border">
        <h3 className="text-base font-semibold mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Create Toast component**

```typescript
'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastContextType {
  toast: (message: string, type?: ToastItem['type']) => void;
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} });

export function useToast() { return useContext(ToastContext); }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = Date.now();
    setItems(prev => [...prev, { id, message, type }]);
    setTimeout(() => setItems(prev => prev.filter(i => i.id !== id)), 5000);
  }, []);

  const typeStyles: Record<string, string> = {
    success: 'bg-[#16a34a]',
    error: 'bg-[#dc2626]',
    info: 'bg-accent',
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
        {items.map(item => (
          <div
            key={item.id}
            className={`${typeStyles[item.type]} text-white px-4 py-2.5 rounded-radius text-sm shadow-lg animate-[slideIn_0.2s_ease]`}
          >
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
```

- [ ] **Create Skeleton component**

```typescript
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-border rounded-radius ${className}`} />;
}

export function StoryCardSkeleton() {
  return (
    <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
      <Skeleton className="w-full aspect-[3/4]" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}
```

- [ ] **Create Pagination component**

```typescript
'use client';

import { Button } from './button';

interface PaginationProps {
  page: number;
  perPage: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, perPage, total, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / perPage);
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between mt-3">
      <span className="text-xs text-text-tertiary">
        {(page - 1) * perPage + 1}-{Math.min(page * perPage, total)} / {total}
      </span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          ‹ Trước
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Sau ›
        </Button>
      </div>
    </div>
  );
}
```

---

### Task 6: Web — Layout Components + proxy.ts

**Files:**
- Create: `web/proxy.ts`
- Create: `web/src/components/layout/header.tsx`
- Create: `web/src/components/layout/footer.tsx`
- Modify: `web/src/app/layout.tsx`

- [ ] **Create proxy.ts (Next.js 16 middleware replacement)**

```typescript
// web/proxy.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't need auth redirect
  const publicPaths = ['/login', '/register', '/'];
  if (publicPaths.includes(pathname) || pathname.startsWith('/truyen/') || pathname.startsWith('/doc/')) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

- [ ] **Create Header component**

```typescript
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
  { href: '/', label: 'Khám phá' },
  { href: '/bang-xep-hang', label: 'BXH' },
  { href: '/cua-hang', label: 'Cửa hàng' },
  { href: '/dashboard', label: 'Cá nhân' },
];

export function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  return (
    <header className="sticky top-0 z-50 bg-bg-header border-b border-border">
      <div className="max-w-[1200px] mx-auto flex items-center h-14 px-6 gap-8">
        <Link href="/" className="text-xl font-bold text-accent tracking-tight no-underline">
          Truyện IO
        </Link>

        <nav className="flex gap-6">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors no-underline ${
                pathname === item.href ? 'text-accent' : 'text-text-secondary hover:text-accent'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center bg-bg border border-border rounded-radius px-3 h-9 w-[220px]">
            <input
              type="text"
              placeholder="Tìm truyện..."
              className="border-none bg-none outline-none text-text text-xs w-full font-sans"
            />
          </div>
          <button onClick={toggleTheme} className="bg-none border-none text-text-secondary cursor-pointer text-lg p-1 leading-none">
            {theme === 'light' ? '☀' : '☾'}
          </button>
          <Link
            href="/login"
            className="size-8 rounded-full bg-accent-light flex items-center justify-center text-accent text-xs font-semibold no-underline"
          >
            ĐN
          </Link>
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Create Footer component**

```typescript
export function Footer() {
  return (
    <footer className="border-t border-border py-8 px-6 mt-15 text-center text-xs text-text-tertiary">
      Truyện IO · Nền tảng truyện chữ trực tuyến · Mọi nội dung thuộc về tác giả
    </footer>
  );
}
```

- [ ] **Update root layout**

```tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { QueryProvider } from '@/lib/query-provider';
import { ToastProvider } from '@/components/ui/toast';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import './globals.css';

const inter = Inter({ subsets: ['vietnamese', 'latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: { default: 'Truyện IO', template: '%s · Truyện IO' },
  description: 'Nền tảng truyện chữ trực tuyến',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${inter.variable} h-full antialiased`} data-theme="light">
      <body className="min-h-full flex flex-col bg-bg text-text font-sans">
        <QueryProvider>
          <ToastProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
```

---

### Task 7: Web — Custom Hooks + API Integration

**Files:**
- Create: `web/src/hooks/use-auth.ts`
- Create: `web/src/hooks/use-stories.ts`

- [ ] **Create auth hooks**

```typescript
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface LoginInput { email: string; password: string; }
interface RegisterInput { email: string; username: string; password: string; display_name?: string; }
interface AuthResult { accessToken: string; refreshToken: string; user: any; }

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => api.post<AuthResult>('/api/v1/auth/login', input),
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      queryClient.setQueryData(['me'], data.user);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (input: RegisterInput) => api.post<{ data: any }>('/api/v1/auth/register', input),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      const refreshToken = localStorage.getItem('refreshToken');
      return api.post('/api/v1/auth/logout', { refreshToken });
    },
    onSuccess: () => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      queryClient.setQueryData(['me'], null);
    },
  });
}
```

- [ ] **Create stories hooks**

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface StoryCard {
  id: string; title: string; slug: string; cover_url: string | null;
  avg_rating: number; chapter_count: number; latest_chapter_num: number | null;
  genres: string[];
}

interface StoryListResponse {
  data: StoryCard[]; total: number; page: number; per_page: number; has_more: boolean;
}

export function useStories(params: { page?: number; sort?: string } = {}) {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.sort) searchParams.set('sort', params.sort);

  return useQuery({
    queryKey: ['stories', params],
    queryFn: () => api.get<StoryListResponse>(`/api/v1/stories?${searchParams}`),
  });
}

export function useStory(slug: string) {
  return useQuery({
    queryKey: ['story', slug],
    queryFn: () => api.get<any>(`/api/v1/stories/${slug}`),
    enabled: !!slug,
  });
}

export function useChapters(slug: string) {
  return useQuery({
    queryKey: ['chapters', slug],
    queryFn: () => api.get<any[]>(`/api/v1/stories/${slug}/chapters`),
    enabled: !!slug,
  });
}

export function useChapter(slug: string, chapterNum: number) {
  return useQuery({
    queryKey: ['chapter', slug, chapterNum],
    queryFn: () => api.get<any>(`/api/v1/stories/${slug}/chapters/${chapterNum}`),
    enabled: !!slug && !!chapterNum,
  });
}
```

---

### Task 8: Web — Homepage

**Files:**
- Create: `web/src/components/story/story-card.tsx`
- Create: `web/src/components/story/story-grid.tsx`
- Create: `web/src/components/story/hero-section.tsx`
- Modify: `web/src/app/page.tsx`

- [ ] **Create StoryCard component**

```typescript
import Link from 'next/link';
import { Card, CardCover, CardBody } from '@/components/ui/card';

interface StoryCardProps {
  title: string;
  slug: string;
  avg_rating: number;
  chapter_count: number;
  latest_chapter_num: number | null;
  is_new?: boolean;
  is_hot?: boolean;
}

export function StoryCard({ title, slug, avg_rating, chapter_count, is_new, is_hot }: StoryCardProps) {
  return (
    <Link href={`/truyen/${slug}`} className="no-underline">
      <Card className="hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
        <CardCover>
          {(is_new || is_hot) && (
            <span className="absolute top-2 left-2 bg-accent text-white text-[10px] font-semibold px-2 py-0.5 rounded-[3px] tracking-wide shadow-[0_0_12px_rgba(255,90,0,0.4)]">
              {is_new ? 'Mới' : 'Hot'}
            </span>
          )}
          📖
        </CardCover>
        <CardBody>
          <div className="text-xs font-semibold leading-tight mb-1 line-clamp-2">{title}</div>
          <div className="text-[11px] text-text-tertiary flex gap-2 items-center">
            <span className="text-accent font-medium">★ {avg_rating}</span>
            <span className="text-border">·</span>
            <span>{chapter_count} chương</span>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}
```

- [ ] **Create StoryGrid component**

```typescript
import type { ReactNode } from 'react';

interface StoryGridProps {
  children: ReactNode;
}

export function StoryGrid({ children }: StoryGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 max-sm:gap-3">
      {children}
    </div>
  );
}
```

- [ ] **Update homepage**

```tsx
import { StoryCard } from '@/components/story/story-card';
import { StoryGrid } from '@/components/story/story-grid';

const FEATURED_STORIES = [
  { title: 'Đế Vương Thiên Hạ', slug: 'de-vuong-thien-ha', rating: 4.8, chapters: 123, is_new: true },
  { title: 'Vạn Cổ Đệ Nhất Kiếm', slug: 'van-co-de-nhat-kiem', rating: 4.6, chapters: 89 },
  { title: 'Thần Đồng Tu Tiên', slug: 'than-dong-tu-tien', rating: 4.7, chapters: 256, is_new: true },
  { title: 'Cửu Tinh Thiên Thư', slug: 'cuu-tinh-thien-thu', rating: 4.5, chapters: 178 },
  { title: 'Bất Diệt Thần Vương', slug: 'bat-diet-than-vuong', rating: 4.4, chapters: 312 },
  { title: 'Thiên Hạ Vô Địch', slug: 'thien-ha-vo-dich', rating: 4.9, chapters: 431, is_hot: true },
];

export default function HomePage() {
  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      {/* Hero */}
      <div className="bg-bg-card border border-border rounded-radius-lg p-8 mb-10 flex gap-8 max-md:flex-col max-md:items-center max-md:text-center max-md:p-5">
        <div className="w-[200px] aspect-[3/4] flex-shrink-0 bg-accent-light rounded-radius flex items-center justify-center text-accent text-5xl max-md:w-[140px]">
          📖
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold mb-1 tracking-tight">Đế Vương Thiên Hạ</h1>
          <p className="text-text-secondary text-sm mb-3">Tác giả · Tàng Thư Viện</p>
          <div className="flex gap-1.5 flex-wrap mb-4">
            {['Kiếm Hiệp', 'Huyền Huyễn', 'Ngôn Tình'].map(tag => (
              <span key={tag} className="text-[11px] px-2.5 py-0.5 rounded-[3px] bg-accent-light text-accent font-medium border border-border">
                {tag}
              </span>
            ))}
          </div>
          <p className="text-text-secondary text-sm leading-relaxed mb-5 line-clamp-3">
            Chàng trai trẻ xuyên không vào thế giới tu chân, mang theo trí nhớ của kiếp trước để bước lên con đường chinh phục thiên hạ.
          </p>
          <div className="flex gap-2.5">
            <button className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-radius text-sm font-medium bg-accent text-white shadow-[0_0_20px_rgba(255,90,0,0.15)] hover:bg-accent-hover hover:shadow-[0_0_30px_rgba(255,90,0,0.3)] cursor-pointer border-none transition-all duration-150">
              Đọc từ đầu
            </button>
            <button className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-radius text-sm font-medium bg-none text-text-secondary border border-border hover:border-accent hover:text-accent cursor-pointer transition-all duration-150">
              Theo dõi
            </button>
          </div>
        </div>
      </div>

      {/* Featured */}
      <h2 className="text-lg font-semibold mb-5 tracking-tight">
        Truyện <span className="text-accent">đề cử</span>
      </h2>
      <StoryGrid>
        {FEATURED_STORIES.map(story => (
          <StoryCard
            key={story.slug}
            title={story.title}
            slug={story.slug}
            avg_rating={story.rating}
            chapter_count={story.chapters}
            latest_chapter_num={null}
            is_new={story.is_new}
            is_hot={story.is_hot}
          />
        ))}
      </StoryGrid>
    </div>
  );
}
```

---

### Task 9: Web — Auth Pages

**Files:**
- Create: `web/src/app/(auth)/layout.tsx`
- Create: `web/src/app/(auth)/login/page.tsx`
- Create: `web/src/app/(auth)/register/page.tsx`

- [ ] **Create auth layout**

```tsx
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-56px-80px)] px-4 py-12">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
```

- [ ] **Create login page**

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/use-auth';
import { useToast } from '@/components/ui/toast';

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login.mutateAsync({ email, password });
      toast('Đăng nhập thành công', 'success');
      router.push('/');
    } catch (err: any) {
      toast(err?.message || 'Đăng nhập thất bại', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold text-center mb-6">Đăng nhập</h1>
      <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      <Input label="Mật khẩu" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
      <Button type="submit" className="w-full" loading={login.isPending}>
        Đăng nhập
      </Button>
      <p className="text-xs text-center text-text-tertiary mt-4">
        Chưa có tài khoản? <Link href="/register" className="text-accent no-underline hover:underline">Đăng ký</Link>
      </p>
    </form>
  );
}
```

- [ ] **Create register page**

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRegister } from '@/hooks/use-auth';
import { useToast } from '@/components/ui/toast';

export default function RegisterPage() {
  const router = useRouter();
  const register = useRegister();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: '', username: '', password: '', display_name: '' });
  const [error, setError] = useState('');

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register.mutateAsync(form);
      toast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
      router.push('/login');
    } catch (err: any) {
      setError(err?.message || 'Đăng ký thất bại');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold text-center mb-6">Đăng ký</h1>
      {error && <p className="text-xs text-red-500 text-center">{error}</p>}
      <Input label="Email" type="email" value={form.email} onChange={update('email')} required />
      <Input label="Tên đăng nhập" value={form.username} onChange={update('username')} required minLength={3} />
      <Input label="Tên hiển thị" value={form.display_name} onChange={update('display_name')} />
      <Input label="Mật khẩu" type="password" value={form.password} onChange={update('password')} required minLength={6} />
      <Button type="submit" className="w-full" loading={register.isPending}>
        Đăng ký
      </Button>
      <p className="text-xs text-center text-text-tertiary mt-4">
        Đã có tài khoản? <Link href="/login" className="text-accent no-underline hover:underline">Đăng nhập</Link>
      </p>
    </form>
  );
}
```

---

### Task 10: Web — Story Detail Page

**Files:**
- Create: `web/src/app/(public)/truyen/[slug]/page.tsx`

- [ ] **Create story detail page**

```tsx
import { StoryDetailContent } from './content';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: slug.replace(/-/g, ' ') };
}

export default async function StoryDetailPage({ params }: Props) {
  const { slug } = await params;
  return <StoryDetailContent slug={slug} />;
}
```

- [ ] **Create story detail client content**

```tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStory, useChapters } from '@/hooks/use-stories';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export function StoryDetailContent({ slug }: { slug: string }) {
  const { data: story, isLoading } = useStory(slug);
  const { data: chapters } = useChapters(slug);
  const [showAll, setShowAll] = useState(false);

  if (isLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-8 animate-pulse">
        <div className="bg-bg-card border border-border rounded-radius-lg p-8 flex gap-8">
          <Skeleton className="w-[200px] aspect-[3/4] rounded-radius" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-text-secondary">Truyện không tồn tại</h1>
        <Link href="/" className="text-accent text-sm mt-4 inline-block">Về trang chủ</Link>
      </div>
    );
  }

  const displayedChapters = showAll ? chapters : chapters?.slice(0, 20);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <div className="bg-bg-card border border-border rounded-radius-lg p-8 mb-10 flex gap-8 max-md:flex-col max-md:p-5">
        <div className="w-[200px] aspect-[3/4] flex-shrink-0 bg-accent-light rounded-radius flex items-center justify-center text-accent text-5xl max-md:w-[140px]">
          📖
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold mb-1 tracking-tight">{story.title}</h1>
          <p className="text-text-secondary text-sm mb-3">Tác giả · {story.author_name || 'Ẩn danh'}</p>
          {story.genres?.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mb-4">
              {story.genres.map((g: any) => (
                <span key={g.genre?.id || g.id} className="text-[11px] px-2.5 py-0.5 rounded-[3px] bg-accent-light text-accent font-medium border border-border">
                  {g.genre?.name || g.name}
                </span>
              ))}
            </div>
          )}
          <p className="text-text-secondary text-sm leading-relaxed mb-5 line-clamp-3">{story.description}</p>
          <div className="flex gap-4 text-xs text-text-tertiary mb-5">
            <span>★ {story.avg_rating}</span>
            <span>{story.view_count || 0} lượt xem</span>
            <span>{story.follow_count || 0} theo dõi</span>
          </div>
          <div className="flex gap-2.5">
            {chapters && chapters.length > 0 && (
              <Link href={`/doc/${slug}/${chapters[0].chapter_number}`}>
                <Button>Đọc từ đầu</Button>
              </Link>
            )}
            <Button variant="outline">Theo dõi</Button>
          </div>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-5 tracking-tight">Danh sách <span className="text-accent">chương</span></h2>
      {chapters && chapters.length > 0 ? (
        <>
          <div className="flex flex-col max-w-[600px]">
            {displayedChapters.map((ch: any) => (
              <Link
                key={ch.id}
                href={`/doc/${slug}/${ch.chapter_number}`}
                className="flex items-center justify-between px-4 py-2.5 border-b border-border hover:bg-accent-light transition-colors no-underline first:border-t"
              >
                <div>
                  <div className="text-xs font-medium">
                    Chương {ch.chapter_number}{ch.title ? `: ${ch.title}` : ''}
                  </div>
                  <div className="text-[11px] text-text-tertiary">{ch.word_count} từ</div>
                </div>
                {ch.is_paid && <span className="text-xs text-accent font-semibold">{ch.price} Xu</span>}
              </Link>
            ))}
          </div>
          {chapters.length > 20 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="mt-4 text-xs text-accent bg-none border-none cursor-pointer hover:underline"
            >
              {showAll ? 'Thu gọn' : `Xem tất cả ${chapters.length} chương`}
            </button>
          )}
        </>
      ) : (
        <p className="text-sm text-text-tertiary">Chưa có chương nào.</p>
      )}
    </div>
  );
}
```

---

### Task 11: Web — Reading Page

**Files:**
- Create: `web/src/app/(public)/doc/[slug]/[chapterNum]/page.tsx`
- Create: `web/src/app/(public)/doc/[slug]/[chapterNum]/content.tsx`

- [ ] **Create reading page**

```tsx
import type { Metadata } from 'next';
import { ChapterContent } from './content';

interface Props {
  params: Promise<{ slug: string; chapterNum: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, chapterNum } = await params;
  return {
    title: `Chương ${chapterNum}`,
    description: `Đọc chương ${chapterNum} của truyện ${slug.replace(/-/g, ' ')}`,
  };
}

export default async function ChapterPage({ params }: Props) {
  const { slug, chapterNum } = await params;
  return <ChapterContent slug={slug} chapterNum={parseInt(chapterNum, 10)} />;
}
```

- [ ] **Create reading client content**

```tsx
'use client';

import Link from 'next/link';
import { useChapter } from '@/hooks/use-stories';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export function ChapterContent({ slug, chapterNum }: { slug: string; chapterNum: number }) {
  const { data: chapter, isLoading } = useChapter(slug, chapterNum);

  if (isLoading) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-10 space-y-6 animate-pulse">
        <Skeleton className="h-8 w-1/2 mx-auto" />
        <Skeleton className="h-4 w-1/3 mx-auto" />
        <div className="space-y-3 mt-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-text-secondary">Chương không tồn tại</h1>
        <Link href={`/truyen/${slug}`} className="text-accent text-sm mt-4 inline-block">Về trang truyện</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[720px] mx-auto px-6 py-10">
      <h1 className="text-xl font-bold text-center mb-1 tracking-tight">{chapter.story_title}</h1>
      <p className="text-sm text-text-secondary text-center mb-8">
        Chương {chapter.chapter_number}{chapter.title ? `: ${chapter.title}` : ''}
      </p>

      <div className="text-base leading-[1.9] text-text space-y-[1.2em]">
        {chapter.content.split('\n').map((p: string, i: number) => (
          <p key={i}>{p || '\u00A0'}</p>
        ))}
      </div>

      <div className="flex justify-between mt-10 gap-3">
        {chapter.prev_chapter_num ? (
          <Link href={`/doc/${slug}/${chapter.prev_chapter_num}`} className="flex-1">
            <Button variant="outline" className="w-full justify-center">‹ Chương trước</Button>
          </Link>
        ) : <div className="flex-1" />}
        {chapter.next_chapter_num ? (
          <Link href={`/doc/${slug}/${chapter.next_chapter_num}`} className="flex-1">
            <Button className="w-full justify-center">Chương sau ›</Button>
          </Link>
        ) : <div className="flex-1" />}
      </div>
    </div>
  );
}
```

---

### Task 12: Web — API Client Update for Auth

**Files:**
- Modify: `web/src/lib/api-client.ts`

- [ ] **Update API client with auth token support**

```typescript
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
  constructor(public status: number, public body: any) {
    super(
      typeof body === 'object' && body && 'detail' in body
        ? String((body as { detail: string }).detail)
        : `API error ${status}`,
    );
    this.name = 'ApiError';
  }
}

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);

    // Auto-refresh on 401
    if (res.status === 401 && token) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const refreshRes = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          });
          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            localStorage.setItem('accessToken', refreshData.accessToken);
            localStorage.setItem('refreshToken', refreshData.refreshToken);
            // Retry original request
            const retryRes = await fetch(`${BASE_URL}${path}`, {
              ...options,
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${refreshData.accessToken}`,
                ...options.headers,
              },
            });
            if (retryRes.ok) {
              if (retryRes.status === 204) return undefined as T;
              return retryRes.json();
            }
          }
        } catch { /* refresh failed */ }
      }
    }

    throw new ApiError(res.status, body);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'POST', body: data ? JSON.stringify(data) : undefined }),
  patch: <T>(path: string, data: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
```

---

### Task 13: Verify Build

- [ ] **API typecheck**: `cd api && npm run typecheck`
- [ ] **Web build**: `cd web && npm run build`
- [ ] **Fix any compilation errors**
