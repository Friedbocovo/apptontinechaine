import { encrypt, decrypt, hashPhone, encryptUrl, decryptUrl } from '../src/config/encryption';

describe('Encryption utilities', () => {
  const testData = 'Hello TontineChain 123!';
  const testPhone = '+22901234567';

  describe('encrypt / decrypt', () => {
    it('should encrypt a string', () => {
      const encrypted = encrypt(testData);
      expect(encrypted).toBeDefined();
      expect(encrypted).not.toBe(testData);
      expect(typeof encrypted).toBe('string');
    });

    it('should decrypt back to original', () => {
      const encrypted = encrypt(testData);
      const decrypted = decrypt(encrypted);
      expect(decrypted).toBe(testData);
    });

    it('should return empty string for empty input', () => {
      expect(encrypt('')).toBe('');
      expect(decrypt('')).toBe('');
    });

    it('should return empty string for invalid encrypted data', () => {
      expect(decrypt('invalid-data')).toBe('');
    });

    it('should produce different ciphertexts for same input (IV randomness)', () => {
      const e1 = encrypt(testData);
      const e2 = encrypt(testData);
      // AES-CBC with random IV produces different ciphertexts
      expect(e1).not.toBe(e2);
    });
  });

  describe('hashPhone', () => {
    it('should hash a phone number', () => {
      const hash = hashPhone(testPhone);
      expect(hash).toBeDefined();
      expect(hash.length).toBe(64); // SHA256 hex = 64 chars
    });

    it('should produce same hash for same phone', () => {
      expect(hashPhone(testPhone)).toBe(hashPhone(testPhone));
    });

    it('should trim whitespace before hashing', () => {
      expect(hashPhone('  ' + testPhone + '  ')).toBe(hashPhone(testPhone));
    });

    it('should produce different hashes for different phones', () => {
      expect(hashPhone('+22901234567')).not.toBe(hashPhone('+22907654321'));
    });
  });

  describe('encryptUrl / decryptUrl', () => {
    const url = 'https://res.cloudinary.com/test/image/upload/v123/photo.jpg';

    it('should encrypt a URL', () => {
      const encrypted = encryptUrl(url);
      expect(encrypted).not.toBe(url);
    });

    it('should decrypt URL back to original', () => {
      const encrypted = encryptUrl(url);
      expect(decryptUrl(encrypted)).toBe(url);
    });
  });
});
