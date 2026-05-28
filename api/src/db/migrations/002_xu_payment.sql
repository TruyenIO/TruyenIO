-- ===== Xu Economy =====
CREATE TABLE user_wallets (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  gold_xu INT NOT NULL DEFAULT 0 CHECK (gold_xu >= 0),
  silver_xu INT NOT NULL DEFAULT 0 CHECK (silver_xu >= 0),
  total_spent INT NOT NULL DEFAULT 0 CHECK (total_spent >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('topup', 'purchase', 'payout', 'referral', 'reward', 'exchange')),
  amount INT NOT NULL,
  currency TEXT NOT NULL CHECK (currency IN ('gold', 'silver')),
  reference_id TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_transactions_user ON transactions(user_id, created_at DESC);
CREATE INDEX idx_transactions_type ON transactions(type);

-- ===== VNPay =====
CREATE TABLE vnpay_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INT NOT NULL,
  xu_amount INT NOT NULL,
  txn_ref VARCHAR(255) NOT NULL UNIQUE,
  bank_code TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vnpay_txn_ref ON vnpay_transactions(txn_ref);

-- ===== Chapter Purchases =====
CREATE TABLE chapter_purchases (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  gold_xu INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, chapter_id)
);

-- ===== Shop: Avatar Borders =====
CREATE TABLE avatar_borders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  css_class TEXT NOT NULL UNIQUE,
  price INT NOT NULL CHECK (price >= 0),
  currency TEXT NOT NULL DEFAULT 'silver' CHECK (currency IN ('gold', 'silver')),
  preview_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_avatar_borders (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  border_id UUID NOT NULL REFERENCES avatar_borders(id) ON DELETE CASCADE,
  is_equipped BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, border_id)
);

-- ===== Xu Exchange =====
CREATE TABLE daily_exchanges (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exchange_date DATE NOT NULL DEFAULT CURRENT_DATE,
  count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, exchange_date)
);

-- ===== System Config =====
CREATE TABLE system_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO system_config (key, value) VALUES
  ('xu_prices', '[{"gold": 1000, "price": 10000}, {"gold": 5000, "price": 50000}, {"gold": 20000, "price": 200000}]'::jsonb),
  ('exchange_rate', '{"silver_to_gold": 100, "max_daily": 5}'::jsonb),
  ('revenue_split', '{"author": 50, "platform": 50}'::jsonb),
  ('min_payout', '{"amount": 200000}'::jsonb),
  ('default_chapter_price', '{"min": 100, "max": 500, "default": 200}'::jsonb);
