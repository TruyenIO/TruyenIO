import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../routes/auth/auth.service.js';
import { StoryService } from '../routes/stories/story.service.js';
import { ChapterService } from '../routes/stories/chapter.service.js';

const { mockSupabase, mockQuery } = vi.hoisted(() => {
  const query: Record<string, ReturnType<typeof vi.fn>> = {};
  const buildFn = () => query;
  query.select = vi.fn(buildFn);
  query.insert = vi.fn(buildFn);
  query.update = vi.fn(buildFn);
  query.delete = vi.fn(buildFn);
  query.eq = vi.fn(buildFn);
  query.or = vi.fn(buildFn);
  query.gte = vi.fn(buildFn);
  query.lt = vi.fn(buildFn);
  query.gt = vi.fn(buildFn);
  query.limit = vi.fn(buildFn);
  query.single = vi.fn(buildFn);
  query.maybeSingle = vi.fn(buildFn);
  query.order = vi.fn(buildFn);
  query.range = vi.fn(buildFn);
  query.textSearch = vi.fn(buildFn);
  return {
    mockSupabase: { from: vi.fn(() => query) },
    mockQuery: query,
  };
});

vi.mock('../db/supabase.js', () => ({ supabase: mockSupabase }));

vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn(() => Promise.resolve('hashed_password')),
    compare: vi.fn(() => Promise.resolve(true)),
  },
}));

vi.mock('jsonwebtoken', () => ({
  default: {
    sign: vi.fn(() => 'mock_jwt_token'),
    verify: vi.fn(() => ({ userId: 'user-123', role: 'user', permissions: [] })),
  },
}));

vi.mock('../config/index.js', () => ({
  config: {
    auth: {
      jwtSecret: 'secret',
      jwtRefreshSecret: 'refresh-secret',
      expiresIn: '15m',
      refreshExpiresIn: '7d',
    },
  },
}));

vi.mock('../utils/email.js', () => ({
  sendEmail: vi.fn(() => Promise.resolve(true)),
  buildVerificationEmail: vi.fn(() => '<html></html>'),
}));

describe('Auth Integration: register → login → read', () => {
  let authService: AuthService;
  let storyService: StoryService;
  let chapterService: ChapterService;

  beforeEach(() => {
    authService = new AuthService();
    storyService = new StoryService();
    chapterService = new ChapterService();
    vi.clearAllMocks();
  });

  it('should complete the full flow: register, login, verify email, and read content', async () => {
    // ── 1. REGISTER ──
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      username: 'testuser',
      display_name: 'Test User',
      avatar_url: null,
      role: 'user' as const,
      created_at: '2024-01-01T00:00:00Z',
    };

    mockQuery.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    mockQuery.single.mockResolvedValueOnce({ data: mockUser, error: null });

    const registerResult = await authService.register({
      email: 'test@example.com',
      password: 'Password123!',
      username: 'testuser',
      display_name: 'Test User',
    });

    expect(registerResult).toBeDefined();
    expect(registerResult.email).toBe('test@example.com');
    expect(registerResult.id).toBe('user-123');
    expect(mockQuery.maybeSingle).toHaveBeenCalled();
    expect(mockQuery.insert).toHaveBeenCalledTimes(2);

    // ── 2. LOGIN ──
    mockQuery.single.mockResolvedValueOnce({
      data: { ...mockUser, password_hash: '$2b$10$hashed' },
      error: null,
    });

    const loginResult = await authService.login({
      email: 'test@example.com',
      password: 'Password123!',
    });

    expect(loginResult).toBeDefined();
    expect(loginResult.accessToken).toBe('mock_jwt_token');
    expect(loginResult.refreshToken).toBe('mock_jwt_token');
    expect(loginResult.user.email).toBe('test@example.com');

    // ── 3. VERIFY EMAIL ──
    const future = new Date(Date.now() + 86400000).toISOString();
    mockQuery.single.mockResolvedValueOnce({
      data: { id: 'reset-1', user_id: 'user-123', expires_at: future },
      error: null,
    });

    const verifyResult = await authService.verifyEmail('valid-token');
    expect(verifyResult).toBeDefined();
    expect(verifyResult.success).toBe(true);
    expect(mockQuery.update).toHaveBeenCalled();

    // ── 4. READ A STORY ──
    const mockStory = {
      id: 'story-1',
      title: 'Test Story',
      slug: 'test-story',
      description: 'A test story',
      avg_rating: 4.5,
      genres: [],
    };

    mockQuery.single.mockResolvedValueOnce({ data: mockStory, error: null });

    const story = await storyService.getBySlug('test-story');
    expect(story).toBeDefined();
    expect(story.title).toBe('Test Story');
    expect(story.slug).toBe('test-story');

    // ── 5. READ A CHAPTER ──
    const mockChapter = {
      id: 'chapter-1',
      story_id: 'story-1',
      chapter_number: 1,
      title: 'Chapter 1',
      content: 'Once upon a time...',
      status: 'published',
      word_count: 100,
      is_paid: false,
      price: 0,
      created_at: '2024-01-01T00:00:00Z',
    };

    mockQuery.single
      .mockResolvedValueOnce({ data: { id: 'story-1', title: 'Test Story', slug: 'test-story' }, error: null })
      .mockResolvedValueOnce({ data: mockChapter, error: null });
    mockQuery.maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: null });

    const chapter = await chapterService.getChapter('test-story', 1);
    expect(chapter).toBeDefined();
    expect(chapter.chapter_number).toBe(1);
    expect(chapter.content).toContain('Once upon a time');
    expect(chapter.story_title).toBe('Test Story');
  });
});
