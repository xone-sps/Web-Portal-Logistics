<template>
<section class="bg-gradient-to-b from-[#fff0f0] to-white px-8 sm:px-6 md:px-8 lg:px-8 py-2 sm:py-2 md:py-6 lg:py-4">
  <div class="flex h-screen">
    <!-- Left Section - Logo & Branding -->
    <div class="hidden lg:flex flex-col justify-center items-center w-1/2">
           <div class="flex justify-center mb-6">
          <img :src="logo" alt="Logo" class="w-32 h-32"/>
        </div>
        <h3 class="text-xl font-semibold text-red-600">ສ້າງບັນຊີ HAL Logistics</h3>
        <p class="text-gray-600 text-sm mt-2">ປ້ອນຂໍ້ມູນຂອງທ່ານເພື່ອສ້າງບັນຊີ</p>
        <p class="text-gray-600 text-sm mt-2">ສ່າຍດ່ວນ: 1419</p>
    </div>
    <!-- Right Section - Login Form -->
    <div class="flex flex-col justify-center items-center w-full lg:w-1/2 p-6">
      <div class="!w-full max-w-md ">
       <a-card class="bg-opacity-80 rounded-lg ">
         <a-form
            :model="form"
            layout="vertical"
            @finish="onSubmit"
            class="space-y-4"
            ref="formRef"
            :rules="rules"

        >
              <a-form-item label="ຊື່" name="name">
            <a-input
              placeholder="ຊື່"
              v-model:value="form.name"
            />
          </a-form-item>
                <a-form-item label="ນາມສະກຸນ" name="surname">
            <a-input
              placeholder="ນາມສະກຸນ"
              v-model:value="form.surname"
            />
          </a-form-item>
                       <a-form-item label="ວັນເດືອນປີເກີດ" name="dateOfBirth">
          <a-date-picker
            v-model:value="form.dateOfBirth"
            placeholder="ວັນເດືອນປີເກີດ"
            class="!mr-3"
            style="width: 100%"
            format="DD-MM-YYYY"
          />
             </a-form-item>


             <a-form-item label="ເພດ" name="gender">
                <a-radio-group
                  v-model:value="form.gender"
                  @change="genderChange"
                >
                  <a-radio value="male">ຊາຍ</a-radio>
                  <a-radio value="female">ຍິງ</a-radio>
                </a-radio-group>
              </a-form-item>

                    <a-form-item label="ເບີໂທ" name="phone">
            <!-- Phone input with prefix display (prefix is for UI only, not sent to backend) -->
            <a-input-group compact>
              <!-- Prefix Select (for display only) -->
              <a-form-item-rest>
                <a-select 
                  v-model:value="phonePrefix"
                  style="width: 20%"
                  disabled
                >
                  <a-select-option value="020">020</a-select-option>
                </a-select>
              </a-form-item-rest>

              <!-- Phone Number Input (only this value is sent to backend) -->
              <a-input
                v-model:value="form.phone"
                :maxlength="8"
                style="width:80%"
                placeholder="ເບີໂທ"
              />
            </a-input-group>
          </a-form-item>

          <a-form-item name="password" label="ລະຫັດຜ່ານ">
            <a-input-password
                v-model:value="form.password"
                placeholder="ປ້ອນລະຫັດ"
            >
              <template #prefix>
                <LockOutlined class="!mr-2"/>
              </template>
            </a-input-password>
          </a-form-item>

        <div class="!mt-6 flex justify-between items-center">
          <div>
            <a-checkbox v-model="agreeTerms" class="!text-gray-700">
              ຂ້ອຍຍອມຮັບ
            </a-checkbox>
            <a class="cursor-pointer text-red-400">ຂໍ້ກໍານົດ ແລະ ເງື່ອນໄຂ</a> 
          </div>
          <a class="!text-blue-800 cursor-pointer" href="/login">ເຂົ້າສູ່ລະບົບ</a>
        </div>

          <!-- Submit Button -->
           <div class="flex justify-between mt-6">
              <a-button
                type="primary"
                class="!bg-red-400 hover:bg-red-500 h-12 font-semibold text-left"
                @click="goBack"
            >
              ກັບຄືນ
            </a-button>
            <a-button
                type="primary"
                class="!bg-[#E60001] hover:!bg-red-700 h-12 font-semibold text-right"
                html-type="submit"
                :loading="loading || otpLoading"
            >
              ສ້າງບັນຊີ
            </a-button>
           </div>
           </a-form>

        <!-- OTP Verification Modal -->
        <a-modal
          v-model:open="showOTPModal"
          title="ການຢືນຢັນເບີໂທ"
          :footer="null"
          :closable="false"
          :mask-closable="false"
          class="otp-modal"
        >
          <div class="space-y-4">
            <!-- OTP Error Display -->
            <div v-if="otpError" class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {{ otpError }}
            </div>

            <!-- OTP Input -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                ປ້ອນລະຫັດ OTP
              </label>
              <p class="text-sm text-gray-600 mb-3">
                ພວກເຮົາໄດ້ສົ່ງລະຫັດ 6 ຫຼັກໄປຫາ {{ phonePrefix }}{{ form.phone }}
              </p>
              <a-input
                v-model:value="otpCode"
                placeholder="000000"
                maxlength="6"
                class="text-center text-lg tracking-widest"
                :disabled="otpLoading"
                @pressEnter="handleVerifyOTP"
              />
            </div>

            <!-- OTP Modal Buttons -->
            <div class="flex space-x-3 pt-4">
              <a-button
                @click="cancelOTP"
                :disabled="otpLoading"
                class="flex-1"
              >
                ຍົກເລີກ
              </a-button>
              
              <a-button
                type="primary"
                @click="handleVerifyOTP"
                :disabled="otpLoading || otpCode.length !== 6"
                :loading="otpLoading"
                class="flex-1 !bg-[#E60001] hover:!bg-red-700"
              >
                ຢືນຢັນ
              </a-button>
            </div>

            <!-- Resend OTP -->
            <div class="text-center pt-2">
              <a-button
                type="link"
                @click="handleResendOTP"
                :disabled="otpLoading"
                class="text-sm"
              >
                ສົ່ງລະຫັດອີກຄັ້ງ
              </a-button>
            </div>
          </div>
        </a-modal>

       </a-card>
      </div>
    </div>
  </div>
