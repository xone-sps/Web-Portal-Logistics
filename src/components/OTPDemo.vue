&lt;template&gt;
  &lt;div class="otp-demo max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg"&gt;
    &lt;h2 class="text-2xl font-bold mb-6 text-center"&gt;OTP Verification Demo&lt;/h2&gt;
    
    &lt;!-- Error Display --&gt;
    &lt;div v-if="error" class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded"&gt;
      {{ error }}
    &lt;/div&gt;

    &lt;!-- Step 1: Phone Number Input --&gt;
    &lt;div v-if="currentStep === 'phone'" class="space-y-4"&gt;
      &lt;div&gt;
        &lt;label class="block text-sm font-medium text-gray-700 mb-2"&gt;
          Phone Number
        &lt;/label&gt;
        &lt;div class="flex"&gt;
          &lt;span class="inline-flex items-center px-3 py-2 border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm rounded-l-md"&gt;
            +856 20
          &lt;/span&gt;
          &lt;input
            v-model="phoneNumber"
            type="tel"
            class="flex-1 min-w-0 block w-full px-3 py-2 border border-gray-300 rounded-r-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter phone number"
            :disabled="isLoading"
          /&gt;
        &lt;/div&gt;
      &lt;/div&gt;
      
      &lt;button
        @click="handleSendOTP"
        :disabled="isLoading || !phoneNumber"
        class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      &gt;
        &lt;span v-if="isLoading" class="mr-2"&gt;
          &lt;svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"&gt;
            &lt;circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"&gt;&lt;/circle&gt;
            &lt;path class="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"&gt;&lt;/path&gt;
          &lt;/svg&gt;
        &lt;/span&gt;
        {{ isLoading ? 'Sending...' : 'Send OTP' }}
      &lt;/button&gt;
    &lt;/div&gt;

    &lt;!-- Step 2: OTP Code Input --&gt;
    &lt;div v-if="currentStep === 'otp'" class="space-y-4"&gt;
      &lt;div&gt;
        &lt;label class="block text-sm font-medium text-gray-700 mb-2"&gt;
          Enter OTP Code
        &lt;/label&gt;
        &lt;p class="text-sm text-gray-600 mb-3"&gt;
          We sent a 6-digit code to +856 20{{ phoneNumber }}
        &lt;/p&gt;
        &lt;input
          v-model="otpCode"
          type="text"
          maxlength="6"
          class="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-center text-lg tracking-widest"
          placeholder="000000"
          :disabled="isLoading"
        /&gt;
      &lt;/div&gt;
      
      &lt;div class="flex space-x-3"&gt;
        &lt;button
          @click="goBackToPhone"
          :disabled="isLoading"
          class="flex-1 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        &gt;
          Back
        &lt;/button&gt;
        
        &lt;button
          @click="handleVerifyOTP"
          :disabled="isLoading || otpCode.length !== 6"
          class="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        &gt;
          &lt;span v-if="isLoading" class="mr-2"&gt;
            &lt;svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"&gt;
              &lt;circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"&gt;&lt;/circle&gt;
              &lt;path class="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"&gt;&lt;/path&gt;
            &lt;/svg&gt;
          &lt;/span&gt;
          {{ isLoading ? 'Verifying...' : 'Verify' }}
        &lt;/button&gt;
      &lt;/div&gt;
    &lt;/div&gt;

    &lt;!-- Step 3: Success --&gt;
    &lt;div v-if="currentStep === 'complete'" class="text-center space-y-4"&gt;
      &lt;div class="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center"&gt;
        &lt;svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"&gt;
          &lt;path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"&gt;&lt;/path&gt;
        &lt;/svg&gt;
      &lt;/div&gt;
      &lt;h3 class="text-lg font-medium text-gray-900"&gt;Verification Complete!&lt;/h3&gt;
      &lt;p class="text-sm text-gray-600"&gt;
        Your phone number has been verified successfully.
      &lt;/p&gt;
      &lt;div v-if="idToken" class="mt-4 p-3 bg-gray-100 rounded text-xs break-all"&gt;
        &lt;strong&gt;ID Token:&lt;/strong&gt; {{ idToken }}
      &lt;/div&gt;
      &lt;button
        @click="resetOTP"
        class="mt-4 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      &gt;
        Start Over
      &lt;/button&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/template&gt;

&lt;script setup lang="ts"&gt;
import { ref } from 'vue';
import { useOTP } from '../composables/useOTP';

// Use the OTP composable
const { 
  isLoading, 
  currentStep, 
  error, 
  sendOTP, 
  verifyOTP, 
  resetOTP, 
  goBackToPhone 
} = useOTP();

// Component state
const phoneNumber = ref('');
const otpCode = ref('');
const idToken = ref('');

// Handlers
const handleSendOTP = async () =&gt; {
  const result = await sendOTP(`20${phoneNumber.value}`, 'LA', 'register');
  if (!result.success) {
    console.error('Failed to send OTP:', result.error);
  }
};

const handleVerifyOTP = async () =&gt; {
  const result = await verifyOTP(otpCode.value);
  if (result.success) {
    idToken.value = result.idToken || '';
  } else {
    console.error('Failed to verify OTP:', result.error);
  }
};
&lt;/script&gt;

&lt;style scoped&gt;
.otp-demo {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

input[type="tel"], input[type="text"] {
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

input[type="tel"]:focus, input[type="text"]:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

button {
  transition: all 0.15s ease-in-out;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
&lt;/style&gt;
