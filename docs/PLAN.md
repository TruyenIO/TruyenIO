# Kế Hoạch Xây Dựng Truyện IO

> **Tên dự án:** Truyện IO  
> **Miền:** truyenio.vercel.app (tạm thời) → custom domain (sau)  
> **Stack:** Next.js (Vercel) + Fastify (Render) + Supabase (PostgreSQL) + Cloudflare R2 (storage) + VNPay  
> **Ngôn ngữ:** Vietnamese (UI/UX), codebase bằng TypeScript

---

## 1. Tổng Quan & Kiến Trúc

### 1.1 Mô Hình Kiến Trúc

```
Client (Next.js App Router)
  → Vercel Edge/CDN (ISR, caching)
    → Fastify API (Render)
      → Supabase PostgreSQL (DB)
      → Cloudflare R2 (images)
      → VNPay (payment gateway)
      → Resend (email)
```

### 1.2 Công Nghệ Chính

| Layer | Công Nghệ | Mục Đích |
|-------|-----------|----------|
| Frontend | Next.js 14+ App Router, Tailwind CSS v4, React Query v5 | Giao diện người dùng, SEO, caching |
| Backend | Fastify + TypeScript | REST API, middleware, business logic |
| Database | Supabase (PostgreSQL 15) | Lưu trữ dữ liệu, Row Level Security |
| Storage | Cloudflare R2 | Ảnh bìa truyện, avatar borders |
| Payment | VNPay | Thanh toán xu (VND) |
| Auth | JWT (15 phút) + Refresh cookie httpOnly (7 ngày) + bcrypt | Xác thực người dùng |
| Email | Resend (React Email) | Xác minh email, quên mật khẩu, thông báo |
| Cache | Upstash Redis (tùy chọn) + React Query + ISR | Tối ưu hiệu năng |
| Search | pg_trgm + unaccent (Supabase) | Tìm kiếm full-text không dấu |
| Audio | Web Speech API (trình duyệt) | Đọc truyện bằng giọng nói (zero server cost) |

---

## 2. Database Schema

### 2.1 Bảng Chính

```sql
-- Users & Auth
users (id UUID PK, email, username, password_hash, display_name, avatar_url, role: user/mod/admin, trust_score, created_at)
user_sessions (id UUID PK, user_id FK, refresh_token, device_info, expires_at, created_at)

-- Stories & Content
stories (id UUID PK, title, slug UNIQUE, author_id FK, description, status: ongoing/completed/paused, cover_url, avg_rating, view_count, follow_count, word_count, is_mature, is_verified, created_at)
story_genres (story_id FK, genre_id FK)
genres (id UUID PK, name, slug, description, icon)
chapters (id UUID PK, story_id FK, chapter_number INT, title, content TEXT, word_count INT, price INT DEFAULT 0, is_paid BOOL, status: draft/published/rejected, views INT, created_at)
chapter_purchases (user_id FK, chapter_id FK, gold_xu INT, created_at) -- UNIQUE(user_id, chapter_id)

-- Xu Economy & Payment
user_wallets (user_id PK, gold_xu INT DEFAULT 0, silver_xu INT DEFAULT 0, total_spent INT DEFAULT 0)
transactions (id UUID PK, user_id FK, type: topup/purchase/payout/referral/reward, amount INT, currency: gold/silver, reference_id, status: pending/completed/failed, created_at)
vnpay_transactions (id UUID PK, user_id FK, amount INT, xu_amount INT, txn_ref VARCHAR UNIQUE, status: pending/success/failed, bank_code, created_at)
system_config (key PK TEXT, value JSONB, updated_at)

-- Social & Interaction
comments (id UUID PK, user_id FK, chapter_id FK, parent_id FK, content TEXT, upvotes INT, is_spoiler BOOL, status: visible/hidden, created_at)
comment_votes (user_id FK, comment_id FK, vote: 1/-1, UNIQUE(user_id, comment_id))
reading_lists (id UUID PK, user_id FK, name, slug, is_public BOOL, is_default BOOL, sort_order INT)
reading_list_items (id UUID PK, list_id FK, story_id FK, added_at)
reading_history (user_id FK, chapter_id FK, story_id FK, progress FLOAT, last_read_at)

-- Gamification & Events
user_daily_checkins (user_id FK, checkin_date DATE, streak INT, claimed BOOL)
user_achievements (user_id FK, achievement_key TEXT, earned_at)
user_events (id UUID PK, user_id FK, event_id FK, data JSONB, created_at) PARTITION BY MONTH
events (id UUID PK, title, type, start_date, end_date, rewards JSONB, created_at)

-- Admin & Moderation
audit_logs (id UUID PK, admin_id FK, action TEXT, entity_type TEXT, entity_id UUID, old_value JSONB, new_value JSONB, created_at)
user_reports (id UUID PK, reporter_id FK, reported_id FK, reason TEXT, status: pending/resolved/dismissed, created_at)
chapter_error_reports (id UUID PK, user_id FK, chapter_id FK, description TEXT, status: pending/reviewed/resolved, silver_xu_reward INT)
avatar_borders (id UUID PK, name, css_class, price INT, preview_url, is_active BOOL, sort_order INT)
user_avatar_borders (user_id FK, border_id FK, is_equipped BOOL)
story_promotions (id UUID PK, story_id FK, tier: basic/premium/vip, price INT, start_date, end_date, created_at)

-- Referral & Notification
referrals (id UUID PK, referrer_id FK, referee_id FK, status: pending/completed, reward_amount INT, created_at)
notifications (id UUID PK, user_id FK, title TEXT, body TEXT, type TEXT, reference_id, is_read BOOL, created_at)
push_subscriptions (id UUID PK, user_id FK, endpoint TEXT, p256dh_key TEXT, auth_key TEXT, created_at)
```

