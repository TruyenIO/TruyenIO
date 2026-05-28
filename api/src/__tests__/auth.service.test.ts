import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../routes/auth/auth.service.js';
import { ConflictError, UnauthorizedError } from '../utils/errors.js';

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
  query.single = vi.fn(buildFn);
  query.maybeSingle = vi.fn(buildFn);
  query.order = vi.fn(buildFn);
  query.range = vi.fn(buildFn);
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
    sign: vi.fn(() => 'mock_token'),
    verify: vi.fn(() => ({ userId: 'user-1', role: 'user', permissions: [] })),
  },
}));

vi.mock('../config/index.js', () => ({
  config: {
    auth: { jwtSecret: 'secret', jwtRefreshSecret: 'refresh-secret', expiresIn: '15m', refreshExpiresIn: '7d' },
  },
}));

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    vi.clearAllMocks();
  });

  describe('register', () => {
    it('should create a new user successfully', async () => {
      mockQuery.maybeSingle.mockResolvedValue({ data: null });
      mockQuery.single.mockResolvedValue({
        data: { id: 'user-1', email: 'test@test.com', username: 'testuser', display_name: 'Test', avatar_url: null, role: 'user', created_at: '2024-01-01' },
        error: null,
      });

      const result = await authService.register({
        email: 'test@test.com',
        username: 'testuser',
        password: 'password123',
      });

      expect(result).toBeDefined();
      expect(result.id).toBe('user-1');
    });

    it('should throw ConflictError when email or username exists', async () => {
      mockQuery.maybeSingle.mockResolvedValue({ data: { id: 'existing-id' } });

      await expect(authService.register({
        email: 'existing@test.com',
        username: 'existing',
        password: 'password123',
      })).rejects.toThrow(ConflictError);
    });
  });

  describe('login', () => {
    it('should return tokens and user on valid credentials', async () => {
      mockQuery.single.mockResolvedValue({
        data: { id: 'user-1', email: 'test@test.com', username: 'testuser', display_name: 'Test', password_hash: 'hash', avatar_url: null, role: 'user', created_at: '2024-01-01' },
        error: null,
      });

      const result = await authService.login({ email: 'test@test.com', password: 'password123' });

      expect(result.accessToken).toBe('mock_token');
      expect(result.user.email).toBe('test@test.com');
    });

    it('should throw UnauthorizedError for invalid email', async () => {
      mockQuery.single.mockResolvedValue({ data: null, error: new Error('Not found') });

      await expect(authService.login({ email: 'wrong@test.com', password: 'password123' }))
        .rejects.toThrow(UnauthorizedError);
    });
  });

  describe('logout', () => {
    it('should delete the session', async () => {
      mockQuery.delete.mockReturnValue(mockQuery);
      mockQuery.eq.mockResolvedValue({ data: null, error: null });

      await authService.logout('refresh-token');

      expect(mockQuery.delete).toHaveBeenCalled();
      expect(mockQuery.eq).toHaveBeenCalledWith('refresh_token', 'refresh-token');
    });
  });
});
