import CryptoJS from 'crypto-js';

const CRYPTO_KEY = process.env.CRYPTO_SECRET_KEY || 'default-key-change-in-production!!';

// AES-256 encryption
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

// SHA256 hash for phone search index
export const hashPhone = (phone: string): string => {
  return CryptoJS.SHA256(phone.trim()).toString();
};

// Encrypt URL (for Cloudinary URLs)
export const encryptUrl = (url: string): string => encrypt(url);
export const decryptUrl = (encrypted: string): string => decrypt(encrypted);
