import 'dart:async';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:hal_logistics/apis/auth_api.dart';
import 'package:hal_logistics/register/locator.dart';
import 'package:hal_logistics/services/internal_auth_opt_service.dart';
import 'package:hal_logistics/models/internalOTP/send_otp_request_dto.dart';
import 'package:hal_logistics/models/internalOTP/send_otp_response_dto.dart';
import 'package:hal_logistics/services/utilities/app_logger.dart';
import 'package:hal_logistics/sharedPreferences/shared_preference.dart';

const String LA_PREFIX = "+85620";
const String TH_PREFIX = "+66";
const String ZH_PREFIX = "+86";

enum PhoneVerifyState {
  Initial, // first state
  CodeSent, // send code success
  Verifying, // checking otp
  Signing, // signing in / signing up
  Verified, // success login or register
  Exceeded, // over time submit request from firebase
  Failed, // unknown error
  VerifyByCode, // verify by code error
  AutoRetrievalTimeOut, // time out
  IdExists, // tel already exists
  IdNotExists, // user
  InvalidToken,
}

class FirebaseAuthService {
  // Start [Services]
  final InternalAuthOTPService internalAuthOTPService =
      locator<InternalAuthOTPService>();

  // End [Services]

  /// List country code
  final Map<String, String> _countryCodePhonePrefix = {
    "la": LA_PREFIX,
    "th": TH_PREFIX,
    "zh": ZH_PREFIX,
  };

  /// Internal [Auth OTP data]
  SendOTPResponseDto? _sendOTPResponseDto;

  /// Start [Auth data]
  // Verify data
  String _verificationId = '';
  int _resendToken = -1;
  PhoneVerifyState _phoneVerifyState = PhoneVerifyState.Initial;

  // [Throttle attempt data]
  final int _maxAttempts = 5;
  final int throttleHours = 4;
  int _currentAttempt = 0;

  bool get isThrottled => _currentAttempt == _maxAttempts;
  bool _isSignUp = true;

  // [Maintain state]
  // [User Name]
  late String authName;

  // Sign Up form info
  late String name;
  late String surName;
  late String password;
  late String refId;
  late String dateOfBirth;
  late String gender;
  late String referralCode;
  late String zone;
  late String countryCode;

  // [Phone number]
  String authPhoneNumber = '';
  String _currentAuthPhoneNumber = '';

  // [User Credential]
  late String _authIdToken;

  String get authIdToken => _authIdToken;

  /// End [Auth data]

  // Start [Verify events]
  Function(PhoneVerifyState state) _onVerifyEvent = (PhoneVerifyState state) {
    debugPrint('VerifyEvent: Unimplemented');
  };
  Function(String state) _onVerifyCodeEventSuccess = (String state) {
    debugPrint('VerifyCodeEventSuccess: Unimplemented');
  };
  Function(String code, String message) _onVerifyCodeEventError =
      (String code, String message) {
    debugPrint('VerifyCodeEventError: Unimplemented');
  };

  // End [Verify event]

  // Start [Auth instance]
  final FirebaseAuth _auth = FirebaseAuth.instance;

  // End [Auth instance]
  /// Method to throttle user attempts
  bool _isThrottledUserAttempts(bool isResend) {
    /// "We have blocked all requests from this device due to unusual activity. Try again later."
    if (isResend) {
      if (_currentAttempt == _maxAttempts) return true;
      _currentAttempt = _currentAttempt + 1;
    } else if (_currentAuthPhoneNumber != authPhoneNumber) {
      _currentAttempt = 0;
      _currentAuthPhoneNumber = authPhoneNumber;
    }
    return false;
  }

  /// Method to throttle user attempts
  void _setVerifyState(PhoneVerifyState state) {
    /// [Set verify state]
    _phoneVerifyState = state;

    /// Start [Set state user when verify user will be home view]
    _onVerifyEvent(state);
  }

  /// Method to throttle user attempts

  /// Set auth id token
  void _setAuthIdToken(String idToken) {
    _authIdToken = idToken;
  }

  /// Getter for current user actions
  bool get _isSignUpAction => _isSignUp;

  bool get _isSignInAction => !_isSignUp;

