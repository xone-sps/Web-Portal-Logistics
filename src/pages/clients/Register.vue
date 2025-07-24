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
            v-model:value="endDate"
            placeholder="ວັນເດືອນປີເກີດ"
            class="!mr-3"
            style="width: 100%"
            format="DD"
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
            <a-input-group compact>
              <!-- Prefix Select -->
              <a-form-item-rest>
                <a-select style="width: 20%">
                  <a-select-option value="020">020</a-select-option>
                </a-select>
              </a-form-item-rest>

              <!-- Phone Number Input -->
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
                :loading="loading"
            >
              ສ້າງບັນຊີ
            </a-button>
           </div>
           </a-form>
       </a-card>
      </div>
    </div>
  </div>
</section>
</template>

<script setup lang="ts">
import {ref, inject, onMounted} from "vue";
import {LockOutlined, PhoneOutlined} from "@ant-design/icons-vue";
import brandImage from "@/assets/images/brandImage.jpg";
// import brandImage from "@/assets/images/banner.jpg";
import logo from "@/assets/images/logo.png";
import {validationRules} from "@/utils/validationRules";
import {useUserStore} from '@/stores/useUserStore';
import {useRouter, useRoute} from "vue-router";
import {Form} from 'ant-design-vue';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { api } from '@/plugins/axios';

const notification = inject('notification') as ReturnType<typeof useNotificationStore>;
const userStore = useUserStore();
const loading = ref(false);
const formRef = ref<InstanceType<typeof Form> | null>(null);
const rules = ref(validationRules);
const agreeTerms = ref(true);
const endDate = ref(null);
const form = ref({
    firebaseId: "",
    name: "",
    surname: "",
    dateOfBirth: "",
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
      tel: `020${userData.phone}`, // Add 020 prefix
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
    // Validate required fields
    if (!agreeTerms.value) {
      notification.error(
        "ຜິດພາດ!",
        "ກະລຸນາຍອມຮັບຂໍ້ກໍານົດ ແລະ ເງື່ອນໄຂ"
      );
      return;
    }

    loading.value = true;

    // Format date of birth if provided
    let formattedDOB = '';
    if (endDate.value) {
      formattedDOB = endDate.value.format('YYYY-MM-DD');
    }

    // Prepare user data
    const userData = {
      ...form.value,
      dateOfBirth: formattedDOB
    };

    // Call sign up API
    const result = await signUp(userData);

    if (result.success) {
      notification.success(
        "ສຳເລັດ!",
        "ສ້າງບັນຊີສຳເລັດແລ້ວ ກະລຸນາເຂົ້າສູ່ລະບົບ"
      );

      // Redirect to login page
      await router.push('/login');
    } else {
      notification.error(
        "ຜິດພາດ!",
        result.error || "ບໍ່ສາມາດສ້າງບັນຊີໄດ້"
      );
    }
  } catch (error: any) {
    notification.error(
      "ຜິດພາດ!",
      "ເກີດຂໍ້ຜິດພາດໃນການສ້າງບັນຊີ"
    );
  } finally {
    loading.value = false;
  }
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
</style>
