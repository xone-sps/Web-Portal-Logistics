import { ref, readonly } from 'vue';
import { InternalAuthOTPService } from '../services/internalAuthOTPService.js';
import type { 
  SendOTPRequestDto, 
  SendOTPResponseDto, 
  VerifyOTPCodeResponseDto 
} from '../types/OTPTypes.js';

/**
 * Composable for OTP functionality
 * Provides reactive state and methods for OTP flow
 */
export function useOTP() {
  // Reactive state
  const isLoading = ref(false);
  const currentStep = ref<'phone' | 'otp' | 'complete'>('phone');
  const otpRequestData = ref<SendOTPRequestDto | null>(null);
  const otpResponseData = ref<SendOTPResponseDto | null>(null);
  const error = ref<string>('');

  // Service instance
  const otpService = new InternalAuthOTPService();

  /**
   * Send OTP to phone number
   * @param phoneNumber - User's phone number
   * @param clientZone - Client zone (default: 'LA')
   * @param actionRef - Action reference (default: 'register')
   */
  const sendOTP = async (
    phoneNumber: string, 
    clientZone: string = 'LA', 
    actionRef: string = 'register'
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      isLoading.value = true;
      error.value = '';

      // Step 1: Key exchange and prepare request
      const requestDto = await otpService.authKeyExchangeWithSendOTPRequest(
        phoneNumber, 
        clientZone, 
        actionRef
      );

      if (!requestDto.isSuccess) {
        throw new Error('Failed to prepare OTP request');
      }

      otpRequestData.value = requestDto;

      // Step 2: Send OTP
      const responseDto = await otpService.sendOTPRequest(requestDto);

      if (!responseDto.isSuccess) {
        throw new Error(responseDto.errorMessage || 'Failed to send OTP');
      }

      otpResponseData.value = responseDto;
      currentStep.value = 'otp';

      return { success: true };
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send OTP';
      error.value = errorMessage;
      return { success: false, error: errorMessage };
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Verify OTP code
   * @param otpCode - 6-digit OTP code
   */
  const verifyOTP = async (
    otpCode: string
  ): Promise<{ success: boolean; idToken?: string; error?: string }> => {
    try {
      if (!otpResponseData.value) {
        throw new Error('No OTP response data available');
      }

      isLoading.value = true;
      error.value = '';

      const verifyResponse = await otpService.verifyOTPCodeRequest(
        otpCode, 
        otpResponseData.value
      );

      if (!verifyResponse.isSuccess) {
        throw new Error(verifyResponse.errorMessage || 'Invalid OTP code');
      }

      currentStep.value = 'complete';

      return { 
        success: true, 
        idToken: verifyResponse.idToken 
      };
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to verify OTP';
      error.value = errorMessage;
      return { success: false, error: errorMessage };
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Reset OTP flow
   */
  const resetOTP = () => {
    isLoading.value = false;
    currentStep.value = 'phone';
    otpRequestData.value = null;
    otpResponseData.value = null;
    error.value = '';
  };

  /**
   * Go back to phone input step
   */
  const goBackToPhone = () => {
    currentStep.value = 'phone';
    error.value = '';
  };

  return {
    // State
    isLoading: readonly(isLoading),
    currentStep: readonly(currentStep),
    error: readonly(error),
    
    // Methods
    sendOTP,
    verifyOTP,
    resetOTP,
    goBackToPhone
  };
}
