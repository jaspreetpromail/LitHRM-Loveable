import CryptoJS from 'crypto-js';

const secret = import.meta.env.VITE_CRYPTO_KEY || '';

export function encrypt(text: string) {

  if (!secret || secret.length !== 32) {
    console.error("Secret key must be 32 characters (256-bit) long", secret.length);
  }
  const key = CryptoJS.enc.Utf8.parse(secret);
  const iv = CryptoJS.lib.WordArray.random(16);

  const encrypted = CryptoJS.AES.encrypt(text, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
 
  return {
    data: encrypted.toString(),
    iv: iv.toString(CryptoJS.enc.Base64),
  };
}

export function decrypt(cipherText: string, ivBase64: string): string {
  const key = CryptoJS.enc.Utf8.parse(secret); // parse secret same way as backend
  const iv = CryptoJS.enc.Base64.parse(ivBase64); // parse base64 IV

  const decrypted = CryptoJS.AES.decrypt(cipherText, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);

  if (!decryptedText) {
    throw new Error('Decryption failed or returned empty string');
  }
 
  return decryptedText;
}

export const encryptWithoutIV = (text: string): string => {
  return CryptoJS.AES.encrypt(text, secret).toString();
};

export const decryptWithoutIV = (ciphertext: string): string => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, secret);
  return bytes.toString(CryptoJS.enc.Utf8);
};