### 2.2 Indexes & Partitions

- B-tree indexes on all FK columns
- Covering indexes for frequent queries (user_id, chapter_id, created_at)
- Keyset pagination indexes (id, created_at DESC)
- GiST indexes on content/text for full-text search
- UNIQUE indexes for idempotency (chapter_purchases, reading_list_items)
- user_events partitioned by month

---

## 3. Authentication & Authorization

### 3.1 Luồng Xác Thực

1. Đăng ký: email → password → gửi mail xác minh (Resend)
2. Đăng nhập: credentials → JWT access token (15 phút) + refresh cookie httpOnly (7 ngày)
3. Refresh: middleware tự động refresh khi token hết hạn
4. Quên mật khẩu: email → link reset (Resend)
5. Xác minh email: click link → verify token → active account

### 3.2 Phân Quyền

**3 cấp:** User → Mod → Admin  
**35+ quyền granular** (admin có thể gán cho bất kỳ user nào):

- `stories:create`, `stories:edit`, `stories:delete`, `stories:publish`, `stories:approve`
- `chapters:create`, `chapters:create_any`, `chapters:edit`, `chapters:delete`, `chapters:approve`
- `users:manage`, `users:ban`, `users:set_role`
- `comments:moderate`, `comments:delete`
- `reports:view`, `reports:resolve`
- `config:manage`, `config:view`
- `transactions:view`, `payouts:process`
- `events:manage`, `broadcast:send`
- `logs:view`, `analytics:view`

### 3.3 Middleware

```
verifyToken → checkRole(roles) → checkPermission(permission)
```

Fastify hooks: trênRequest cho access token validation.  
Route schemas có decorators cho role/permission requirements.

---

## 4. Frontend (Next.js)

### 4.1 Cấu Trúc Thư Mục

```
src/
├── app/
│   ├── (public)/      # Home, Browse, Search, Ranking, Story Detail, Reading
│   ├── (auth)/        # Login, Register, Forgot Password, Verify Email
│   ├── dashboard/     # User Dashboard (library, wallet, stats, settings)
│   ├── author/        # Author Dashboard (write, manage stories/chapters)
│   ├── mod/           # Mod Dashboard (approve, reports)
│   ├── admin/         # Admin Dashboard (config, users, content, analytics)
│   └── api/           # Next.js API routes (BFF, SSR data fetching)
├── components/
│   ├── ui/            # Button, Input, Card, Modal, Toast, Pagination
│   ├── layout/        # Header, Footer, Sidebar, Mobile Nav
│   ├── story/         # StoryCard, StoryGrid, ChapterList, HeroSection
│   ├── reader/        # ReaderSettings, AudioPlayer, ProgressBar, ThemePicker
│   ├── shop/          # XuPackCard, BorderShopItem, BadgeDisplay
│   └── admin/         # ConfigForm, UserTable, AuditLogList, MediaLibrary
├── lib/
│   ├── api/           # API client (fetch wrapper, React Query hooks)
│   ├── auth/          # JWT decode, refresh logic, middleware helpers
│   ├── db/            # Supabase client, queries
│   ├── payment/       # VNPay helpers, xu calculations
│   ├── cache/         # Revalidate helpers, CDN purge
│   └── utils/         # Format, validation, constants, cn()
├── hooks/             # Custom React hooks
├── stores/            # Zustand stores (reading settings, theme, UI)
└── types/             # TypeScript definitions
```

