import 'dart:convert';

import 'package:basic_utils/basic_utils.dart';
import 'package:encrypt/encrypt.dart';
import 'package:encrypt/encrypt.dart' as aec_encrypt;

// import 'package:firebase_app_check/firebase_app_check.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:hal_logistics/apis/base_api.dart';
import 'package:hal_logistics/apis/internal_otp_api.dart';
import 'package:hal_logistics/const/internal_otp_error_keys.dart';
import 'package:hal_logistics/models/internalOTP/key_exchange_dto.dart';
import 'package:hal_logistics/models/internalOTP/send_otp_request_dto.dart';
import 'package:hal_logistics/models/internalOTP/send_otp_response_dto.dart';
import 'package:hal_logistics/models/internalOTP/verify_otp_code_response_dto.dart';
import 'package:hal_logistics/register/locator.dart';
import 'package:hal_logistics/services/user_supplied_agent_service.dart';
import 'package:hal_logistics/services/utilities/app_logger.dart';
import 'package:hal_logistics/services/utilities/type_cast.dart';
import 'package:pointycastle/export.dart';

/// Top level functions
/// Actual RSA key generation function
AsymmetricKeyPair<PublicKey, PrivateKey> _globalGenerateRSAKeyPair(dynamic _) {
  return CryptoUtils.generateRSAKeyPair();
}

class InternalAuthOTPService {
  final String _defaultCaptchaAnswer = "53mg0p4VYZrNlrMD4gyz";

  // Start [Services]
  final UserSuppliedAgentService userSuppliedAgentService =
      locator<UserSuppliedAgentService>();

  // To store the KeyPair
  static AsymmetricKeyPair? rsaPCKS1KeyPair;

  /// @Start RSA Helper
  /// RSA key generation in a separate isolate
  Future<void> _generateRSAKeyPairIsolate() async {
    /// Generate RSA Key Pair and Set to Memory
    rsaPCKS1KeyPair = await compute(_globalGenerateRSAKeyPair, null);
  }

  void _clearRSAKeyPairMemory() {
    /// Clear generated RSA Key Pair and Set to Memory
    rsaPCKS1KeyPair = null;
  }

  String decodeBase64ToStringBytes(String encoded) {
    Uint8List decodedBytes = base64Decode(encoded);
    return String.fromCharCodes(decodedBytes);
  }

  String decryptRsaPCKS1P(String b64Encrypted) {
    /// Check keypair
    checkRsaKeyPair();
    var privateKey = rsaPCKS1KeyPair!.privateKey;

    /// Defined data
    var encryptedData = base64Decode(b64Encrypted);
    var rsaEncoding = OAEPEncoding.withSHA256(RSAEngine());
    final PrivateKeyParameter<RSAPrivateKey> privateKeyParams =
        PrivateKeyParameter(privateKey);
    rsaEncoding.init(false, privateKeyParams);
    var decrypted = rsaEncoding.process(encryptedData);
    return String.fromCharCodes(decrypted);
  }

  String encodeRsaPublicKeyPemString() {
    String publicKeyEncode = CryptoUtils.encodeRSAPublicKeyToPemPkcs1(
        convertToRSAPublicKey(rsaPCKS1KeyPair!.publicKey));
    return base64Encode(publicKeyEncode.codeUnits);
  }

  void checkRsaKeyPair() {
    if (rsaPCKS1KeyPair == null) {
      throw PlatformException(
          code: 'ERROR_NO_KEY_PAIR', message: 'No key pair exists.');
    }
  }

  RSAPublicKey convertToRSAPublicKey(PublicKey publicKey) {
    if (publicKey is RSAPublicKey) {
      return publicKey;
    }
    throw ArgumentError('Not an RSA public key', 'ERROR_NO_RSA_PUBLIC_KEY');
  }

  /// @End RSA Helper

  /// @Start AES Helper
  Encrypter _aseEncryptor(String rawKey) {
    final key = aec_encrypt.Key.fromBase64(base64Encode(rawKey.codeUnits));
    return Encrypter(AES(key, mode: aec_encrypt.AESMode.cbc));
  }

  String aesEncryptEncode(String plainText, String rawKey, String rawIV) {
    final encrypter = _aseEncryptor(rawKey);
    final iv = aec_encrypt.IV.fromBase64(base64Encode(rawIV.codeUnits));
    return encrypter.encrypt(plainText, iv: iv).base64;
  }

  String aesDecryptEncode(String encrypted, String rawKey, String rawIV) {
    final encrypter = _aseEncryptor(rawKey);
    final iv = aec_encrypt.IV.fromBase64(base64Encode(rawIV.codeUnits));
    return String.fromCharCodes(
        encrypter.decrypt64(encrypted, iv: iv).codeUnits);
  }

