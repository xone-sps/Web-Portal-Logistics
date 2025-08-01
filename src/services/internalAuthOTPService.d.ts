import type { SendOTPRequestDto, SendOTPResponseDto, VerifyOTPCodeResponseDto, ClientDeviceInfo } from '../types/OTPTypes.js';
/**
 * Internal Auth OTP Service
 * TypeScript adaptation of Dart InternalAuthOTPService
 */
export declare class InternalAuthOTPService {
    private readonly defaultCaptchaAnswer;
    /**
     * Get Firebase App Check token
     * @returns Promise<string> - Firebase token
     */
    getFirebaseAppCheckToken(): Promise<string>;
    /**
     * Get client device information
     * @returns Promise<ClientDeviceInfo> - Device info
     */
    getClientDeviceInfo(): Promise<ClientDeviceInfo>;
    /**
     * Get the current device ID using centralized device info utility
     */
    getDeviceId(): string;
    /**
     * Get user's IP address (simplified implementation)
     * In production, you might want to use a proper IP detection service
     */
    private getUserIPAddress;
    /**
     * Perform key exchange and prepare OTP request
     * Browser-compatible implementation of Dart authKeyExchangeWithSendOTPRequest
     * @param phoneNumber - User's phone number
     * @param clientZone - Client zone (e.g., 'LA' for Laos)
     * @param actionRef - Action reference ("register" or "forgot-password")
     * @returns Promise<SendOTPRequestDto>
     */
    authKeyExchangeWithSendOTPRequest(phoneNumber: string, clientZone: string, actionRef: string): Promise<SendOTPRequestDto>;
    /**
     * Generate browser client identifier
     * Used instead of RSA public key for browser clients
     */
    private generateBrowserClientIdentifier;
    /**
     * Send OTP request
     * Adapted from Dart sendOTPRequest method
     * @param sendOTPRequestDto - OTP request data
     * @returns Promise<SendOTPResponseDto>
     */
    sendOTPRequest(sendOTPRequestDto: SendOTPRequestDto): Promise<SendOTPResponseDto>;
    /**
     * Verify OTP code
     * @param verifyOtpCode - OTP code to verify
     * @param sendOTPResponseDto - Previous OTP response data
     * @returns Promise<VerifyOTPCodeResponseDto>
     */
    verifyOTPCodeRequest(verifyOtpCode: string, sendOTPResponseDto: SendOTPResponseDto): Promise<VerifyOTPCodeResponseDto>;
    /**
     * Get error key and message for send OTP request
     */
    private getSendOTPRequestErrorKeyMessage;
    /**
     * Get error key and message for verify OTP request
     */
    private getVerifyOTPCodeRequestErrorKeyMessage;
    /**
     * Get first error message from errors object
     */
    private getResponseFirstErrorMessage;
    /**
     * Create error response for send OTP
     */
    private createErrorResponse;
    /**
     * Create error response for verify OTP
     */
    private createVerifyErrorResponse;
}
