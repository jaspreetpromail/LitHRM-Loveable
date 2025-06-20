// import  CryptoJS  from 'crypto-js';

// const secret = import.meta.env.VITE_CRYPTO_KEY || '';

// export function encrypt(text: string) {
//   const iv = CryptoJS.lib.WordArray.random(16);
//   const encrypted = CryptoJS.AES.encrypt(text, CryptoJS.enc.Utf8.parse(secret), {
//     iv: iv,
//     mode: CryptoJS.mode.CBC,
//     padding: CryptoJS.pad.Pkcs7,
//   });

//   return {
//     data: encrypted.toString(),
//     iv: iv.toString(CryptoJS.enc.Base64),
//   };
// }
// export function decrypt(cipherText: string, ivBase64: string) {
//   const iv = CryptoJS.enc.Base64.parse(ivBase64);

//   const decrypted = CryptoJS.AES.decrypt(cipherText, CryptoJS.enc.Utf8.parse(secret), {
//     iv: iv,
//     mode: CryptoJS.mode.CBC,
//     padding: CryptoJS.pad.Pkcs7,
//   });

//   return decrypted.toString(CryptoJS.enc.Utf8);
// }

// export const encryptWithoutIV = (text: string): string => {
//   return CryptoJS.AES.encrypt(text, secret).toString();
// };

// export const decryptWithoutIV = (ciphertext: string): string => {
//   const bytes = CryptoJS.AES.decrypt(ciphertext, secret);
//   return bytes.toString(CryptoJS.enc.Utf8);
// };