  /// @End AES Helper

  /// Firebase App Check
  Future<String> getFirebaseAppCheckToken() async {
    try {
      // return await FirebaseAppCheck.instance.getToken();
    } catch (e) {
      AppLogger.printText('Failed to get app check token: $e');

      /// Use recaptcha for human verification
    }
    return Future.value('');
  }

  /// Get client device info
  Future<Map<String, String>> getClientDeviceInfo() async {
    String clientDeviceIp = '';
    String clientDeviceId = '';
    final userSuppliedInfo =
        await userSuppliedAgentService.getSuppliedUserAgentInfo();
    if (userSuppliedInfo.isNotEmpty) {
      clientDeviceIp = userSuppliedInfo['ipAddress'];
      clientDeviceId = userSuppliedInfo['userAgent'];
    }
    return {
      'clientDeviceIp': clientDeviceIp,
      'clientDeviceId': clientDeviceId,
    };
  }

  /// Firebase App Check

  /// Future<SendOTPRequestDto> authKeyExchangeWithSendOTPRequest(String phoneNumber, String clientZone, String actionRef)
  Future<SendOTPRequestDto> authKeyExchangeWithSendOTPRequest(
      String phoneNumber, String clientZone, String actionRef) async {
    /// Await to Generate RSA Key Pair and Set to Memory
    await _generateRSAKeyPairIsolate();

    /// Get key pair for base64 encode
    final String publicKeyEncode = encodeRsaPublicKeyPemString();

    /// Get App Token
    final String appCheckToken = await getFirebaseAppCheckToken();

    /// Get user supplied
    final deviceInfo = await getClientDeviceInfo();
    final String clientDeviceIp = deviceInfo['clientDeviceIp'] ?? '';
    final String clientDeviceId = deviceInfo['clientDeviceId'] ?? '';

    /// Do Key Exchange from backend
    final response = await InternalOTPApi.keyExchange(
      appCheckToken: appCheckToken,
      publicKey: publicKeyEncode,
      phoneNumber: phoneNumber,
      clientDeviceIp: clientDeviceIp,
      clientDeviceId: clientDeviceId,
      clientZone: clientZone,
    );
    try {
      if (BaseApi.isSuccessStatusCode(response.statusCode)) {
        final dynamic responseData = jsonDecode(response.body);

        /// Decrypt data
        final String id = decryptRsaPCKS1P(responseData['e_id']);
        final String iv = decryptRsaPCKS1P(responseData['e_iv']);
        final String randomKey = decryptRsaPCKS1P(responseData['e_random_key']);

        return SendOTPRequestDto(
            isSuccess: true,
            appCheckToken: appCheckToken,
            phoneNumber: phoneNumber,
            actionRef: actionRef,
            clientDeviceIp: clientDeviceIp,
            clientDeviceId: clientDeviceId,
            clientZone: clientZone,
            keyExchangeDto:
                KeyExchangeDto(id: id, iv: iv, randomKey: randomKey));
      }
    } catch (e) {
      debugPrint("Error to do key exchange: $e");
    }

    /// Return default
    return SendOTPRequestDto(
        isSuccess: false,
        phoneNumber: '',
        clientZone: '',
        clientDeviceId: '',
        clientDeviceIp: '',
        appCheckToken: '',
        actionRef: '');
  }