  /// Method to authenticate user to our system
  Future<void> _authenticateUser(AuthCredential authCredential) async {
    try {
      UserCredential authResult =
          await _auth.signInWithCredential(authCredential);
      // Start [Get user idToken]
      authResult.user!.getIdToken().then((idToken) async {
        /// Set auth id token
        _setAuthIdToken(idToken!);

        /// Check [If user is no need to sign up]
        if (_isSignInAction) {
          /// [Set success verify state]
          _setVerifyState(PhoneVerifyState.Verified);
          _onVerifyCodeEventSuccess("${PhoneVerifyState.Verified}");
          return;
        }

        /// Start [Set verify state Signing]
        _setVerifyState(PhoneVerifyState.Signing);

        /// End [verify state Signing]

        /// Start [Login Or Register User, Save Credential and Commit Verification Events]
        await _internalCustomerSignUpAndCommitVerificationEvents();

        /// End [Login Or Register User, Save Credential and Commit Verification Events]
      }).catchError((error) {
        debugPrint("AuthFirebaseCredential: $error");

        /// [Set verify state]
        _setVerifyState(PhoneVerifyState.Failed);
        _onVerifyCodeEventError(
            'ERROR_FETCH_IDTOKEN', 'Failed to get user idToken.');
      });
      // End [Get user idToken]
    } catch (e) {
      debugPrint("AuthFirebaseCredential: $e");

      // throw PlatformException(code: e.code, message: e.message);
    }
    return Future.value(null);
  }

  /// method to verify phone number and handle phone auth
  Future<void> verifyPhoneNumber(
      {bool isResend = false,
      bool signUp = true,
      required Function(PhoneVerifyState state) onVerifySuccess}) async {
    /// Check countryCode
    String telPrefix = _getCountryCodePhonePrefix();

    /// Set state sign up
    _isSignUp = signUp;

    /// Define action ref
    final String actionRef = _getAuthOTPActionRef();

    /// Start [Set event listener when user verify phone number or verify phone by code]
    _onVerifyEvent = onVerifySuccess;

    /// End [Set event listener when user verify phone number or verify phone by code]

    /// Start [Check if verifying]
    if (_phoneVerifyState == PhoneVerifyState.Verifying) {
      return Future.value(null);
    }

    /// End [Check if verifying]

    /// Start [Checking attempts resend code]
    if (_isThrottledUserAttempts(isResend)) return Future.value(null);

    /// End [Checking attempts resend code]

    /// Check If it is needs to using InternalOTP Verification from the Phone Number
    if (_isUsingInternalOTPVerificationFlow(telPrefix)) {
      /// Exchange key and send otp request
      final SendOTPRequestDto sendOTPRequestDto = await internalAuthOTPService
          .authKeyExchangeWithSendOTPRequest(authPhoneNumber, zone, actionRef);
      if (!sendOTPRequestDto.isSuccess) {
        /// [Set verify state]
        _setVerifyState(PhoneVerifyState.Failed);
        return;
      }

      /// Send OTP Request
      final sendOTPResponseDto =
          await internalAuthOTPService.sendOTPRequest(sendOTPRequestDto);
      if (sendOTPResponseDto.isError) {
        /// [Set verify failed state]
        _verificationFailed(FirebaseAuthException(
            code: sendOTPResponseDto.errorKey,
            message: sendOTPResponseDto.errorMessage));
      } else {
        /// [Set verify sms sent state ]
        _internalOTPSmsCodeSent(sendOTPResponseDto);
      }
    } else {
      /// Start [Verify phone number]
      await _auth
          .verifyPhoneNumber(
              phoneNumber: '$telPrefix$authPhoneNumber',
              timeout: Duration(seconds: 100),
              forceResendingToken: (isResend ? _resendToken : null),
              // called when auto retrieve SMS code is success
              verificationCompleted: _verificationComplete,
              // called when failed for any reason e.g. many requests reach limits, wrong phone format, etc.
              verificationFailed: _verificationFailed,
              // called when reach specific time out
              codeAutoRetrievalTimeout: _codeAutoRetrievalTimeout,
              // called when the SMS code is sent
              codeSent: _smsCodeSent)
          .then((ignored) {})
          .catchError((ignored) {});
    }

    /// End [Verify phone number]
    return Future.value(null);
  }