</section>
</template>

<script setup lang="ts">
import {ref, inject, onMounted} from "vue";
import {LockOutlined, PhoneOutlined} from "@ant-design/icons-vue";
import { useOTP } from '@/composables/useOTP';
import { useSeo, pageSeoConfig } from '@/composables/useSeo';
import brandImage from "@/assets/images/brandImage.jpg";
// import brandImage from "@/assets/images/banner.jpg";
import logo from "@/assets/images/logo.png";
import {validationRules} from "@/utils/validationRules";
import {useUserStore} from '@/stores/useUserStore';
import {useRouter, useRoute} from "vue-router";
import {Form} from 'ant-design-vue';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { api } from '@/plugins/axios';

// SEO Configuration for Register page
useSeo(pageSeoConfig.register);

const { sendOTP, verifyOTP, currentStep, isLoading: otpLoading, error: otpError } = useOTP();
const notification = inject('notification') as ReturnType<typeof useNotificationStore>;
const userStore = useUserStore();
const loading = ref(false);
const formRef = ref<InstanceType<typeof Form> | null>(null);

// Custom validation rules for registration
const rules = ref({
  name: [{ required: true, message: "ກະລຸນາປ້ອນຊື່", trigger: "blur" }],
  surname: [{ required: true, message: "ກະລຸນາປ້ອນນາມສະກຸນ", trigger: "blur" }],
  phone: [
    { required: true, message: "ກະລຸນາປ້ອນເບີໂທ", trigger: "blur" },
    {
      validator: (_rule: any, value: string) => {
        if (!value) {
          return Promise.reject(new Error("ກະລຸນາປ້ອນເບີໂທ"));
        }
        // Allow 6-8 digits for phone number (without prefix)
        const phoneRegex = /^[0-9]{6,8}$/;
        if (phoneRegex.test(value)) {
          return Promise.resolve();
        } else {
          return Promise.reject(new Error("ເບີໂທຕ້ອງມີ 6-8 ຕົວເລກ"));
        }
      },
      trigger: "blur",
    },
  ],
  password: [
    { required: true, message: "ກະລຸນາປ້ອນລະຫັດຜ່ານ", trigger: "blur" },
    { min: 6, message: "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ", trigger: "blur" }
  ],
  gender: [{ required: true, message: "ກະລຸນາເລືອກເພດ", trigger: "change" }],
  dateOfBirth: [{ required: true, message: "ກະລຸນາເລືອກວັນເດືອນປີເກີດ", trigger: "change" }],
});

