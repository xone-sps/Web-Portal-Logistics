import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:hal_logistics/apis/base_api.dart';
import 'package:hal_logistics/sharedPreferences/shared_preference.dart';
import 'package:http/http.dart' as http;

import 'help_api.dart';

class InternalOTPApi {
  static Future<http.Response> keyExchange({
    required String appCheckToken,
    required String publicKey,
    required String phoneNumber,
    required String clientDeviceIp,
    required String clientDeviceId,
    required String clientZone,
  }) async {
    /// Variable Defined
    String url = "$endPoint/v1/client/auth/key-exchange";
    String locale = await getLangCode();
    http.Response response;

    final headers = {
      HttpHeaders.authorizationHeader: "Bearer $appCheckToken",
      HttpHeaders.acceptHeader: "application/json",
      "Locale": locale,
    };

    final body = {
      "public_key": publicKey,
      "phone_number": phoneNumber,
      "client_device_ip": clientDeviceIp,
      "client_device_id": clientDeviceId,
      "client_zone": clientZone
    };

    try {
      return await http
          .post(Uri.parse(url), body: body, headers: headers)
          .timeout(const Duration(seconds: 120));
    } catch (e) {
      debugPrint("Key Exchange Error: $e", wrapWidth: 1024);
      response = response = BaseApi.noResponse();
    }
    return response;
  }

  static Future<http.Response> sendOTPRequest({
    required String appCheckToken,
    required String keyExchangeId,
    required String encryptedData,
  }) async {
    /// Variable Defined
    String url = "$endPoint/v1/client/auth/send-otp-code";
    String locale = await getLangCode();
    http.Response response;

    final headers = {
      HttpHeaders.authorizationHeader: "Bearer $appCheckToken",
      HttpHeaders.acceptHeader: "application/json",
      "Locale": locale,
    };

    final body = {
      "key_exchange_id": keyExchangeId,
      "encrypted_data": encryptedData,
    };

    try {
      return await http
          .post(Uri.parse(url), body: body, headers: headers)
          .timeout(const Duration(seconds: 120));
    } catch (e) {
      debugPrint("Send OTP Request Error: $e", wrapWidth: 1024);
      response = response = BaseApi.noResponse();
    }
    return response;
  }

  static Future<http.Response> verifyOTPCodeRequest({
    required String appCheckToken,
    required String keyExchangeId,
    required String encryptedData,
  }) async {
    /// Variable Defined
    String url = "$endPoint/v1/client/auth/verify-otp-code";
    String locale = await getLangCode();
    http.Response response;

    final headers = {
      HttpHeaders.authorizationHeader: "Bearer $appCheckToken",
      HttpHeaders.acceptHeader: "application/json",
      "Locale": locale,
    };

    final body = {
      "key_exchange_id": keyExchangeId,
      "encrypted_data": encryptedData,
    };

    try {
      return await http
          .post(Uri.parse(url), body: body, headers: headers)
          .timeout(const Duration(seconds: 120));
    } catch (e) {
      debugPrint("Verify OTP Code Request Error: $e", wrapWidth: 1024);
      response = response = BaseApi.noResponse();
    }
    return response;
  }

  static Future<String> getLangCode() async {
    final String locale = await SharedPreference.getLangCode() ?? 'la';
    return locale;
  }
}
