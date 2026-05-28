function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

function intEnv(name: string, fallback: number): number {
  const value = process.env[name];
  return value ? parseInt(value, 10) : fallback;
}

export const config = {
  port: intEnv('API_PORT', 3001),
  supabase: {
    url: requiredEnv('SUPABASE_URL'),
    serviceKey: requiredEnv('SUPABASE_SERVICE_KEY'),
  },
  auth: {
    jwtSecret: requiredEnv('JWT_SECRET'),
    jwtRefreshSecret: requiredEnv('JWT_REFRESH_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },
  vnpay: process.env.VNPAY_TMN_CODE ? {
    tmnCode: process.env.VNPAY_TMN_CODE,
    hashSecret: process.env.VNPAY_HASH_SECRET || '',
    returnUrl: process.env.VNPAY_RETURN_URL || '',
    url: process.env.VNPAY_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  } : undefined,
};
