import { Ref } from 'vue';
/**
 * 🔑 IMPORTANT: Firebase Keys Explanation
 *
 * MOBILE APP (Flutter/Dart):
 * - Uses google-services.json (Android) / GoogleService-Info.plist (iOS)
 * - Mobile API Key: AIzaSyA_mobile_key_different_format
 * - App ID: 1:123:android:abcdef or 1:123:ios:abcdef
 *
 * WEB APP (TypeScript/Vue):
 * - Uses JavaScript/TypeScript configuration object
 * - Web API Key: AIzaSyB_web_key_different_format
 * - App ID: 1:123:web:different_web_id
 *
 * BOTH SHARE:
 * - Same Project ID
 * - Same Authentication methods
 * - Same Firestore database
 * - Same App Check (but different tokens)
 */
declare const currentUser: Ref<any | null>;
declare const isAuthenticated: Ref<boolean, boolean>;
declare const firebaseToken: Ref<string, string>;
declare const getCurrentToken: () => Promise<string>;
declare const signInWithGoogle: () => Promise<{
    success: boolean;
    user: any;
    token: string;
    error?: undefined;
} | {
    success: boolean;
    error: unknown;
    user?: undefined;
    token?: undefined;
}>;
declare const signOut: () => Promise<{
    success: boolean;
    error?: undefined;
} | {
    success: boolean;
    error: unknown;
}>;
export { currentUser, isAuthenticated, firebaseToken, signInWithGoogle, signOut, getCurrentToken };
