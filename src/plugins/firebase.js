import { ref } from 'vue';
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider, signInWithPopup, getIdToken } from "firebase/auth";
import { initializeAppCheck, ReCaptchaV3Provider, getToken } from "firebase/app-check";
// Firebase Web Configuration (Different from Mobile App keys)
const FIREBASE_WEB_CONFIG = {
    apiKey: "AIzaSyAkn9gSeKMUOZlrLrveqxzEKuEGTGvpWeA",
    authDomain: "hal-express.firebaseapp.com",
    projectId: "hal-express",
    storageBucket: "hal-express.firebasestorage.app",
    messagingSenderId: "966781301912",
    appId: "1:966781301912:web:a4304a5fa0aef20c094ced",
    measurementId: "G-XVW3N3YWL7"
};
// Initialize Firebase App
const app = initializeApp(FIREBASE_WEB_CONFIG);
const analytics = getAnalytics(app);
const auth = getAuth(app);
// Initialize App Check with reCAPTCHA v3
// Note: You'll need to replace 'your-recaptcha-site-key' with your actual key
const appCheck = initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider('6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'), // This is a test key, replace with your real key
    isTokenAutoRefreshEnabled: true
});
// Check if Firebase config is available
const FIREBASE_CONFIGURED = true; // ✅ Set to true - real Firebase web config is now available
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
// Reactive user state
const currentUser = ref(null);
const isAuthenticated = ref(false);
const firebaseToken = ref('');
// Helper functions
const generateMockToken = () => {
    const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
        iss: 'https://securetoken.google.com/hal-portal-mock',
        aud: 'hal-portal-mock',
        auth_time: Math.floor(Date.now() / 1000),
        user_id: 'mock_user_id',
        sub: 'mock_user_id',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
        email: 'mockuser@example.com',
        email_verified: true,
        firebase: {
            identities: { email: ['mockuser@example.com'] },
            sign_in_provider: 'google.com'
        }
    }));
    const signature = 'mock_signature';
    return `${header}.${payload}.${signature}`;
};
// Get current token (real Firebase implementation)
const getCurrentToken = async () => {
    try {
        // For OTP flow, we need App Check tokens, not ID tokens
        // App Check works without user authentication
        const appCheckToken = await getAppCheckToken();
        if (appCheckToken) {
            firebaseToken.value = appCheckToken;
            localStorage.setItem('firebase_token', appCheckToken);
            return appCheckToken;
        }
        // Fallback: If user is authenticated, get ID token
        if (FIREBASE_CONFIGURED && currentUser.value) {
            const idToken = await getIdToken(currentUser.value, true);
            firebaseToken.value = idToken;
            localStorage.setItem('firebase_token', idToken);
            return idToken;
        }
        throw new Error('No Firebase token available');
    }
    catch (error) {
        console.error('❌ Firebase token error:', error);
        throw error; // Don't fall back to mock - let the error surface
    }
};
// Get App Check token (for unauthenticated requests like OTP)
const getAppCheckToken = async () => {
    try {
        if (!FIREBASE_CONFIGURED) {
            throw new Error('Firebase not configured');
        }
        // Get App Check token (doesn't require user authentication)
        const appCheckTokenResult = await getToken(appCheck);
        return appCheckTokenResult.token;
    }
    catch (error) {
        console.error('❌ App Check token error:', error);
        return null;
    }
};
// Google Sign In (real Firebase implementation)
const signInWithGoogle = async () => {
    try {
        if (FIREBASE_CONFIGURED) {
            // Real Firebase Web implementation using pre-initialized auth
            const provider = new GoogleAuthProvider();
            // Optional: Add additional scopes if needed
            // provider.addScope('email');
            // provider.addScope('profile');
            const result = await signInWithPopup(auth, provider);
            const user = result.user;
            // Get Firebase ID token (this is what your backend needs)
            const idToken = await getIdToken(user);
            currentUser.value = user;
            isAuthenticated.value = true;
            firebaseToken.value = idToken;
            localStorage.setItem('firebase_token', idToken);
            console.log('🔥 Real Firebase Sign In successful');
            console.log('User:', user.email);
            console.log('Token obtained:', idToken.substring(0, 50) + '...');
            return {
                success: true,
                user: user,
                token: idToken
            };
        }
        else {
            // Mock implementation fallback
            console.log('🔐 Mock Google Sign In (Web)');
            const mockToken = generateMockToken();
            currentUser.value = {
                uid: 'mock_web_user_id',
                email: 'webuser@example.com',
                displayName: 'Mock Web User'
            };
            isAuthenticated.value = true;
            return {
                success: true,
                user: currentUser.value,
                token: mockToken
            };
        }
    }
    catch (error) {
        console.error('Error signing in with Google:', error);
        return { success: false, error };
    }
};
// Sign out
const signOut = async () => {
    try {
        currentUser.value = null;
        isAuthenticated.value = false;
        firebaseToken.value = '';
        localStorage.removeItem('firebase_token');
        if (FIREBASE_CONFIGURED) {
            // Real Firebase sign out would go here
        }
        return { success: true };
    }
    catch (error) {
        console.error('Error signing out:', error);
        return { success: false, error };
    }
};
// Initialize on load
const initializeAuth = () => {
    if (FIREBASE_CONFIGURED) {
        console.log('🔥 Initializing Firebase Auth');
        // Real Firebase initialization would go here
    }
    else {
        console.log('🔧 Using mock Firebase for development');
        // Check for existing token
        const storedToken = localStorage.getItem('firebase_token');
        if (storedToken) {
            firebaseToken.value = storedToken;
            currentUser.value = {
                uid: 'mock_user_id',
                email: 'user@example.com',
                displayName: 'Mock User'
            };
            isAuthenticated.value = true;
        }
    }
};
// Auto-initialize
initializeAuth();
export { currentUser, isAuthenticated, firebaseToken, signInWithGoogle, signOut, getCurrentToken };