  /// @StartInternalOTP
  // Get country code phone prefix
  String _getCountryCodePhonePrefix() =>
      _countryCodePhonePrefix[countryCode] ?? LA_PREFIX;

  // Get auth otp action ref
  String _getAuthOTPActionRef() {
    return _isSignUpAction ? "register" : "forgot-password";
  }

  // check if using internal otp verification flow
  bool _isUsingInternalOTPVerificationFlow(String telPrefix) =>
      telPrefix == LA_PREFIX;

  // method to set resend token and verification id, key exchange id and key challenge
  void _internalOTPSmsCodeSent(SendOTPResponseDto sendOTPResponseDto) {
    // set the verification code so that we can use it to log the user in
    _sendOTPResponseDto = sendOTPResponseDto;
    _verificationId = sendOTPResponseDto.verificationId;
    _resendToken = -1;

    // [Set verify state]
    _setVerifyState(PhoneVerifyState.CodeSent);
  }

  /// @EndInternalOTP

  /// @FirebaseOTP
  /// This will get an AuthCredential object that will help with logging into Firebase.
  void _verificationComplete(AuthCredential authCredential) async {
    try {
      /// [Set verify state Verifying]
      _setVerifyState(PhoneVerifyState.Verifying);

      /// [Start verify user]
      await _authenticateUser(authCredential);
    } on PlatformException catch (e) {
      /// [Set verify state]
      _setVerifyState(PhoneVerifyState.Failed);

      /// Start [Debug Login User Auth Error]
      AppLogger.printLongText("Verify Phone Error Code: ${e.code}"
          "\nVerify Phone Message: ${e.message}");

      /// End [Debug Login User Auth Error]
    }
  }

  /// method to set resend token and verification id
  void _smsCodeSent(String? verificationId, [int? forceResendingToken]) {
    // set the verification code so that we can use it to log the user in
    _verificationId = verificationId!;
    _resendToken = forceResendingToken!;

    /// [Set verify state]
    _setVerifyState(PhoneVerifyState.CodeSent);
  }

  /// method to show notification when failed
  void _verificationFailed(FirebaseAuthException ex) {
    /// Start [Handle Auth Exception]
    switch (ex.code) {
      case 'too-many-requests':
      case 'quotaExceeded':
        _setVerifyState(PhoneVerifyState.Exceeded);
        break;
      default:
        _setVerifyState(PhoneVerifyState.Failed);
        break;
    }

    /// End [Handle Auth Exception]
    /// [Set verify state]
    debugPrint(
        "Phone Verification Failed: Code: ${ex.code}\nMessage: ${ex.message}");
  }

  /// method to set verification id
  void _codeAutoRetrievalTimeout(String verificationId) {
    // set the verification code so that we can use it to log the user in
    _verificationId = verificationId;

    /// [Set verify state]
    _setVerifyState(PhoneVerifyState.AutoRetrievalTimeOut);
  }

