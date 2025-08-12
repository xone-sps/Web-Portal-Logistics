/**
 * OTP-related TypeScript interfaces adapted from Dart models
 * Exact adaptation from internal_otp_api.dart and internal_auth_opt_service.dart
 */
/**
 * Phone Verification States
 * Adapted from Dart PhoneVerifyState enum
 */
export var PhoneVerifyState;
(function (PhoneVerifyState) {
    PhoneVerifyState["Initial"] = "Initial";
    PhoneVerifyState["CodeSent"] = "CodeSent";
    PhoneVerifyState["Verifying"] = "Verifying";
    PhoneVerifyState["Signing"] = "Signing";
    PhoneVerifyState["Verified"] = "Verified";
    PhoneVerifyState["Exceeded"] = "Exceeded";
    PhoneVerifyState["Failed"] = "Failed";
    PhoneVerifyState["VerifyByCode"] = "VerifyByCode";
    PhoneVerifyState["AutoRetrievalTimeOut"] = "AutoRetrievalTimeOut";
    PhoneVerifyState["IdExists"] = "IdExists";
    PhoneVerifyState["IdNotExists"] = "IdNotExists";
    PhoneVerifyState["InvalidToken"] = "InvalidToken"; // Invalid token
})(PhoneVerifyState || (PhoneVerifyState = {}));
/**
 * Country Code Phone Prefixes
 * Adapted from Dart _countryCodePhonePrefix
 */
export const COUNTRY_CODE_PHONE_PREFIX = {
    la: '+85620', // Laos
    th: '+66', // Thailand
    zh: '+86' // China
};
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
};