  /// Future<SendOTPResponseDto> sendOTPRequest(SendOTPRequestDto sendOTPRequestDto)
  Future<SendOTPResponseDto> sendOTPRequest(
      SendOTPRequestDto sendOTPRequestDto) async {
    /// Clear Generated RSA Key Pair and Remove from Memory
    _clearRSAKeyPairMemory();

    /// Defined ase key
    final String rawKey = sendOTPRequestDto.keyExchangeDto!.randomKey;
    final String rawIv = sendOTPRequestDto.keyExchangeDto!.iv;

    /// Encrypt data body
    final Map<String, dynamic> sendOTPRequestJson = {
      "captcha_answer": _defaultCaptchaAnswer,
      "action_ref": sendOTPRequestDto.actionRef,
      "phone_number": sendOTPRequestDto.phoneNumber,
      "client_device_ip": sendOTPRequestDto.clientDeviceIp,
      "client_device_id": sendOTPRequestDto.clientDeviceId,
      "client_zone": sendOTPRequestDto.clientZone
    };

    try {
      final String encryptedData =
          aesEncryptEncode(jsonEncode(sendOTPRequestJson), rawKey, rawIv);

      /// Do Send OTP Request
      final response = await InternalOTPApi.sendOTPRequest(
          appCheckToken: sendOTPRequestDto.appCheckToken,
          keyExchangeId: sendOTPRequestDto.keyExchangeDto!.id,
          encryptedData: encryptedData);

      final dynamic responseData = jsonDecode(response.body);

      /// If request otp success
      if (BaseApi.isSuccessStatusCode(response.statusCode)) {
        try {
          /// Decrypt data and extract json data
          final String jsonStringData =
              aesDecryptEncode(responseData['e_data'], rawKey, rawIv);

          final Map<String, dynamic> jsonData = jsonDecode(jsonStringData);

          return SendOTPResponseDto(
              isSuccess: true,
              isError: false,
              appCheckToken: sendOTPRequestDto.appCheckToken,
              phoneNumber: sendOTPRequestDto.phoneNumber,
              verificationId:
                  TypeCast.toSafeString(jsonData['verification_id']),
              keyChallenge: TypeCast.toSafeString(jsonData['key_challenge']),
              clientDeviceIp: sendOTPRequestDto.clientDeviceIp,
              clientDeviceId: sendOTPRequestDto.clientDeviceId,
              clientZone: sendOTPRequestDto.clientZone,
              keyExchangeDto: sendOTPRequestDto.keyExchangeDto);
        } catch (e) {
          debugPrint("Failed to extract send otp response: $e");
          return SendOTPResponseDto(
            isSuccess: false,
            isError: true,
            errorKey: 'failed-to-extract',
            phoneNumber: '',
            clientZone: '',
            clientDeviceId: '',
            clientDeviceIp: '',
            appCheckToken: '',
            verificationId: '',
            keyChallenge: '',
          );
        }
      } else {
        final Map<String, dynamic> errors = responseData['errors'];
        final Map<String, String> errorKeyMessage =
            _getSendOTPRequestErrorKeyMessage(errors);
        return SendOTPResponseDto(
            isSuccess: false,
            isError: true,
            phoneNumber: '',
            clientZone: '',
            clientDeviceId: '',
            clientDeviceIp: '',
            appCheckToken: '',
            verificationId: '',
            keyChallenge: '',
            errorKey: errorKeyMessage['key'] ?? '',
            errorMessage: errorKeyMessage['message'] ?? '');
      }
    } catch (e) {
      debugPrint("Failed to create send otp request: $e");
      return SendOTPResponseDto(
          keyChallenge: '',
          phoneNumber: '',
          clientZone: '',
          clientDeviceId: '',
          clientDeviceIp: '',
          appCheckToken: '',
          verificationId: '',
          isSuccess: false,
          isError: true,
          errorKey: 'failed-to-send');
    }
  }

