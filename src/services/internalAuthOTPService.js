import { AESCrypto } from '../utils/crypto.js';
import { InternalOTPApi } from '../api/internalOTPApi.js';
import { firebaseToken, getCurrentToken } from '../plugins/firebase.js';
import { getDeviceId } from '../utils/deviceInfo.js';
import { InternalOtpErrorKeys } from '../types/OTPTypes.js';
/**
 * Internal Auth OTP Service
 * TypeScript adaptation of Dart InternalAuthOTPService
 */
export class InternalAuthOTPService {
    defaultCaptchaAnswer = "53mg0p4VYZrNlrMD4gyz";
    /**
     * Get Firebase App Check token
     * @returns Promise<string> - Firebase token
     */
    async getFirebaseAppCheckToken() {
        try {
            // First check if we already have a token
            if (firebaseToken.value) {
                return firebaseToken.value;
            }
            // Get real Firebase App Check token
            const token = await getCurrentToken();
            if (token) {
                return token;
            }
            throw new Error('Failed to get Firebase App Check token');
        }
        catch (error) {
            console.error('❌ Failed to get Firebase App Check token:', error);
            throw error; // Don't use mock tokens - let the error surface
        }
    }
    /**
     * Get client device information
     * @returns Promise<ClientDeviceInfo> - Device info
     */
    async getClientDeviceInfo() {
        try {
            // Get user's IP address
            const clientDeviceIp = await this.getUserIPAddress();
            // Get device ID using centralized utility
            const clientDeviceId = getDeviceId();
            return {
                clientDeviceIp,
                clientDeviceId
            };
        }
        catch (error) {
            console.error('Failed to get client device info:', error);
            return {
                clientDeviceIp: '',
                clientDeviceId: getDeviceId()
            };
        }
    }
    /**
     * Get the current device ID using centralized device info utility
     */
    getDeviceId() {
        return getDeviceId();
    }
    /**
     * Get user's IP address (simplified implementation)
     * In production, you might want to use a proper IP detection service
     */
    async getUserIPAddress() {
        try {
            // This is a simplified implementation
            // You might want to use a service like ipapi.co or similar
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip || '';
        }
        catch (error) {
            console.error('Failed to get IP address:', error);
            return '';
        }
    }
    /**
     * Perform key exchange and prepare OTP request
     * Browser-compatible implementation of Dart authKeyExchangeWithSendOTPRequest
     * @param phoneNumber - User's phone number
     * @param clientZone - Client zone (e.g., 'LA' for Laos)
     * @param actionRef - Action reference ("register" or "forgot-password")
     * @returns Promise<SendOTPRequestDto>
     */
    async authKeyExchangeWithSendOTPRequest(phoneNumber, clientZone, actionRef) {
        try {
            console.log(`🔄 Starting key exchange for phone: ${phoneNumber}, zone: ${clientZone}, action: ${actionRef}`);
            // Get Firebase token
            const appCheckToken = await this.getFirebaseAppCheckToken();
            console.log(`🔑 Firebase token obtained: ${appCheckToken.substring(0, 20)}...`);
            // Get device info
            const deviceInfo = await this.getClientDeviceInfo();
            console.log(`📱 Device info: IP=${deviceInfo.clientDeviceIp}, UA=${deviceInfo.clientDeviceId.substring(0, 50)}...`);
            // For browser implementation, we send a browser client identifier
            // The server should handle RSA key generation for browser clients
            const browserClientKey = this.generateBrowserClientIdentifier();
            console.log(`🌐 Browser client key: ${browserClientKey}`);
            const response = await InternalOTPApi.keyExchange({
                appCheckToken,
                publicKey: browserClientKey, // Browser client identifier
                phoneNumber,
                clientDeviceIp: deviceInfo.clientDeviceIp,
                clientDeviceId: deviceInfo.clientDeviceId,
                clientZone: clientZone
            });
            console.log(`📡 Key exchange response status: ${response.status}`);
            if (InternalOTPApi.isSuccessStatusCode(response.status)) {
                const responseData = response.data;
                console.log(`✅ Key exchange successful:`, responseData);
                // For browser clients, the server should return the keys directly or encrypted with a shared secret
                let keyExchangeDto;
                if (responseData.e_id && responseData.e_iv && responseData.e_random_key) {
                    // Server returned encrypted keys (RSA encrypted)
                    // For browser compatibility, server should decrypt these for us or use a different approach
                    console.log('📦 Server returned encrypted keys - requesting plain keys for browser client');
                    // In a real implementation, you would need a browser-compatible way to handle this
                    // For now, we'll assume the server provides plain keys for browser clients
                    keyExchangeDto = {
                        id: responseData.id || responseData.key_exchange_id || '',
                        iv: responseData.iv || '',
                        randomKey: responseData.random_key || responseData.randomKey || ''
                    };
                }
                else {
                    // Server returned plain keys (browser-compatible)
                    keyExchangeDto = {
                        id: responseData.id || responseData.key_exchange_id || '',
                        iv: responseData.iv || '',
                        randomKey: responseData.random_key || responseData.randomKey || ''
                    };
                }
                console.log(`🔐 Key exchange data:`, {
                    id: keyExchangeDto.id,
                    hasIv: !!keyExchangeDto.iv,
                    hasKey: !!keyExchangeDto.randomKey
                });
                return {
                    isSuccess: true,
                    appCheckToken,
                    phoneNumber,
                    actionRef,
                    clientDeviceIp: deviceInfo.clientDeviceIp,
                    clientDeviceId: deviceInfo.clientDeviceId,
                    clientZone,
                    keyExchangeDto
                };
            }
            else {
                console.error(`❌ Key exchange failed with status: ${response.status}`, response.data);
                return {
                    isSuccess: false,
                    appCheckToken,
                    phoneNumber,
                    actionRef,
                    clientDeviceIp: deviceInfo.clientDeviceIp,
                    clientDeviceId: deviceInfo.clientDeviceId,
                    clientZone
                };
            }
        }
        catch (error) {
            console.error(`💥 Key exchange error:`, error);
            return {
                isSuccess: false,
                appCheckToken: '',
                phoneNumber,
                actionRef,
                clientDeviceIp: '',
                clientDeviceId: '',
                clientZone
            };
        }
    }
    /**
     * Generate browser client identifier
     * Used instead of RSA public key for browser clients
     */
    generateBrowserClientIdentifier() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2);
        const userAgent = navigator.userAgent.substring(0, 50);
        return `browser_${timestamp}_${random}_${btoa(userAgent).substring(0, 20)}`;
    }
    /**
     * Send OTP request
     * Adapted from Dart sendOTPRequest method
     * @param sendOTPRequestDto - OTP request data
     * @returns Promise<SendOTPResponseDto>
     */
    async sendOTPRequest(sendOTPRequestDto) {
        try {
            console.log(`📞 Sending OTP to ${sendOTPRequestDto.phoneNumber}`);
            if (!sendOTPRequestDto.keyExchangeDto) {
                throw new Error('Key exchange data is required');
            }
            const { randomKey, iv } = sendOTPRequestDto.keyExchangeDto;
            // Prepare request data
            const requestData = {
                captcha_answer: this.defaultCaptchaAnswer,
                action_ref: sendOTPRequestDto.actionRef,
                phone_number: sendOTPRequestDto.phoneNumber,
                client_device_ip: sendOTPRequestDto.clientDeviceIp,
                client_device_id: sendOTPRequestDto.clientDeviceId,
                client_zone: sendOTPRequestDto.clientZone
            };
            console.log(`🔐 Encrypting OTP request data`, requestData);
            // Encrypt the data only if we have valid keys
            let encryptedData;
            if (randomKey && iv) {
                encryptedData = AESCrypto.aesEncryptEncode(JSON.stringify(requestData), randomKey, iv);
            }
            else {
                // If no encryption keys, send plain data (your server should handle this)
                console.warn('⚠️ No encryption keys available, sending plain data');
                encryptedData = JSON.stringify(requestData);
            }
            // Send OTP request
            const response = await InternalOTPApi.sendOTPRequest({
                appCheckToken: sendOTPRequestDto.appCheckToken,
                keyExchangeId: sendOTPRequestDto.keyExchangeDto.id,
                encryptedData
            });
            console.log(`📡 OTP request response status: ${response.status}`);
            const responseData = response.data;
            if (InternalOTPApi.isSuccessStatusCode(response.status)) {
                try {
                    let jsonData;
                    // Try to decrypt if we have keys and encrypted response
                    if (randomKey && iv && responseData.e_data) {
                        console.log(`🔓 Decrypting OTP response`);
                        const decryptedData = AESCrypto.aesDecryptEncode(responseData.e_data, randomKey, iv);
                        jsonData = JSON.parse(decryptedData);
                    }
                    else {
                        // Use response data directly if not encrypted
                        console.log(`📄 Using plain OTP response`);
                        jsonData = responseData;
                    }
                    console.log(`✅ OTP sent successfully`, jsonData);
                    return {
                        isSuccess: true,
                        isError: false,
                        appCheckToken: sendOTPRequestDto.appCheckToken,
                        phoneNumber: sendOTPRequestDto.phoneNumber,
                        verificationId: jsonData.verification_id || jsonData.verificationId || '',
                        keyChallenge: jsonData.key_challenge || jsonData.keyChallenge || '',
                        clientDeviceIp: sendOTPRequestDto.clientDeviceIp,
                        clientDeviceId: sendOTPRequestDto.clientDeviceId,
                        clientZone: sendOTPRequestDto.clientZone,
                        keyExchangeDto: sendOTPRequestDto.keyExchangeDto
                    };
                }
                catch (error) {
                    console.error('❌ Failed to extract send OTP response:', error);
                    return this.createErrorResponse('failed-to-extract');
                }
            }
            else {
                console.error(`❌ OTP request failed:`, responseData);
                const errors = responseData.errors || {};
                const errorInfo = this.getSendOTPRequestErrorKeyMessage(errors);
                return {
                    ...this.createErrorResponse(errorInfo.key),
                    errorMessage: errorInfo.message
                };
            }
        }
        catch (error) {
            console.error('❌ Failed to create send OTP request:', error);
            // Log more details about the error
            if (error.response) {
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
            }
            return this.createErrorResponse('failed-to-send');
        }
    }
    /**
     * Verify OTP code
     * @param verifyOtpCode - OTP code to verify
     * @param sendOTPResponseDto - Previous OTP response data
     * @returns Promise<VerifyOTPCodeResponseDto>
     */
    async verifyOTPCodeRequest(verifyOtpCode, sendOTPResponseDto) {
        try {
            console.log(`🔍 Verifying OTP code: ${verifyOtpCode} for ${sendOTPResponseDto.phoneNumber}`);
            if (!sendOTPResponseDto.keyExchangeDto) {
                throw new Error('Key exchange data is required');
            }
            const { randomKey, iv } = sendOTPResponseDto.keyExchangeDto;
            // Get fresh device info
            const deviceInfo = await this.getClientDeviceInfo();
            // Prepare request data
            const requestData = {
                captcha_answer: this.defaultCaptchaAnswer,
                otp_code: verifyOtpCode,
                phone_number: sendOTPResponseDto.phoneNumber,
                verification_id: sendOTPResponseDto.verificationId,
                key_challenge: sendOTPResponseDto.keyChallenge,
                client_device_ip: deviceInfo.clientDeviceIp,
                client_device_id: deviceInfo.clientDeviceId,
                client_zone: sendOTPResponseDto.clientZone
            };
            console.log(`🔐 Encrypting OTP verification data`, requestData);
            // Encrypt the data only if we have valid keys
            let encryptedData;
            if (randomKey && iv) {
                encryptedData = AESCrypto.aesEncryptEncode(JSON.stringify(requestData), randomKey, iv);
            }
            else {
                // If no encryption keys, send plain data
                console.warn('⚠️ No encryption keys available, sending plain data');
                encryptedData = JSON.stringify(requestData);
            }
            // Verify OTP
            const response = await InternalOTPApi.verifyOTPCodeRequest({
                appCheckToken: sendOTPResponseDto.appCheckToken,
                keyExchangeId: sendOTPResponseDto.keyExchangeDto.id,
                encryptedData
            });
            console.log(`📡 OTP verification response status: ${response.status}`);
            const responseData = response.data;
            if (InternalOTPApi.isSuccessStatusCode(response.status)) {
                try {
                    let jsonData;
                    // Try to decrypt if we have keys and encrypted response
                    if (randomKey && iv && responseData.e_data) {
                        console.log(`🔓 Decrypting OTP verification response`);
                        const decryptedData = AESCrypto.aesDecryptEncode(responseData.e_data, randomKey, iv);
                        jsonData = JSON.parse(decryptedData);
                    }
                    else {
                        // Use response data directly if not encrypted
                        console.log(`📄 Using plain OTP verification response`);
                        jsonData = responseData;
                    }
                    console.log(`✅ OTP verified successfully`, jsonData);
                    return {
                        isSuccess: true,
                        isError: false,
                        phoneNumber: sendOTPResponseDto.phoneNumber,
                        verificationId: jsonData.verification_id || jsonData.verificationId || '',
                        idToken: jsonData.id_token || jsonData.idToken || jsonData.token || '',
                        clientDeviceIp: sendOTPResponseDto.clientDeviceIp,
                        clientDeviceId: sendOTPResponseDto.clientDeviceId,
                        clientZone: sendOTPResponseDto.clientZone,
                        keyExchangeDto: sendOTPResponseDto.keyExchangeDto
                    };
                }
                catch (error) {
                    console.error('❌ Failed to extract verify OTP response:', error);
                    return this.createVerifyErrorResponse('failed-to-extract');
                }
            }
            else {
                console.error(`❌ OTP verification failed:`, responseData);
                const errors = responseData.errors || {};
                const errorInfo = this.getVerifyOTPCodeRequestErrorKeyMessage(errors);
                return {
                    ...this.createVerifyErrorResponse(errorInfo.key),
                    errorMessage: errorInfo.message
                };
            }
        }
        catch (error) {
            console.error('❌ Failed to verify OTP code:', error);
            // Log more details about the error
            if (error.response) {
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
            }
            return this.createVerifyErrorResponse('failed-to-send');
        }
    }
    /**
     * Get error key and message for send OTP request
     */
    getSendOTPRequestErrorKeyMessage(errors) {
        const firstError = this.getResponseFirstErrorMessage(errors);
        if ([
            InternalOtpErrorKeys.deviceAttemptsOTPReachMaxRetry,
            InternalOtpErrorKeys.devicePhoneNumberReachMaxDailyRetry,
            InternalOtpErrorKeys.devicePhoneNumberReachVerifiedOTPMaxRetry,
        ].some(key => errors.hasOwnProperty(key))) {
            return { key: 'too-many-requests', message: firstError };
        }
        return { key: 'failed', message: firstError };
    }
    /**
     * Get error key and message for verify OTP request
     */
    getVerifyOTPCodeRequestErrorKeyMessage(errors) {
        const firstError = this.getResponseFirstErrorMessage(errors);
        if ([
            InternalOtpErrorKeys.deviceAttemptsOTPReachMaxRetry,
            InternalOtpErrorKeys.devicePhoneNumberReachMaxDailyRetry,
            InternalOtpErrorKeys.devicePhoneNumberReachVerifiedOTPMaxRetry,
        ].some(key => errors.hasOwnProperty(key))) {
            return { key: 'too-many-requests', message: firstError };
        }
        if ([
            InternalOtpErrorKeys.verificationCodeIsNotFound,
            InternalOtpErrorKeys.verificationCodeIsInCorrect,
        ].some(key => errors.hasOwnProperty(key))) {
            return { key: 'ERROR_INVALID_VERIFICATION_CODE', message: firstError };
        }
        if (errors.hasOwnProperty(InternalOtpErrorKeys.verificationCodeIsExpired)) {
            return { key: 'ERROR_SESSION_EXPIRED', message: firstError };
        }
        if (errors.hasOwnProperty(InternalOtpErrorKeys.cannotCreateUserToken)) {
            return { key: 'ERROR_FETCH_IDTOKEN', message: firstError };
        }
        return { key: 'failed', message: firstError };
    }
    /**
     * Get first error message from errors object
     */
    getResponseFirstErrorMessage(errors) {
        const firstErrorKey = Object.keys(errors)[0];
        const firstError = errors[firstErrorKey]?.message || 'Failed';
        return firstError;
    }
    /**
     * Create error response for send OTP
     */
    createErrorResponse(errorKey) {
        return {
            isSuccess: false,
            isError: true,
            errorKey,
            phoneNumber: '',
            clientZone: '',
            clientDeviceId: '',
            clientDeviceIp: '',
            appCheckToken: '',
            verificationId: '',
            keyChallenge: ''
        };
    }
    /**
     * Create error response for verify OTP
     */
    createVerifyErrorResponse(errorKey) {
        return {
            idToken: '',
            verificationId: '',
            phoneNumber: '',
            clientZone: '',
            clientDeviceId: '',
            clientDeviceIp: '',
            isSuccess: false,
            isError: true,
            errorKey
        };
    }
}
