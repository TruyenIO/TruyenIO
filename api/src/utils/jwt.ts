import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';

export interface JWTPayload {
  userId: string;
  role: string;
  permissions: string[];
  iat?: number;
  exp?: number;
}

export function signAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload as object, config.auth.jwtSecret, {
    expiresIn: config.auth.expiresIn as string | number,
  } as jwt.SignOptions);
}

export function signRefreshToken(userId: string): string {
  return jwt.sign({ userId } as object, config.auth.jwtRefreshSecret, {
    expiresIn: config.auth.refreshExpiresIn as string | number,
  } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, config.auth.jwtSecret) as JWTPayload;
}

export function verifyRefreshToken(token: string): { userId: string } {
  return jwt.verify(token, config.auth.jwtRefreshSecret) as { userId: string };
}
