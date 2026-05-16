import { generateTokens, verifyAccessToken, verifyRefreshToken } from '../src/auth/jwt.strategy';

process.env.JWT_SECRET = 'test-secret-key-for-testing-only';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-for-testing';

describe('JWT Strategy', () => {
  const userId = '507f1f77bcf86cd799439011';
  const role = 'membre';

  describe('generateTokens', () => {
    it('should generate access and refresh tokens', () => {
      const { accessToken, refreshToken } = generateTokens(userId, role);
      expect(accessToken).toBeDefined();
      expect(refreshToken).toBeDefined();
      expect(typeof accessToken).toBe("string");
      expect(typeof refreshToken).toBe("string");
    });

    it('should generate different tokens each time', () => {
      const t1 = generateTokens(userId, role);
      const t2 = generateTokens(userId, role);
      expect(t1.accessToken).not.toBe(t2.accessToken);
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify a valid access token', () => {
      const { accessToken } = generateTokens(userId, role);
      const payload = verifyAccessToken(accessToken);
      expect(payload.id).toBe(userId);
      expect(payload.role).toBe(role);
    });

    it('should throw for invalid token', () => {
      expect(() => verifyAccessToken("invalid.token.here")).toThrow();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify a valid refresh token', () => {
      const { refreshToken } = generateTokens(userId, role);
      const payload = verifyRefreshToken(refreshToken);
      expect(payload.id).toBe(userId);
    });
  });
});
