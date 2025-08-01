/**
 * Internal OTP API service
 * Exact adaptation from Dart InternalOTPApi
 */
export declare class InternalOTPApi {
    /**
     * Get language code (defaulting to 'la' for Lao)
     */
    private static getLangCode;
    /**
     * Perform key exchange with the server
     * Matches: $endPoint/v1/client/auth/key-exchange
     */
    static keyExchange(params: {
        appCheckToken: string;
        publicKey: string;
        phoneNumber: string;
        clientDeviceIp: string;
        clientDeviceId: string;
        clientZone: "LA";
    }): Promise<any>;
    /**
     * Send OTP request to server
     * Matches: $endPoint/v1/client/auth/send-otp-code
     */
    static sendOTPRequest(params: {
        appCheckToken: string;
        keyExchangeId: string;
        encryptedData: string;
    }): Promise<any>;
    /**
     * Verify OTP code with server
     * Matches: $endPoint/v1/client/auth/verify-otp-code
     */
    static verifyOTPCodeRequest(params: {
        appCheckToken: string;
        keyExchangeId: string;
        encryptedData: string;
    }): Promise<any>;
    /**
     * Check if status code indicates success
     * @param statusCode - HTTP status code
     * @returns true if success status code
     */
    static isSuccessStatusCode(statusCode: number): boolean;
}
