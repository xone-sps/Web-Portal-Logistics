/**
 * OTP-related TypeScript interfaces adapted from Dart models
 * Exact adaptation from internal_otp_api.dart and internal_auth_opt_service.dart
 */
/**
 * Key Exchange DTO - Stores cryptographic keys for secure communication
 * Adapted from Dart KeyExchangeDto
 */
export interface KeyExchangeDto {
    id: string;
    iv: string;
    randomKey: string;
}
/**
 * Client Device Information
 * Adapted from Dart client device info collection
 */
export interface ClientDeviceInfo {
    clientDeviceIp: string;
    clientDeviceId: string;
}
/**
 * Send OTP Request DTO
 * Adapted from Dart SendOTPRequestDto
 */
export interface SendOTPRequestDto {
    isSuccess: boolean;
    appCheckToken: string;
    phoneNumber: string;
    actionRef: string;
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
    keyChallenge: string;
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
    idToken: string;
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
export declare enum PhoneVerifyState {
    Initial = "Initial",// First state
    CodeSent = "CodeSent",// Send code success
    Verifying = "Verifying",// Checking OTP
    Signing = "Signing",// Signing in / signing up
    Verified = "Verified",// Success login or register
    Exceeded = "Exceeded",// Over time submit request
    Failed = "Failed",// Unknown error
    VerifyByCode = "VerifyByCode",// Verify by code error
    AutoRetrievalTimeOut = "AutoRetrievalTimeOut",// Time out
    IdExists = "IdExists",// Tel already exists
    IdNotExists = "IdNotExists",// User doesn't exist
    InvalidToken = "InvalidToken"
}
/**
 * Country Code Phone Prefixes
 * Adapted from Dart _countryCodePhonePrefix
 */
export declare const COUNTRY_CODE_PHONE_PREFIX: {
    readonly la: "+85620";
    readonly th: "+66";
    readonly zh: "+86";
};
/**
 * Internal OTP Error Keys
 * Adapted from Dart InternalOtpErrorKeys
 */
export declare const InternalOtpErrorKeys: {
    readonly deviceAttemptsOTPReachMaxRetry: "device_attempts_otp_reach_max_retry";
    readonly devicePhoneNumberReachMaxDailyRetry: "device_phone_number_reach_max_daily_retry";
    readonly devicePhoneNumberReachVerifiedOTPMaxRetry: "device_phone_number_reach_verified_otp_max_retry";
    readonly verificationCodeIsNotFound: "verification_code_is_not_found";
    readonly verificationCodeIsInCorrect: "verification_code_is_incorrect";
    readonly verificationCodeIsExpired: "verification_code_is_expired";
    readonly cannotCreateUserToken: "cannot_create_user_token";
};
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
