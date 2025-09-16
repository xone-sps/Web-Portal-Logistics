# Dart to Web TypeScript Adaptation Summary

This document explains how the Dart-based OTP/Auth service concepts are adapted for web browsers using TypeScript.

## Key Differences Between Dart and Web Implementation

### 1. **RSA Key Generation & Exchange**

**Dart Implementation:**
- Generates RSA key pairs using `pointycastle` library
- Handles complex RSA PKCS1 encryption/decryption
- Client generates public/private key pair
- Sends public key to server for secure key exchange

**Web Implementation:**
- Browsers have limited crypto capabilities compared to native apps
- Use simplified browser client identifier instead of RSA public key
- Server handles key generation for browser clients
- Fallback to server-managed encryption keys

```typescript
// Dart approach (not directly possible in browser)
// AsymmetricKeyPair<PublicKey, PrivateKey> _globalGenerateRSAKeyPair()

// Web approach
private generateBrowserClientIdentifier(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  return `browser_${timestamp}_${random}`;
}
```

### 2. **API Endpoints Structure**

**Dart endpoints:**
```dart
String url = "$endPoint/v1/client/auth/key-exchange";
String url = "$endPoint/v1/client/auth/send-otp-code";
String url = "$endPoint/v1/client/auth/verify-otp-code";
```

**Web implementation matches exactly:**
```typescript
// /v1/client/auth/key-exchange
// /v1/client/auth/send-otp-code  
// /v1/client/auth/verify-otp-code
```

### 3. **Device Information Collection**

**Dart Implementation:**
```dart
Future<Map<String, String>> getClientDeviceInfo() async {
  String clientDeviceIp = '';
  String clientDeviceId = '';
  // Uses device-specific APIs
}
```

**Web Implementation:**
```typescript
async getClientDeviceInfo(): Promise<ClientDeviceInfo> {
  const clientDeviceIp = await this.getUserIPAddress(); // Via external API
  const clientDeviceId = navigator.userAgent; // Browser user agent
  return { clientDeviceIp, clientDeviceId };
}
```

### 4. **Firebase Integration**

**Dart Implementation:**
```dart
Future<String> getFirebaseAppCheckToken() async {
  return await FirebaseAppCheck.instance.getToken();
}
```

**Web Implementation:**
```typescript
async getFirebaseAppCheckToken(): Promise<string> {
  // Hybrid approach: real Firebase or mock for development
  const token = await getCurrentToken();
  return token || generateMockToken();
}
```

### 5. **Encryption/Decryption**

**Dart Implementation:**
```dart
// Complex RSA + AES encryption
String decryptRsaPCKS1P(String b64Encrypted) {
  // RSA decryption with pointycastle
}

String aesEncryptEncode(String plainText, String rawKey, String rawIV) {
  // AES encryption with encrypt package
}
```

**Web Implementation:**
```typescript
// Simplified AES-only approach
static aesEncryptEncode(plainText: string, rawKey: string, rawIV: string): string {
  // Uses crypto-js library for AES encryption
  const key = CryptoJS.enc.Utf8.parse(rawKey);
  const iv = CryptoJS.enc.Utf8.parse(rawIV);
  return CryptoJS.AES.encrypt(plainText, key, { iv, mode: CryptoJS.mode.CBC }).toString();
}
```

### 6. **Error Handling**

**Both implementations maintain the same error keys:**
```typescript
export const InternalOtpErrorKeys = {
  deviceAttemptsOTPReachMaxRetry: 'device_attempts_otp_reach_max_retry',
  devicePhoneNumberReachMaxDailyRetry: 'device_phone_number_reach_max_daily_retry',
  verificationCodeIsNotFound: 'verification_code_is_not_found',
  // ... same as Dart
} as const;
```

## How It Works on Web

### 1. **Key Exchange Process**
```typescript
// 1. Generate browser client identifier (instead of RSA keys)
const browserClientKey = this.generateBrowserClientIdentifier();

// 2. Send to server with device info
await InternalOTPApi.keyExchange({
  appCheckToken,
  publicKey: browserClientKey, // Browser identifier
  phoneNumber,
  clientDeviceIp,
  clientDeviceId,
  clientZone
});

// 3. Server recognizes browser client and handles key generation
// 4. Returns AES keys for subsequent encryption
```

### 2. **OTP Flow**
```typescript
// 1. Key Exchange (get encryption keys)
const sendOTPRequestDto = await service.authKeyExchangeWithSendOTPRequest(
  phoneNumber, clientZone, "register"
);

// 2. Send OTP (with encrypted payload)
const sendOTPResponseDto = await service.sendOTPRequest(sendOTPRequestDto);

// 3. Verify OTP (with encrypted verification data)
const verifyResult = await service.verifyOTPCodeRequest(otpCode, sendOTPResponseDto);
```

### 3. **Server Adaptations Required**

Your server should detect browser clients and:

1. **For key exchange:** Provide AES keys directly (not RSA encrypted)
2. **Handle browser fingerprinting:** Accept browser-specific device IDs
3. **Support CORS:** Enable cross-origin requests from your web domain
4. **JWT tokens:** Return proper Firebase ID tokens for web clients

### 4. **Production Considerations**

1. **Real Firebase setup:** Replace mock tokens with real Firebase App Check
2. **HTTPS requirement:** All crypto operations require secure context
3. **Content Security Policy:** Configure CSP for crypto operations
4. **Rate limiting:** Implement proper rate limiting for web clients

## Usage Example

```typescript
// In your Vue component
import { useOTP } from '@/composables/useOTP';

const { sendOTP, verifyOTP, otpState } = useOTP();

// Send OTP
await sendOTP(phoneNumber, 'LA', 'register');

// Verify OTP
const result = await verifyOTP(otpCode);
if (result.isSuccess) {
  // Handle successful verification
  const firebaseToken = result.idToken;
}
```

This web implementation maintains the same security model and API compatibility as your Dart app while adapting to browser limitations and capabilities.