### 4.2 Component Architecture

- **Atomic Design**: atoms → molecules → organisms → templates → pages
- **Server Components** mặc định, **Client Components** khi cần tương tác
- **React Query** cho data fetching với staleTime phù hợp (30s-5 phút)
- **Optimistic Updates** cho follow, vote, bookmark

### 4.3 Layout & Responsive

- **Mobile-first** với Tailwind breakpoints (sm/md/lg/xl)
- iPhone SE đến 4K desktop
- iPad: adaptive split view
- PWA support (manifest, service worker)

### 4.4 SEO

- **schema.org/Book** và **schema.org/Chapter** structured data
- Dynamic OG tags per chapter (title, description, cover)
- Sitemap.xml tự động
- generateStaticParams cho popular stories (SSG)
- generateMetadata với title template

---

## 5. Reading Experience

### 5.1 Themes (5 themes)

1. **Light** (#f7f5f0 bg, #1a1a1a text)
2. **Dark** (#0d0d0d bg, #e8e4de text)
3. **Cream** (#f5f0e8 bg, #3d3229 text)
4. **Green** (#e8f0e8 bg, #2d3d29 text)
5. **Gray** (#e8e8e8 bg, #2a2a2a text)

### 5.2 Reader Settings (localStorage)

- Font size: 14-28px
- Font: Inter, Noto Sans, Merriweather, monospace (tối đa 4 font)
- Line spacing: 1.5-2.5
- Auto-scroll speed
- Swipe to change chapter (mobile)
- Progress bar (đọc đến đâu)
- Chapter transition animation

### 5.3 Audio (Web Speech API)

- Không tốn phí server
- Built-in browser voices (tiếng Việt nếu có)
- Play/pause, seek, speed control
- Settings persisted trong localStorage
- Không cho phép download

---

## 6. Xu Economy & Payment

### 6.1 Xu Types

| Type | Source | Usage |
|------|--------|-------|
| **Gold Xu** | VNPay top-up | Mở chapter, mua combo truyện |
| **Silver Xu** | Check-in, referral, events, error reports | Shop item, avatar border, badge |

### 6.2 Tỷ Giá

- 1,000 Gold Xu = 10,000đ (cơ bản)
- 5,000 Gold Xu = 50,000đ (phổ biến)
- 20,000 Gold Xu = 200,000đ (cao cấp)
- 100 Silver = 1 Gold (max 5 lần/ngày)
- Tất cả giá trị configurable qua system_config

### 6.3 VNPay Flow

1. User chọn gói Xu → tạo VNPay URL → redirect
2. VNPay callback → update transaction status
3. Hoàn thành → user nhận Gold Xu + Silver Xu bonus (nếu có event)
4. **Error recovery**: Cron reconcilation mỗi giờ + nút "Kiểm tra giao dịch"
5. **Race condition**: FOR UPDATE lock khi purchase

### 6.4 Revenue Split

- Mặc định: 50% platform / 50% author
- Admin có thể config trong system_config
- Author payout: min 200,000đ, bank/MoMo withdrawal

### 6.5 Chapter Pricing

- Story có **giá mặc định** (admin set)
- Chapter có thể override giá riêng
- Chapter free: 0 xu
- Chapter paid: 100-500 Gold Xu
- Combo: giá ưu đãi khi mua 50-100 chương

---

## 7. Batch Upload (TXT)

### 7.1 Quy Trình

1. **Upload file** .txt (drag & drop hoặc chọn)
2. **Phát hiện encoding** (jschardet) → tự động chuyển UTF-8
3. **Parse tiêu đề**: regex `/^chương\s+(\d+)\s*:\s*(.+)$/i` (hỗ trợ Chuong/CHUONG không dấu)
4. **Validate**: mỗi chapter ≥ 100 từ, nếu 100-300 từ → warning
5. **Split mode**: 1 file nhiều chapter → tự động tách
6. **Preview**: xem trước nội dung trước khi upload
7. **Progress bar**: real-time upload progress

### 7.2 Pipeline

```
Upload → Encoding detection → Parse headers → Validate content
  → Preview → Confirm → Insert DB → Clear cache
```

---

## 8. Admin Panel

### 8.1 Sidebar (badges)

- **Dashboard** - Thống kê tổng quan
- **Users** - CRUD user, set role, set permissions, ban
- **Content**
  - Stories - Duyệt/approve/reject, edit, delete
  - Chapters - Duyệt, edit, delete, renumber
  - Genres - CRUD
  - Comments - Moderate, delete
- **Shop**
  - Xu Packs - CRUD, giá
  - Avatar Borders - Thêm/sửa/xoá, CSS class, ảnh 200×200 PNG auto-resize
  - Badges - CRUD, điều kiện
- **Config** - Feature flags (~31 toggles), xu values, prices, rewards, tỷ giá
- **Từ nhạy cảm** - CRUD từ nhạy cảm + chọn chế độ hiển thị (slash/dot/star/similar) + bảng ký tự tương tự
- **Moderation** - Reports queue, error reports
- **Analytics** - Users, revenue, content, top authors
- **Email** - Soạn broadcast, email template editor (Resend + React Email)
- **Pages** - Terms, Privacy, About editor
- **System**
  - Audit log
  - Backup & maintenance
  - Health check
  - Export CSV/Excel

### 8.2 Feature Flags (~31)

```
checkin_enabled, referral_enabled, events_enabled, shop_enabled,
audio_enabled, comments_enabled, ranking_enabled, reading_lists_enabled,
push_notifications_enabled, captcha_required, mature_content_enabled,
author_payout_enabled, story_approval_required, batch_upload_enabled,
donate_enabled, search_enabled, preview_enabled, watermark_enabled,
screenshot_protection_enabled, multiple_languages_enabled, writing_contests,
topup_bonus_active, dark_mode_default, maintenance_mode, sensitive_word_filter_enabled
```

Mỗi flag có thể bật/tắt real-time qua system_config + Supabase Realtime.

---

## 9. Cache & Performance

### 9.1 Cache Layers

1. **ISR**: Next.js Incremental Static Regeneration (popular stories)
2. **React Query**: staleTime configurable, cache invalidation on mutation
3. **system_config**: in-memory cache + Supabase Realtime invalidation
4. **CDN**: Cloudflare cache purge on content update

### 9.2 Cache Invalidation Flow

```
Admin mutation → revalidateTag() + revalidatePath()
  → Config cache refresh → CDN purge
  → Supabase Realtime broadcast → all clients update
```

### 9.3 Pagination

- **Keyset pagination** cho large datasets (chapters, users, transactions)
- **OFFSET pagination** cho small datasets (genres, tags)
- Configurable per page: 10/20/50/100
- URL sync (search params)

---

## 10. Security

### 10.1 Anti-Crawl & Anti-DDoS

- Cloudflare WAF
- Rate limiting (Fastify + Redis/Upstash)
- CAPTCHA (toggle qua feature flag)
- Robots.txt restricted

### 10.2 Anti-Screenshot

- Overlay khi mouseleave/visibilitychange
- Watermark (username + timestamp)
- Disable copy, print, context menu
- *Note: có thể hạn chế share organic Facebook/Zalo*

### 10.3 Quét từ nhạy cảm khi hiển thị

Chạy ở **tầng hiển thị** (server component / API layer), không sửa nội dung gốc trong DB.

**Database:**
```sql
sensitive_words (
  id UUID PK,
  word TEXT NOT NULL UNIQUE,
  replacement_mode TEXT DEFAULT 'default',
    -- 'default' (dùng global) | 'slash' | 'dot' | 'star' | 'similar'
  is_active BOOL DEFAULT true,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

**system_config** thêm 3 key:
- `sensitive_word_filter_enabled` (bool)
- `sensitive_word_default_mode` ('slash' | 'dot' | 'star' | 'similar')
- `sensitive_word_similar_map` (JSON object)

Default `sensitive_word_similar_map`:
```json
{
  "a": "@",   "b": "8",    "e": "3",    "g": "9",
  "i": "1",   "o": "0",    "s": "$",    "t": "7",
  "ă": "a2",  "â": "a6",   "đ": "d9",   "ê": "e6",
  "ô": "o6",  "ơ": "o7",   "ư": "u7"
}
```

**4 chế độ hiển thị:**

| Mode | Input | Output |
|------|-------|--------|
| `slash` | "địt" | `đ//ị//t` |
| `dot` | "địt" | `đ...ị...t` |
| `star` | "địt" | `****` |
| `similar` | "địt" | `đị7` (nếu map t→7) |

**Cơ chế:**
- Filter lúc render (server component), không modify DB
- Cache danh sách từ trong memory (dùng **Trie/Aho-Corasick** cho multi-pattern matching), refresh khi admin thay đổi
- **Unicode normalization** (NFC) trước khi scan để xử lý đúng tiếng Việt có dấu
- **Whole-word matching**: chỉ match từ đứng độc lập, không match substring trong từ khác (tránh false positive)
- **Case-insensitive** scan
- Bảng ký tự tương tự global (admin config), mỗi từ có thể override mode
- Áp dụng cho: chapter content, story description, homepage preview
- Feature flag toggle on/off

### 10.4 Data Security

- Input sanitization (HTML entities)
- Prepared statements (Supabase)
- Row Level Security (phân quyền DB)
- FOR UPDATE lock (purchase race conditions)
- HttpOnly cookie + JWT short expiry

---

## 11. API Design

### 11.1 Endpoints

```
GET    /api/v1/stories              # List stories (filter, sort, search, paginate)
GET    /api/v1/stories/:slug        # Story detail
POST   /api/v1/stories              # Create story (author/admin/mod)
PATCH  /api/v1/stories/:slug        # Update story

GET    /api/v1/stories/:slug/chapters          # Chapter list
GET    /api/v1/stories/:slug/chapters/:num     # Chapter content
POST   /api/v1/stories/:slug/chapters          # Create chapter
POST   /api/v1/stories/:slug/chapters/batch    # Batch upload

POST   /api/v1/auth/register        # Register
POST   /api/v1/auth/login           # Login
POST   /api/v1/auth/refresh         # Refresh token
POST   /api/v1/auth/logout          # Logout
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
POST   /api/v1/auth/verify-email

POST   /api/v1/payment/topup        # Create VNPay URL
GET    /api/v1/payment/vnpay-callback
POST   /api/v1/payment/check-transaction

POST   /api/v1/xu/purchase-chapter  # Purchase chapter
POST   /api/v1/xu/exchange          # Silver → Gold
GET    /api/v1/xu/wallet            # Wallet balance
GET    /api/v1/xu/transactions      # Transaction history

GET    /api/v1/shop/packs           # Xu packs
GET    /api/v1/shop/borders         # Avatar borders
POST   /api/v1/shop/buy-item        # Buy shop item

POST   /api/v1/comments             # Create comment
GET    /api/v1/comments/:chapter_id # List comments
POST   /api/v1/comments/:id/vote    # Upvote/downvote

GET    /api/v1/ranking/stories      # Rankings
GET    /api/v1/ranking/users        # Top spender, translator

POST   /api/v1/checkin              # Daily check-in
POST   /api/v1/referral/claim       # Claim referral reward

GET    /api/v1/admin/config         # Get system config
PATCH  /api/v1/admin/config         # Update system config
GET    /api/v1/admin/users          # List users (admin)
PATCH  /api/v1/admin/users/:id      # Update user role/permissions
GET    /api/v1/admin/audit-log      # View audit log
POST   /api/v1/admin/broadcast      # Send broadcast notification
POST   /api/v1/admin/backup         # Trigger DB backup

# Sensitive Words
GET    /api/v1/admin/sensitive-words         # List sensitive words
POST   /api/v1/admin/sensitive-words         # Add word
PATCH  /api/v1/admin/sensitive-words/:id     # Update word
DELETE /api/v1/admin/sensitive-words/:id     # Delete word
POST   /api/v1/admin/sensitive-words/import  # Bulk import từ file TXT
GET    /api/v1/admin/sensitive-words/config  # Get similar_map + default_mode
PATCH  /api/v1/admin/sensitive-words/config  # Update similar_map + default_mode

POST   /api/v1/notifications/subscribe  # Web Push subscription
GET    /api/v1/notifications         # List notifications
PATCH  /api/v1/notifications/:id/read

GET    /api/v1/reading-lists        # User lists
POST   /api/v1/reading-lists        # Create list
POST   /api/v1/reading-lists/:id/items  # Add story
GET    /api/v1/reading-history      # Reading history
```

### 11.2 DTO Pattern

Mỗi view có DTO riêng, chỉ SELECT fields cần thiết:

```typescript
// Ví dụ StoryCardDTO (cho grid homepage)
interface StoryCardDTO {
  id: string;
  title: string;
  slug: string;
  cover_url: string | null;
  avg_rating: number;
  chapter_count: number;
  latest_chapter_num: number | null;
}

// StoryDetailDTO (cho trang chi tiết)
interface StoryDetailDTO extends StoryCardDTO {
  author_name: string;
  description: string;
  genres: string[];
  status: string;
  word_count: number;
  view_count: number;
  follow_count: number;
  is_mature: boolean;
  is_followed: boolean;
  chapters: ChapterCardDTO[];
}
```

---

## 12. UX Micro-Details

1. **Skeleton loading**: cards, list items, detail page
2. **Empty states**: "Chưa có truyện nào", icon + description
3. **404 page**: custom illustration + "Truyện không tồn tại"
4. **500 page**: "Có lỗi xảy ra" + retry button
5. **Breadcrumbs**: Trang chủ → Thể loại → Tên truyện
6. **Error boundaries**: per section, không crash cả trang
7. **Optimistic updates**: follow, vote, bookmark
8. **Debounce**: search input (300ms)
9. **Infinite scroll**: chapter list, comment list
10. **Keyboard shortcuts**: ← → chapter navigation, Space scroll
11. **Tooltips**: trên icon buttons
12. **Toast messages**: success/error/info (auto-dismiss)
13. **Confirmation dialogs**: "Bạn chắc chắn muốn xoá?"
14. **Accessibility**: ARIA labels, focus trap, keyboard nav
15. **Touch targets**: ≥ 44px trên mobile
16. **Smooth transitions**: page transitions, theme switch
17. **Progress save**: scroll position per chapter (localStorage)
18. **Auto-dismiss alerts**: 5 giây
19. **Cảnh báo 18+**: preview 20% + warning modal
20. **Chapter 100-300 từ warning**: "Chapter này khá ngắn"

---

## 13. Gamification

### 13.1 Daily Check-in

- Streak rewards: 1→7→14→30 ngày
- Silver Xu thưởng tăng dần theo streak
- Admin configurable rewards

### 13.2 Achievements

- "Mọt sách": đọc 100 chương
- "Nhà sưu tầm": follow 50 truyện
- "Cây viết mới": đăng 10 chương
- "Độc giả trung thành": check-in 30 ngày liên tiếp

### 13.3 User Levels/Tiers

- Dựa trên tổng Gold Xu đã tiêu
- Mỗi tier mở thêm perk (giảm giá, badge, border)

### 13.4 Referral

- Người giới thiệu: 50 Silver Xu (configurable)
- Người được giới thiệu: 20 Silver Xu (configurable)

---

## 14. Events System

- **Top-up bonus**: nạp xu tặng thêm % Silver/Gold
- **Reading contest**: đọc nhiều nhất tuần/tháng → thưởng
- **Writing contest**: viết truyện mới, chapter mới → vote → thưởng
- Admin có thể tạo event mới với reward configurable

---

## 15. Author Dashboard

- **Rich text editor**: đậm, nghiêng, heading, bullet list
- **Schedule release**: đặt giờ publish chapter
- **Auto-save drafts**: localStorage + periodic save to DB
- **Chapter manager**: reorder, edit, delete, view stats
- **Earnings**: doanh thu theo ngày/tuần/tháng, biểu đồ
- **Payout history**: lịch sử rút tiền, trạng thái

---

## 16. Optimizations

### 16.1 Frontend

- Brotli compression (Vercel)
- Lazy loading images (next/image)
- Dynamic imports (code splitting)
- Prefetch hover links
- Bundle analysis

### 16.2 Backend

- SELECT specific fields (DTO per view)
- Covering indexes
- Keyset pagination
- Connection pooling (Supabase pgBouncer)
- Rate limiting
- Response compression

### 16.3 Database

- Materialized views (ranking, recommendations)
- Partitioning (user_events)
- GiST indexes (full-text search)
- UNIQUE constraints (idempotency)
- Regular VACUUM + ANALYZE

---

## 17. Deployment

### 17.1 Stages

1. **MVP**: Homepage + Reading + Auth + Xu/VNPay + Admin basic
2. **Phase 2**: Comments + Gamification + Events + Recommendations
3. **Phase 3**: Multi-language + Native apps (tương lai)

### 17.2 Environments

| Environment | Domain | Purpose |
|-------------|--------|---------|
| Development | localhost:3000 | Local dev |
| Staging | staging.truyenio.vercel.app | Testing |
| Production | truyenio.vercel.app → custom | Live |

### 17.3 CI/CD

- GitHub Actions → lint → test → deploy Vercel + Render
- Preview deployments per PR
- Database migration scripts (Supabase)

---

## 18. Monitoring & Maintenance

- **Health check**: endpoint /api/v1/health
- **Audit log**: tất cả admin actions
- **Backup**: daily DB backup to R2, 30-day retention
- **Error tracking**: console.error + optional Sentry
- **Performance monitoring**: Vercel Analytics (tùy chọn)
- **Rate limit monitoring**: Cloudflare analytics

---

## 19. API Documentation

- Swagger/OpenAPI tại /docs
- Fastify Swagger plugin
- Request/Response schemas (TypeBox hoặc Zod)

---

## 20. Testing Strategy

- **Unit tests**: Vitest (logic, utils, hooks)
- **Component tests**: React Testing Library (components, pages)
- **API tests**: Supertest + Fastify (endpoints)
- **E2E**: Playwright (critical flows: auth, reading, payment)
- **Coverage target**: ≥ 80%

---

## 21. File Cấu Hình (.env.example)

```
# Database
DATABASE_URL=postgresql://...
SUPABASE_URL=...
SUPABASE_SERVICE_KEY=...

# Auth
JWT_SECRET=...
JWT_REFRESH_SECRET=...
BCRYPT_ROUNDS=12

# VNPay
VNPAY_TMN_CODE=...
VNPAY_HASH_SECRET=...
VNPAY_RETURN_URL=...

# Cloudflare
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=...
R2_PUBLIC_URL=...
CLOUDFLARE_API_TOKEN=...

# Email
RESEND_API_KEY=...

# Supabase
SUPABASE_ANON_KEY=...
SUPABASE_REALTIME_ENABLED=true

# Redis (optional)
REDIS_URL=...

# App
NEXT_PUBLIC_APP_URL=https://truyenio.vercel.app
NEXT_PUBLIC_SITE_NAME=Truyện IO
NEXT_PUBLIC_API_URL=...
```

---

## 22. Edge Cases & Fixes

- **Slug uniqueness**: counter tự động (truyen-1, truyen-2...)
- **Chapter 100-300 từ**: warning nhưng vẫn cho đăng
- **Idempotent purchase**: UNIQUE(user_id, chapter_id)
- **HTML entities**: sanitize input (strip tags)
- **Email service fail**: Retry 3 lần, fallback log
- **VNPay timeout**: Cron reconciliation + user check button
- **Race condition purchase**: FOR UPDATE row lock
- **Memory leak audio**: cleanup SpeechSynthesis instance
- **Config cache stale**: Supabase Realtime + periodic refresh

---

## 23. Milestones

| Phase | Tasks | Timeline |
|-------|-------|----------|
| **P0** | Scaffold project, DB schema, Auth, Homepage, Reading | Week 1-2 |
| **P1** | VNPay + Xu system, Story upload, Chapter list | Week 3-4 |
| **P2** | Admin panel, Mod tools, Batch upload | Week 5-6 |
| **P3** | Comments, Gamification, Shop, Events | Week 7-8 |
| **P4** | SEO, PWA, Performance, Testing, Launch | Week 9-10 |

---

## 24. Câu Hỏi Cần Quyết Định

- [x] Stack: Next.js + Fastify + Supabase + R2 + VNPay ✓
- [x] Payment: Xu system (Gold/Silver), không VIP ✓
- [x] Audio: Web Speech API (zero server cost) ✓
- [x] Theme: CSS variables global, 5 reading themes ✓
- [x] Anti-screenshot: giữ lại (dù hạn chế share) ✓
- [x] Email: Resend (React Email templates) ✓
- [x] Mod auto-publish: mod chapters:create_any auto-publish ✓
- [x] Cache: RevalidateTag + Supabase Realtime + CDN purge ✓

---

> **Tổng kết:** 80+ sections, sẵn sàng để bắt đầu coding.  
> **Next:** Scaffold Next.js + Fastify project, build DB schema, implement auth + reading core flow.