const agreeTerms = ref(true);
const phonePrefix = ref('020'); // Default phone prefix
const otpCode = ref(''); // For OTP input
const verifiedToken = ref(''); // Store verified token
const showOTPModal = ref(false); // Control OTP modal visibility
const form = ref({
    firebaseId: "",
    name: "",
    surname: "",
    dateOfBirth: null as any, // Dayjs object for date picker
    gender: "",
    phone: "",
    password: ""
});
const router = useRouter();
const route = useRoute();

// Go back to previous page
const goBack = () => {
  router.go(-1); // Navigate back to previous page in history
};

// Handle gender change
const genderChange = (e: any) => {
  form.value.gender = e.target.value;
};

// Sign up function based on the Dart API
const signUp = async (userData: any) => {
  try {
    const response = await api.post('/sync-cod', {
      name: userData.name,
      surname: userData.surname,
      tel: userData.phone, // Phone number WITHOUT prefix
      password: userData.password,
      reference_id: userData.firebaseId || '',
      dob: userData.dateOfBirth || '',
      gender: userData.gender,
      referral_code: '',
      zone: 'LA' // Default zone for Laos
    }, {
      headers: {
        'idToken': userData.firebaseId || '', // Firebase token
        'Accept': 'application/json'
      }
    });

    if (response.status === 200) {
      // Store access token if provided
      if (response.data?.credentials?.access_token) {
        localStorage.setItem('access_token', response.data.credentials.access_token);
      }
      return { success: true, data: response.data };
    } else {
      return { success: false, error: 'Registration failed' };
    }
  } catch (error: any) {
    console.error('Error during sign up:', error);
    return { 
      success: false, 
      error: error.response?.data?.message || 'Registration failed' 
    };
  }
};

const onSubmit = async () => {
  try {
    // Validate form first
    await formRef.value?.validate();

    // Validate required fields
    if (!agreeTerms.value) {
      notification.error(
        "ຜິດພາດ!",
        "ກະລຸນາຍອມຮັບຂໍ້ກໍານົດ ແລະ ເງື່ອນໄຂ"
      );
      return;
    }

    loading.value = true;

    // Step 1: Send OTP for phone verification
    // Send phone number WITHOUT prefix to backend
    const phoneNumber = form.value.phone; // Just the number, no prefix
    console.log(`📞 Sending OTP to phone: ${phoneNumber} (displayed as: ${phonePrefix.value}${phoneNumber})`);
    
    const otpResult = await sendOTP(phoneNumber, 'LA', 'register');

    if (!otpResult.success) {
      notification.error(
        "ຜິດພາດ!",
        otpResult.error || "ບໍ່ສາມາດສົ່ງລະຫັດ OTP ໄດ້"
      );
      loading.value = false;
      return;
    }

    // Step 2: Show OTP modal
    showOTPModal.value = true;
    loading.value = false;

  } catch (error: any) {
    console.error('Form validation or OTP error:', error);
    
    // Handle validation errors
    if (error?.errorFields) {
      const firstError = error.errorFields[0]?.errors[0];
      notification.error(
        "ຜິດພາດ!",
        firstError || "ກະລຸນາກວດສອບຂໍ້ມູນໃໝ່"
      );
    } else {
      notification.error(
        "ຜິດພາດ!",
        "ເກີດຂໍ້ຜິດພາດໃນການສົ່ງລະຫັດ OTP"
      );
    }
    loading.value = false;
  }
};

