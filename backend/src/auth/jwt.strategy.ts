import jwt from 'jsonwebtoken';
import { JWT_ACCESS_EXPIRY, JWT_REFRESH_EXPIRY, MAX_DEVICES } from '../config/constants';

export interface JwtPayload {
  id: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface RefreshPayload {
  id: string;
  iat?: number;
  exp?: number;
}

export const generateTokens = (userId: string, role: string): { accessToken: string; refreshToken: string } => {
  const accessToken = jwt.sign(
    { id: userId, role } as JwtPayload,
    process.env.JWT_SECRET as string,
    { expiresIn: JWT_ACCESS_EXPIRY }
  );
  const refreshToken = jwt.sign(
    { id: userId } as RefreshPayload,
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: JWT_REFRESH_EXPIRY }
  );
  return { accessToken, refreshToken };
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
};

export const verifyRefreshToken = (token: string): RefreshPayload => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as RefreshPayload;
};

export const MAX_REFRESH_TOKENS = MAX_DEVICES;
