import CryptoJS from 'crypto-js';
/**
 * AES Encryption/Decryption utility class
 * Adapted from Dart AES implementation
 */
export class AESCrypto {
    /**
     * Encrypt plain text using AES CBC mode
     * @param plainText - Text to encrypt
     * @param rawKey - Base64 encoded key
     * @param rawIV - Base64 encoded IV
     * @returns Base64 encoded encrypted string
     */
    static aesEncryptEncode(plainText, rawKey, rawIV) {
        try {
            // Convert raw key and IV to CryptoJS format
            const key = CryptoJS.enc.Utf8.parse(rawKey);
            const iv = CryptoJS.enc.Utf8.parse(rawIV);
            // Encrypt using AES CBC mode
            const encrypted = CryptoJS.AES.encrypt(plainText, key, {
                iv: iv,
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7
            });
            return encrypted.toString();
        }
        catch (error) {
            console.error('AES Encryption failed:', error);
            throw new Error('Failed to encrypt data');
        }
    }
    /**
     * Decrypt encrypted text using AES CBC mode
     * @param encryptedData - Base64 encoded encrypted data
     * @param rawKey - Base64 encoded key
     * @param rawIV - Base64 encoded IV
     * @returns Decrypted plain text
     */
    static aesDecryptEncode(encryptedData, rawKey, rawIV) {
        try {
            // Convert raw key and IV to CryptoJS format
            const key = CryptoJS.enc.Utf8.parse(rawKey);
            const iv = CryptoJS.enc.Utf8.parse(rawIV);
            // Decrypt using AES CBC mode
            const decrypted = CryptoJS.AES.decrypt(encryptedData, key, {
                iv: iv,
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7
            });
            return decrypted.toString(CryptoJS.enc.Utf8);
        }
        catch (error) {
            console.error('AES Decryption failed:', error);
            throw new Error('Failed to decrypt data');
        }
    }
    /**
     * Generate a random key for AES encryption
     * @param length - Key length in bytes (default: 32 for AES-256)
     * @returns Random key as base64 string
     */
    static generateRandomKey(length = 32) {
        const randomBytes = CryptoJS.lib.WordArray.random(length);
        return CryptoJS.enc.Base64.stringify(randomBytes);
    }
    /**
     * Generate a random IV for AES encryption
     * @param length - IV length in bytes (default: 16 for AES)
     * @returns Random IV as base64 string
     */
    static generateRandomIV(length = 16) {
        const randomBytes = CryptoJS.lib.WordArray.random(length);
        return CryptoJS.enc.Base64.stringify(randomBytes);
    }
}
