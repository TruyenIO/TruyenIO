// ===== Auth =====
export interface JWTPayload {
  userId: string;
  role: UserRole;
  permissions: string[];
  iat?: number;
  exp?: number;
}

export type UserRole = 'user' | 'mod' | 'admin';

// ===== User =====
export interface UserDTO {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

// ===== Story =====
export interface StoryCardDTO {
  id: string;
  title: string;
  slug: string;
  cover_url: string | null;
  avg_rating: number;
  chapter_count: number;
  latest_chapter_num: number | null;
  genres: string[];
}

export interface StoryDetailDTO extends StoryCardDTO {
  author_name: string;
  description: string;
  status: StoryStatus;
  word_count: number;
  view_count: number;
  follow_count: number;
  is_mature: boolean;
  is_followed: boolean;
  chapters: ChapterCardDTO[];
}

export type StoryStatus = 'ongoing' | 'completed' | 'paused';

// ===== Chapter =====
export interface ChapterCardDTO {
  id: string;
  chapter_number: number;
  title: string;
  word_count: number;
  is_paid: boolean;
  price: number;
  created_at: string;
}

export interface ChapterDetailDTO extends ChapterCardDTO {
  content: string;
  story_id: string;
  story_title: string;
  story_slug: string;
  prev_chapter_num: number | null;
  next_chapter_num: number | null;
}

// ===== Sensitive Word =====
export type ReplacementMode = 'default' | 'slash' | 'dot' | 'star' | 'similar';

export interface SensitiveWordDTO {
  id: string;
  word: string;
  replacement_mode: ReplacementMode;
  is_active: boolean;
  created_at: string;
}

// ===== Pagination =====
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

// ===== API Error =====
export interface APIError {
  title: string;
  status: number;
  detail: string;
  request_id: string;
}
