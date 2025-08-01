/**
 * Device Information Utilities
 * Provides access to device-related information used throughout the app
 */
/**
 * Get the current device ID (persisted in localStorage)
 * @returns string - The device ID (UUID v4 format)
 */
export declare function getDeviceId(): string;
/**
 * Reset/regenerate the device ID (useful for testing or troubleshooting)
 */
export declare function resetDeviceId(): string;
/**
 * Get device information for debugging
 */
export declare function getDeviceInfo(): {
    deviceId: string;
    userAgent: string;
    platform: string;
    language: string;
    cookieEnabled: boolean;
    onLine: boolean;
    timestamp: string;
};
/**
 * Log current device information to console (for debugging)
 */
export declare function logDeviceInfo(): {
    deviceId: string;
    userAgent: string;
    platform: string;
    language: string;
    cookieEnabled: boolean;
    onLine: boolean;
    timestamp: string;
};