// Handle OTP verification
const handleVerifyOTP = async () => {
  try {
    const verifyResult = await verifyOTP(otpCode.value);

    if (!verifyResult.success) {
      notification.error(
        "ຜິດພາດ!",
        verifyResult.error || "ລະຫັດ OTP ບໍ່ຖືກຕ້ອງ"
      );
      return;
    }

    // Step 3: OTP verified, now register user
    verifiedToken.value = verifyResult.idToken || '';
    showOTPModal.value = false;
    
    // Proceed with registration using verified token
    await proceedWithRegistration();

  } catch (error: any) {
    notification.error(
      "ຜິດພາດ!",
      "ເກີດຂໍ້ຜິດພາດໃນການຢືນຢັນລະຫັດ OTP"
    );
  }
};

// Handle registration after OTP verification
const proceedWithRegistration = async () => {
  try {
    loading.value = true;

    // Format date of birth if provided
    let formattedDOB = '';
    if (form.value.dateOfBirth) {
      formattedDOB = form.value.dateOfBirth.format('YYYY-MM-DD');
    }

    // Prepare user data with verified token
    const userData = {
      name: form.value.name,
      surname: form.value.surname,
      phone: form.value.phone,
      password: form.value.password,
      gender: form.value.gender,
      firebaseId: verifiedToken.value, // Use verified OTP token
      dateOfBirth: formattedDOB
    };

    console.log('📝 Registering user with data:', { ...userData, password: '[HIDDEN]' });

    // Call sign up API
    const result = await signUp(userData);

    if (result.success) {
      notification.success(
        "ສຳເລັດ!",
        "ສ້າງບັນຊີສຳເລັດແລ້ວ ກະລຸນາເຂົ້າສູ່ລະບົບ"
      );

      // Reset form and redirect to login page
      resetForm();
      await router.push('/login');
    } else {
      notification.error(
        "ຜິດພາດ!",
        result.error || "ບໍ່ສາມາດສ້າງບັນຊີໄດ້"
      );
    }
  } catch (error: any) {
    console.error('Registration error:', error);
    notification.error(
      "ຜິດພາດ!",
      "ເກີດຂໍ້ຜິດພາດໃນການສ້າງບັນຊີ"
    );
  } finally {
    loading.value = false;
  }
};

// Cancel OTP verification
const cancelOTP = () => {
  showOTPModal.value = false;
  otpCode.value = '';
  verifiedToken.value = '';
};

// Resend OTP
const handleResendOTP = async () => {
  // Send phone number WITHOUT prefix to backend
  const phoneNumber = form.value.phone; // Just the number, no prefix
  const otpResult = await sendOTP(phoneNumber, 'LA', 'register');

  if (otpResult.success) {
    notification.success(
      "ສຳເລັດ!",
      "ສົ່ງລະຫັດ OTP ໃໝ່ແລ້ວ"
    );
    otpCode.value = ''; // Clear previous code
  } else {
    notification.error(
      "ຜິດພາດ!",
      otpResult.error || "ບໍ່ສາມາດສົ່ງລະຫັດ OTP ໃໝ່ໄດ້"
    );
  }
};

// Reset form
const resetForm = () => {
  form.value = {
    firebaseId: "",
    name: "",
    surname: "",
    dateOfBirth: null,
    gender: "",
    phone: "",
    password: ""
  };
  otpCode.value = '';
  verifiedToken.value = '';
  agreeTerms.value = true;
};
</script>

<style scoped>
a {
  transition: color 0.2s ease-in-out;
}

a:hover {
  color: #e00c16;
}

.login-container {
  max-width: 400px;
  margin: 0 auto;
}

.login{
  background: url('@/assets/images/banner.jpg') no-repeat center center fixed;
}

/* OTP Modal Styles */
.otp-modal .ant-modal-content {
  border-radius: 12px;
}

.otp-modal .ant-input {
  font-size: 18px;
  letter-spacing: 0.2em;
  text-align: center;
  height: 50px;
  border-radius: 8px;
}

.otp-modal .ant-input:focus {
  border-color: #E60001;
  box-shadow: 0 0 0 2px rgba(230, 0, 1, 0.1);
}

.otp-modal .ant-btn-primary {
  background-color: #E60001;
  border-color: #E60001;
}

.otp-modal .ant-btn-primary:hover {
  background-color: #cc0001;
  border-color: #cc0001;
}
</style>
