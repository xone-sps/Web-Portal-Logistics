# Firebase Configuration: Mobile App vs Web App

## 🔑 **Key Differences**

### **Mobile App (Flutter/Dart)**
- **Platform:** Android/iOS native app
- **Config Files:** 
  - `android/app/google-services.json`
  - `ios/Runner/GoogleService-Info.plist`
- **API Key Format:** `AIzaSyA_mobile_specific_key`
- **App ID:** `1:123456:android:abcdef` or `1:123456:ios:abcdef`

### **Web App (TypeScript/Vue)**
- **Platform:** Browser/Web
- **Config:** JavaScript object in `firebase.ts`
- **API Key Format:** `AIzaSyB_web_specific_key`
- **App ID:** `1:123456:web:different_web_id`

## 🚀 **How to Get Web Firebase Keys**

### **Step 1: Firebase Console**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your existing project (same one used for mobile app)
3. Click "Project Settings" (gear icon)

### **Step 2: Add Web App**
1. In project settings, scroll to "Your apps"
2. Click "+ Add app" 
3. Select "Web" (</>) icon
4. Enter app nickname: "HAL Portal Web"
5. **Enable Firebase Hosting:** ✅ (optional)
6. Click "Register app"

### **Step 3: Copy Web Config**
Firebase will show you a config object like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyB_your_actual_web_key_here",
  authDomain: "hal-logistics-xxxx.firebaseapp.com", 
  projectId: "hal-logistics-xxxx", // Same as mobile
  storageBucket: "hal-logistics-xxxx.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:your_web_app_id",
  measurementId: "G-XXXXXXXXXX"
};
```

### **Step 4: Update Web App**
1. Copy the config from Firebase Console
2. Replace the placeholder config in `src/plugins/firebase.ts`:

```typescript
const FIREBASE_WEB_CONFIG = {
  // Paste your actual web config here
  apiKey: "AIzaSyB_your_actual_web_key_here",
  authDomain: "hal-logistics-xxxx.firebaseapp.com", 
  projectId: "hal-logistics-xxxx",
  storageBucket: "hal-logistics-xxxx.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:your_web_app_id",
  measurementId: "G-XXXXXXXXXX"
};

const FIREBASE_CONFIGURED = true; // Change to true
```

## 🔒 **App Check Configuration**

### **For Web (Required for OTP API):**

1. **Enable App Check in Firebase Console:**
   - Go to Project Settings → App Check
   - Click "Register" for your web app
   - Choose "reCAPTCHA v3"

2. **Get reCAPTCHA Site Key:**
   - Go to [Google reCAPTCHA](https://www.google.com/recaptcha/admin)
   - Create new site key for your domain
   - Select "reCAPTCHA v3"
   - Add your domain (localhost for dev)

3. **Update firebase.ts:**
```typescript
initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider('your-recaptcha-site-key'),
  isTokenAutoRefreshEnabled: true
})
```

## 🔄 **Token Flow Differences**

### **Mobile App:**
1. Firebase Auth → Firebase ID Token
2. App Check → App Check Token
3. Both sent to your OTP API

### **Web App:**
1. Firebase Auth (Web) → Firebase ID Token (different format)
2. App Check (Web) → App Check Token (different validation)
3. Both sent to same OTP API endpoints

## ⚠️ **Important Notes**

1. **Same Project, Different Apps:** Both mobile and web use the same Firebase project but have different app configurations

2. **Different Tokens:** The Firebase ID tokens will be different format/content between mobile and web, but both are valid

3. **Backend Compatibility:** Your backend should accept tokens from both platforms if configured properly

4. **Development:** Currently using mock tokens - switch to real Firebase when ready

## 🧪 **Testing**

### **With Mock (Current):**
```bash
# Console output will show:
🔐 Mock Google Sign In (Web)
🔑 Firebase token obtained: mock_firebase_token_...
```

### **With Real Firebase:**
```bash
# Console output will show:
🔥 Initializing Firebase Auth
🔑 Firebase token obtained: eyJhbGciOiJSUzI1NiIs...
```

## 🎯 **Next Steps**

1. Get web Firebase config from console
2. Update `FIREBASE_WEB_CONFIG` in `firebase.ts`
3. Set `FIREBASE_CONFIGURED = true`
4. Test OTP flow with real Firebase tokens
5. Configure App Check for production

Your mobile app and web app will then share the same authentication system while using platform-appropriate configurations!
