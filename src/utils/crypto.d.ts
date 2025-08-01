/**
 * AES Encryption/Decryption utility class
 * Adapted from Dart AES implementation
 */
export declare class AESCrypto {
    /**
     * Encrypt plain text using AES CBC mode
     * @param plainText - Text to encrypt
     * @param rawKey - Base64 encoded key
     * @param rawIV - Base64 encoded IV
     * @returns Base64 encoded encrypted string
     */
    static aesEncryptEncode(plainText: string, rawKey: string, rawIV: string): string;
    /**
     * Decrypt encrypted text using AES CBC mode
     * @param encryptedData - Base64 encoded encrypted data
     * @param rawKey - Base64 encoded key
     * @param rawIV - Base64 encoded IV
     * @returns Decrypted plain text
     */
    static aesDecryptEncode(encryptedData: string, rawKey: string, rawIV: string): string;
    /**
     * Generate a random key for AES encryption
     * @param length - Key length in bytes (default: 32 for AES-256)
     * @returns Random key as base64 string
     */
    static generateRandomKey(length?: number): string;
    /**
     * Generate a random IV for AES encryption
     * @param length - IV length in bytes (default: 16 for AES)
     * @returns Random IV as base64 string
     */
    static generateRandomIV(length?: number): string;
}
