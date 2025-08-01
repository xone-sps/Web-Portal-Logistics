/**
 * Composable for OTP functionality
 * Provides reactive state and methods for OTP flow
 */
export declare function useOTP(): {
    isLoading: Readonly<import("vue").Ref<boolean, boolean>>;
    currentStep: Readonly<import("vue").Ref<"phone" | "otp" | "complete", "phone" | "otp" | "complete">>;
    error: Readonly<import("vue").Ref<string, string>>;
    sendOTP: (phoneNumber: string, clientZone?: string, actionRef?: string) => Promise<{
        success: boolean;
        error?: string;
    }>;
    verifyOTP: (otpCode: string) => Promise<{
        success: boolean;
        idToken?: string;
        error?: string;
    }>;
    resetOTP: () => void;
    goBackToPhone: () => void;
};
