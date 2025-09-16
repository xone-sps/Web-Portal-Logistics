/**
 * OTP-related TypeScript interfaces adapted from Dart models
 * Exact adaptation from internal_otp_api.dart and internal_auth_opt_service.dart
 */

/**
 * Key Exchange DTO - Stores cryptographic keys for secure communication
 * Adapted from Dart KeyExchangeDto
 */
export interface KeyExchangeDto {
  id: string;           // Key exchange ID
  iv: string;           // Initialization vector for AES
  randomKey: string;    // AES key for encryption/decryption
}

/**
 * Client Device Information
 * Adapted from Dart client device info collection
 */
export interface ClientDeviceInfo {
  clientDeviceIp: string;
  clientDeviceId: string;  // User agent or device identifier
}

/**
 * Send OTP Request DTO
 * Adapted from Dart SendOTPRequestDto
 */
export interface SendOTPRequestDto {
  isSuccess: boolean;
  appCheckToken: string;
  phoneNumber: string;
  actionRef: string;           // "register" or "forgot-password"
  clientDeviceIp: string;
  clientDeviceId: string;
  clientZone: string;
  keyExchangeDto?: KeyExchangeDto;
}

/**
 * Send OTP Response DTO
 * Adapted from Dart SendOTPResponseDto
 */
export interface SendOTPResponseDto {
  isSuccess: boolean;
  isError: boolean;
  phoneNumber: string;
  clientZone: string;
  clientDeviceId: string;
  clientDeviceIp: string;
  appCheckToken: string;
  verificationId: string;
  keyChallenge: string;         // Additional verification data
  keyExchangeDto?: KeyExchangeDto;
  errorKey?: string;
  errorMessage?: string;
}

/**
 * Verify OTP Code Response DTO
 * Adapted from Dart VerifyOTPCodeResponseDto
 */
export interface VerifyOTPCodeResponseDto {
  isSuccess: boolean;
  isError: boolean;
  idToken: string;              // Firebase ID token for authentication
  verificationId: string;
  phoneNumber: string;
  clientZone: string;
  clientDeviceId: string;
  clientDeviceIp: string;
  keyExchangeDto?: KeyExchangeDto;
  errorKey?: string;
  errorMessage?: string;
}

/**
 * Phone Verification States
 * Adapted from Dart PhoneVerifyState enum
 */
export enum PhoneVerifyState {
  Initial = 'Initial',                      // First state
  CodeSent = 'CodeSent',                   // Send code success
  Verifying = 'Verifying',                 // Checking OTP
  Signing = 'Signing',                     // Signing in / signing up
  Verified = 'Verified',                   // Success login or register
  Exceeded = 'Exceeded',                   // Over time submit request
  Failed = 'Failed',                       // Unknown error
  VerifyByCode = 'VerifyByCode',          // Verify by code error
  AutoRetrievalTimeOut = 'AutoRetrievalTimeOut', // Time out
  IdExists = 'IdExists',                   // Tel already exists
  IdNotExists = 'IdNotExists',            // User doesn't exist
  InvalidToken = 'InvalidToken'            // Invalid token
}

/**
 * Country Code Phone Prefixes
 * Adapted from Dart _countryCodePhonePrefix
 */
export const COUNTRY_CODE_PHONE_PREFIX = {
  la: '+85620',  // Laos
  th: '+66',     // Thailand
  zh: '+86'      // China
} as const;

/**
 * Internal OTP Error Keys
 * Adapted from Dart InternalOtpErrorKeys
 */
export const InternalOtpErrorKeys = {
  deviceAttemptsOTPReachMaxRetry: 'device_attempts_otp_reach_max_retry',
  devicePhoneNumberReachMaxDailyRetry: 'device_phone_number_reach_max_daily_retry',
  devicePhoneNumberReachVerifiedOTPMaxRetry: 'device_phone_number_reach_verified_otp_max_retry',
  verificationCodeIsNotFound: 'verification_code_is_not_found',
  verificationCodeIsInCorrect: 'verification_code_is_incorrect',
  verificationCodeIsExpired: 'verification_code_is_expired',
  cannotCreateUserToken: 'cannot_create_user_token'
} as const;

/**
 * OTP Request Encrypted Data
 * Used for sending encrypted OTP data to server
 */
export interface OTPRequestData {
  captcha_answer: string;
  action_ref: string;
  phone_number: string;
  client_device_ip: string;
  client_device_id: string;
  client_zone: string;
}

/**
 * OTP Verification Encrypted Data
 * Used for verifying OTP code with server
 */
export interface OTPVerificationData {
  captcha_answer: string;
  otp_code: string;
  phone_number: string;
  verification_id: string;
  key_challenge: string;
  client_device_ip: string;
  client_device_id: string;
  client_zone: string;
}