  /// Future<VerifyOTPCodeResponseDto> verifyOTPCodeRequest(String verifyOtpCode, SendOTPResponseDto sendOTPResponseDto)
  Future<VerifyOTPCodeResponseDto> verifyOTPCodeRequest(
      String verifyOtpCode, SendOTPResponseDto sendOTPResponseDto) async {
    /// Defined ase key
    final String rawKey = sendOTPResponseDto.keyExchangeDto!.randomKey;
    final String rawIv = sendOTPResponseDto.keyExchangeDto!.iv;

    /// Get user supplied
    final deviceInfo = await getClientDeviceInfo();
    final String clientDeviceIp = deviceInfo['clientDeviceIp'] ?? '';
    final String clientDeviceId = deviceInfo['clientDeviceId'] ?? '';

    /// Encrypt data body
    final Map<String, dynamic> verifyOTPCodeRequestJson = {
      "captcha_answer": _defaultCaptchaAnswer,
      "otp_code": verifyOtpCode,
      "phone_number": sendOTPResponseDto.phoneNumber,
      "verification_id": sendOTPResponseDto.verificationId,
      "key_challenge": sendOTPResponseDto.keyChallenge,
      "client_device_ip": clientDeviceIp,
      "client_device_id": clientDeviceId,
      "client_zone": sendOTPResponseDto.clientZone
    };

    try {
      final String encryptedData =
          aesEncryptEncode(jsonEncode(verifyOTPCodeRequestJson), rawKey, rawIv);

      /// Do Verify OTP Code Request
      final response = await InternalOTPApi.verifyOTPCodeRequest(
          appCheckToken: sendOTPResponseDto.appCheckToken,
          keyExchangeId: sendOTPResponseDto.keyExchangeDto!.id,
          encryptedData: encryptedData);

      final dynamic responseData = jsonDecode(response.body);

      /// If request otp success
      if (BaseApi.isSuccessStatusCode(response.statusCode)) {
        try {
          /// Decrypt data and extract json data
          final String jsonStringData =
              aesDecryptEncode(responseData['e_data'], rawKey, rawIv);

          final Map<String, dynamic> jsonData = jsonDecode(jsonStringData);

          return VerifyOTPCodeResponseDto(
              isSuccess: true,
              isError: false,
              appCheckToken: sendOTPResponseDto.appCheckToken,
              phoneNumber: sendOTPResponseDto.phoneNumber,
              verificationId:
                  TypeCast.toSafeString(jsonData['verification_id']),
              idToken: TypeCast.toSafeString(jsonData['id_token']),
              clientDeviceIp: sendOTPResponseDto.clientDeviceIp,
              clientDeviceId: sendOTPResponseDto.clientDeviceId,
              clientZone: sendOTPResponseDto.clientZone,
              keyExchangeDto: sendOTPResponseDto.keyExchangeDto);
        } catch (e) {
          debugPrint("Failed to extract verify otp code response: $e");
          return VerifyOTPCodeResponseDto(
              idToken: '',
              verificationId: '',
              phoneNumber: '',
              clientZone: '',
              clientDeviceId: '',
              clientDeviceIp: '',
              isSuccess: false,
              isError: true,
              errorKey: 'failed-to-extract');
        }
      } else {
        final Map<String, dynamic> errors = responseData['errors'];
        final Map<String, String> errorKeyMessage =
            _getVerifyOTPCodeRequestErrorKeyMessage(errors);
        return VerifyOTPCodeResponseDto(
            idToken: '',
            verificationId: '',
            phoneNumber: '',
            clientZone: '',
            clientDeviceId: '',
            clientDeviceIp: '',
            isSuccess: false,
            isError: true,
            errorKey: errorKeyMessage['key'] ?? '',
            errorMessage: errorKeyMessage['message'] ?? '');
      }
    } catch (e) {
      debugPrint("Failed to create verify otp code request: $e");
      return VerifyOTPCodeResponseDto(
          idToken: '',
          verificationId: '',
          phoneNumber: '',
          clientZone: '',
          clientDeviceId: '',
          clientDeviceIp: '',
          isSuccess: false,
          isError: true,
          errorKey: 'failed-to-send');
    }
  }

  /// Get send otp request response error key and message
  Map<String, String> _getSendOTPRequestErrorKeyMessage(
      Map<String, dynamic> errors) {
    var firstError = _getResponseFirstErrorMessage(errors);
    if ([
      InternalOtpErrorKeys.deviceAttemptsOTPReachMaxRetry,
      InternalOtpErrorKeys.devicePhoneNumberReachMaxDailyRetry,
      InternalOtpErrorKeys.devicePhoneNumberReachVerifiedOTPMaxRetry,
    ].any(errors.containsKey)) {
      return {'key': 'too-many-requests', 'message': firstError};
    }
    return {'key': 'failed', 'message': firstError};
  }

  /// Get verify otp code request response error key and message
  Map<String, String> _getVerifyOTPCodeRequestErrorKeyMessage(
      Map<String, dynamic> errors) {
    var firstError = _getResponseFirstErrorMessage(errors);
    if ([
      InternalOtpErrorKeys.deviceAttemptsOTPReachMaxRetry,
      InternalOtpErrorKeys.devicePhoneNumberReachMaxDailyRetry,
      InternalOtpErrorKeys.devicePhoneNumberReachVerifiedOTPMaxRetry,
    ].any(errors.containsKey)) {
      return {'key': 'too-many-requests', 'message': firstError};
    }

    if ([
      InternalOtpErrorKeys.verificationCodeIsNotFound,
      InternalOtpErrorKeys.verificationCodeIsInCorrect,
    ].any(errors.containsKey)) {
      return {'key': 'ERROR_INVALID_VERIFICATION_CODE', 'message': firstError};
    }

    if (errors.containsKey(InternalOtpErrorKeys.verificationCodeIsExpired)) {
      return {'key': 'ERROR_SESSION_EXPIRED', 'message': firstError};
    }

    if (errors.containsKey(InternalOtpErrorKeys.cannotCreateUserToken)) {
      return {'key': 'ERROR_FETCH_IDTOKEN', 'message': firstError};
    }

    return {'key': 'failed', 'message': firstError};
  }

  String _getResponseFirstErrorMessage(Map<String, dynamic> errors) {
    final firstErrorKey = errors.keys.first;
    final firstError = errors[firstErrorKey]['message'] ?? 'Failed';
    return firstError;
  }
}