  /// method to verify code
  void verifyUserByCode(String verifyCode,
      {required Function(String state) onSuccess,
      required Function(String code, String message) onError}) async {
    /// Start [Register events]
    _onVerifyCodeEventSuccess = onSuccess;
    _onVerifyCodeEventError = onError;

    /// End [Register events]

    /// Start [Check if verifying]
    if (_phoneVerifyState == PhoneVerifyState.Verifying) {
      return;
    }

    /// End [Check if verifying]

    /// Start [Check if it needs to use @Internal otp flow]
    if (_isUsingInternalOTPVerificationFlow(_getCountryCodePhonePrefix())) {
      /// Internal OTP Verification Flow
      /// [Start check send otp response from the user]
      if (_sendOTPResponseDto == null) {
        /// [Set verify failed state]
        _setVerifyState(PhoneVerifyState.Failed);

        /// Start [Verify failed code]
        _onVerifyCodeEventError(
            'failed', 'Failed to fetch verification dto data.');
        return;
      }

      /// [Start verify user by internal otp verification]
      final verifyOTPCodeResponse = await internalAuthOTPService
          .verifyOTPCodeRequest(verifyCode, _sendOTPResponseDto!);

      if (verifyOTPCodeResponse.isError) {
        /// [Set verify state]
        _setVerifyState(PhoneVerifyState.VerifyByCode);
        _onVerifyCodeEventError(
            verifyOTPCodeResponse.errorKey, verifyOTPCodeResponse.errorMessage);
      } else {
        /// Start [Login User]

        /// Set auth id token
        _setAuthIdToken(verifyOTPCodeResponse.idToken);

        /// Check [If user is no need to sign up]
        if (_isSignInAction) {
          /// [Set success verify state]
          _setVerifyState(PhoneVerifyState.Verified);
          _onVerifyCodeEventSuccess("${PhoneVerifyState.Verified}");
          return;
        }

        /// Start [Set verify state Signing]
        _setVerifyState(PhoneVerifyState.Signing);

        /// End [verify state Signing]

        /// Start [Login Or Register User And Save Credential]

        await _internalCustomerSignUpAndCommitVerificationEvents();

        /// End [Login Or Register User And Save Credential]

        /// [Start verify user]
      }
    } else {
      /// Firebase OTP Phone Verification
      final AuthCredential authCredential = PhoneAuthProvider.credential(
          verificationId: _verificationId, smsCode: verifyCode);

      /// Start [Login User]

      try {
        /// [Start verify user]
        await _authenticateUser(authCredential);
      } on PlatformException catch (e) {
        /// [Set verify state]
        _setVerifyState(PhoneVerifyState.VerifyByCode);

        /// Start [Verify by code]
        _onVerifyCodeEventError(e.code, e.message ?? 'No message');

        /// End [Verify by code]

        /// Start [Debug Login User Auth Error]
        AppLogger.printLongText("Verify Code - Error Code: ${e.code}"
            "\nVerify Code - Error Message: ${e.message}");

        /// End [Debug Login User Auth Error]
      }
    }

    /// End [Login User]
  }

  /// Start [Register User, Save Credential and Commit Verification Events]
  Future<void> _internalCustomerSignUpAndCommitVerificationEvents() async {
    final statusCode = await AuthApi.signUp(
        _authIdToken,
        name,
        surName,
        authPhoneNumber,
        password,
        refId,
        dateOfBirth,
        gender,
        referralCode,
        zone);

    AppLogger.printLongText('Status code: $statusCode');

    if (statusCode == 200) {
      /// set first time of user
      await SharedPreference.setFirstTime("ok");

      /// [Set success verify state]
      _setVerifyState(PhoneVerifyState.Verified);
      _onVerifyCodeEventSuccess("${PhoneVerifyState.Verified}");
    } else if (statusCode == 422) {
      _setVerifyState(PhoneVerifyState.IdExists);
      _onVerifyCodeEventSuccess("${PhoneVerifyState.IdExists}");
    } else {
      _setVerifyState(PhoneVerifyState.Failed);
      _onVerifyCodeEventError('UNKNOWN_ERROR', 'Failed to authenticate user');
    }
  }

  /// Start [method to save user on server]

  /// Start [method to save user credential to local storage]

  /// End [method to save user credential to local storage]

  /// Start [method to handle error for login and register]
// void _handleIssuingToken(error) {
//   switch (error) {
//     case 'unauthorize':
//       _setVerifyState(PhoneVerifyState.InvalidToken);
//       break;
//     case 'phone_number_not_exists':
//       _setVerifyState(PhoneVerifyState.IdNotExists);
//       break;
//     default:
//       {
//         /// [Set Auto Verify Code Error Event When issue user token was failed]
//         _onVerifyCodeEventError(
//             'ERROR_FETCH_IDTOKEN', 'Failed to issue user token.');
//         _setVerifyState(PhoneVerifyState.Failed);
//       }
//       break;
//   }
// }

  /// End [method to handle error for login and register]

  /// End [method to save user on server]

  /// Start [method to login user on server]

  /// End [method to login user on server]

  /// [Renew idToken When its nearly an hours]
//Future<bool> renewIdToken() async {}
}
