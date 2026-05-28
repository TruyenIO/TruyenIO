import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WalletService } from '../routes/wallet/wallet.service.js';
import { ConflictError } from '../utils/errors.js';

const { mockSupabase, mockQuery } = vi.hoisted(() => {
  const query: Record<string, ReturnType<typeof vi.fn>> = {};
  const buildFn = () => query;
  query.select = vi.fn(buildFn);
  query.insert = vi.fn(buildFn);
  query.update = vi.fn(buildFn);
  query.delete = vi.fn(buildFn);
  query.eq = vi.fn(buildFn);
  query.single = vi.fn(buildFn);
  query.maybeSingle = vi.fn(buildFn);
  query.order = vi.fn(buildFn);
  query.range = vi.fn(buildFn);
  return {
    mockSupabase: { from: vi.fn(() => query), rpc: vi.fn(() => Promise.resolve({ data: null, error: new Error('RPC not found') })) },
    mockQuery: query,
  };
});

vi.mock('../db/supabase.js', () => ({ supabase: mockSupabase }));

vi.mock('../config/index.js', () => ({
  config: {
    auth: { jwtSecret: 'secret', jwtRefreshSecret: 'refresh-secret', expiresIn: '15m', refreshExpiresIn: '7d' },
  },
}));

describe('WalletService', () => {
  let walletService: WalletService;

  beforeEach(() => {
    walletService = new WalletService();
    vi.clearAllMocks();
  });

  describe('getWallet', () => {
    it('should return existing wallet', async () => {
      mockQuery.single.mockResolvedValue({
        data: { user_id: 'user-1', gold_xu: 100, silver_xu: 50, total_spent: 0 },
        error: null,
      });

      const result = await walletService.getWallet('user-1');

      expect(result).toBeDefined();
      expect(result.gold_xu).toBe(100);
      expect(mockSupabase.from).toHaveBeenCalledWith('user_wallets');
    });

    it('should create wallet if not exists', async () => {
      mockQuery.single
        .mockResolvedValueOnce({ data: null, error: null })
        .mockResolvedValueOnce({
          data: { user_id: 'user-1', gold_xu: 0, silver_xu: 0, total_spent: 0 },
          error: null,
        });

      const result = await walletService.getWallet('user-1');

      expect(result).toBeDefined();
      expect(mockQuery.insert).toHaveBeenCalled();
    });
  });

  describe('getTransactions', () => {
    it('should return paginated transactions', async () => {
      mockQuery.range.mockResolvedValue({
        data: [{ id: 'tx-1', amount: 100, type: 'topup', created_at: '2024-01-01' }],
        count: 1,
        error: null,
      });

      const result = await walletService.getTransactions('user-1', 1, 20);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.has_more).toBe(false);
    });

    it('should handle empty transactions', async () => {
      mockQuery.range.mockResolvedValue({ data: [], count: 0, error: null });

      const result = await walletService.getTransactions('user-1');

      expect(result.data).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('exchangeSilverToGold', () => {
    it('should throw if not enough silver', async () => {
      mockQuery.single
        .mockResolvedValueOnce({ data: { user_id: 'user-1', gold_xu: 0, silver_xu: 10 } })
        .mockResolvedValueOnce({ data: { value: { silver_to_gold: 100, max_daily: 5 } } });
      mockQuery.maybeSingle.mockResolvedValue({ data: null });

      await expect(walletService.exchangeSilverToGold('user-1')).rejects.toThrow(ConflictError);
    });
  });
});
