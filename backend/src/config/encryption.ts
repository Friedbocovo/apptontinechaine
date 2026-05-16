import CryptoJS from 'crypto-js';

const CRYPTO_KEY = process.env.CRYPTO_SECRET_KEY || 'default-key-change-in-production!!';

if (!process.env.CRYPTO_SECRET_KEY) {
  console.warn('WARNING: CRYPTO_SECRET_KEY not set. Using default key — NOT safe for production.');
}

export const encrypt = (data: string): string => {
  return CryptoJS.AES.encrypt(data, CRYPTO_KEY).toString();
};

export const decrypt = (encrypted: string): string => {
  try {
    const bytes = CryptoJS.AES.decrypt(encrypted, CRYPTO_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return '';
  }
};

export const hashPhone = (phone: string): string => {
  return CryptoJS.SHA256(phone.trim()).toString();
};

export const encryptUrl = (url: string): string => encrypt(url);
export const decryptUrl = (encrypted: string): string => decrypt(encrypted);

export const encryptObject = (obj: Record<string, string>): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    result[key] = encrypt(value);
  }
  return result;
};
