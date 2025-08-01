/**
 * Device Information Utilities
 * Provides access to device-related information used throughout the app
 */
/**
 * Get the current device ID (persisted in localStorage)
 * @returns string - The device ID (UUID v4 format)
 */
export function getDeviceId() {
    const existingDeviceId = localStorage.getItem('hal_device_id');
    if (existingDeviceId) {
        return existingDeviceId;
    }
    // Generate new UUID v4 if none exists
    const uuid = generateUUIDv4();
    localStorage.setItem('hal_device_id', uuid);
    console.log('🆔 Generated new device ID:', uuid);
    return uuid;
}
/**
 * Reset/regenerate the device ID (useful for testing or troubleshooting)
 */
export function resetDeviceId() {
    localStorage.removeItem('hal_device_id');
    return getDeviceId();
}
/**
 * Generate a UUID v4 format string
 * Format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
 */
function generateUUIDv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
/**
 * Get device information for debugging
 */
export function getDeviceInfo() {
    return {
        deviceId: getDeviceId(),
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        cookieEnabled: navigator.cookieEnabled,
        onLine: navigator.onLine,
        timestamp: new Date().toISOString()
    };
}
/**
 * Log current device information to console (for debugging)
 */
export function logDeviceInfo() {
    const info = getDeviceInfo();
    console.log('📱 Device Information:', info);
    return info;
}
