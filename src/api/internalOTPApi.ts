import { api } from '../plugins/axios.js';
import type { 
  SendOTPRequestDto, 
  SendOTPResponseDto, 
  VerifyOTPCodeResponseDto,
  KeyExchangeDto,
  ClientDeviceInfo
} from '../types/OTPTypes.js';

/**
 * Internal OTP API service
 * Exact adaptation from Dart InternalOTPApi
 */
export class InternalOTPApi {
  
  /**
   * Get language code (defaulting to 'la' for Lao)
   */
  private static async getLangCode(): Promise<string> {
    // You can implement language detection here
    // For now, default to Lao
    return localStorage.getItem('lang_code') || 'la';
  }

  /**
   * Perform key exchange with the server
   * Matches: $endPoint/v1/client/auth/key-exchange
   */
  static async keyExchange(params: {
    appCheckToken: string;
    publicKey: string;
    phoneNumber: string;
    clientDeviceIp: string;
    clientDeviceId: string;
    clientZone: "LA";
  }): Promise<any> {
    try {
      const locale = await this.getLangCode();
      
      const response = await api.post('/v1/client/auth/key-exchange', {
        public_key: params.publicKey,
        phone_number: params.phoneNumber,
        client_device_ip: params.clientDeviceIp,
        client_device_id: params.clientDeviceId,
        client_zone: params.clientZone
      }, {
        headers: {
          'Authorization': `Bearer ${params.appCheckToken}`,
          'Accept': 'application/json',
          'Locale': locale,
          'Content-Type': 'application/json'
        },
        timeout: 120000 // 120 seconds like Dart
      });

      return response;
    } catch (error) {
      console.error('Key Exchange Error:', error);
      throw error;
    }
  }

  /**
   * Send OTP request to server
   * Matches: $endPoint/v1/client/auth/send-otp-code
   */
  static async sendOTPRequest(params: {
    appCheckToken: string;
    keyExchangeId: string;
    encryptedData: string;
  }): Promise<any> {
    try {
      const locale = await this.getLangCode();
      
      const response = await api.post('/v1/client/auth/send-otp-code', {
        key_exchange_id: params.keyExchangeId,
        encrypted_data: params.encryptedData
      }, {
        headers: {
          'Authorization': `Bearer ${params.appCheckToken}`,
          'Accept': 'application/json',
          'Locale': locale,
          'Content-Type': 'application/json'
        },
        timeout: 120000 // 120 seconds like Dart
      });

      return response;
    } catch (error) {
      console.error('Send OTP Request Error:', error);
      throw error;
    }
  }

  /**
   * Verify OTP code with server
   * Matches: $endPoint/v1/client/auth/verify-otp-code
   */
  static async verifyOTPCodeRequest(params: {
    appCheckToken: string;
    keyExchangeId: string;
    encryptedData: string;
  }): Promise<any> {
    try {
      const locale = await this.getLangCode();
      
      const response = await api.post('/v1/client/auth/verify-otp-code', {
        key_exchange_id: params.keyExchangeId,
        encrypted_data: params.encryptedData
      }, {
        headers: {
          'Authorization': `Bearer ${params.appCheckToken}`,
          'Accept': 'application/json',
          'Locale': locale,
          'Content-Type': 'application/json'
        },
        timeout: 120000 // 120 seconds like Dart
      });

      return response;
    } catch (error) {
      console.error('Verify OTP Code Request Error:', error);
      throw error;
    }
  }

  /**
   * Check if status code indicates success
   * @param statusCode - HTTP status code
   * @returns true if success status code
   */
  static isSuccessStatusCode(statusCode: number): boolean {
    return statusCode >= 200 && statusCode < 300;
  }
}
