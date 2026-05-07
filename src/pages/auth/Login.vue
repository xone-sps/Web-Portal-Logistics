<template>
  <div class="flex h-screen">
    <!-- Left Section - Logo & Branding -->
    <div class="hidden lg:flex flex-col justify-center items-center w-1/2 bg-gray-100">
      <div class="w-full h-full">
        <img :src="brandImage" alt="HAL Logistics" class="w-full h-full object-cover"/>
      </div>
    </div>
    <!-- Right Section - Login Form -->
    <div class="flex flex-col justify-center items-center w-full lg:w-1/2 p-6">
      <div class="!w-full max-w-md">
        <!-- Logo -->
        <div class="flex justify-center mb-6">
          <img :src="logo" alt="Logo" class="w-36 h-36"/>
        </div>

        <!-- Title -->
        <h2 class="text-2xl font-semibold text-center mb-6">{{ t('auth.login') }}</h2>

        <!-- Login Form -->
        <a-form
            :model="form"
            layout="vertical"
            @finish="onSubmit"
            class="space-y-4"
            ref="formRef"
            :rules="rules"

        >
          <!-- Phone Number -->
          <a-form-item name="phone" :label="t('auth.phoneLabel')">
            <a-input
                v-model:value="form.phone"
                :placeholder="t('auth.phonePlaceholder')"
            >
              <template #prefix>
                <PhoneOutlined class="!mr-2"/>
              </template>
            </a-input>
          </a-form-item>
          <a-form-item name="password" :label="t('auth.passwordLabel')">
            <a-input-password
                v-model:value="form.password"
                :placeholder="t('auth.passwordPlaceholder')"
            >
              <template #prefix>
                <LockOutlined class="!mr-2"/>
              </template>
            </a-input-password>
          </a-form-item>

          <!-- Submit Button -->
          <a-form-item>
            <a-button
                type="primary"
                block
                class="!bg-red-600 hover:bg-red-700 h-12 font-semibold"
                html-type="submit"
                :loading="loading"
            >
              {{ t('auth.login') }}
            </a-button>
          </a-form-item>
        </a-form>

        <!-- Forgot Password & Register -->
        <!-- <div class="text-center mt-4">
          <span class="text-gray-600">ຍັງບໍ່ທັນມີບັນຊີ ?</span>
          <span class="!mx-2 text-gray-400">|</span>
          <a class="!text-red-600 cursor-pointer" href="/register">ສະໝັກສະມາຊິກ</a>
        </div> -->
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {ref, inject, onMounted} from "vue";
import {useI18n} from "vue-i18n";
import {LockOutlined, PhoneOutlined} from "@ant-design/icons-vue";
import brandImage from "@/assets/images/brandImage.jpg";
// import brandImage from "@/assets/images/banner.jpg";
import logo from "@/assets/images/logo_hal.png";
import {validationRules} from "@/utils/validationRules";
import {useUserStore} from '@/stores/useUserStore';
import {useRouter, useRoute} from "vue-router";
import {Form} from 'ant-design-vue';
import { useNotificationStore } from '@/stores/useNotificationStore';

const { t } = useI18n();
const notification = inject('notification') as ReturnType<typeof useNotificationStore>;
const userStore = useUserStore();
const loading = ref(false);
const formRef = ref<InstanceType<typeof Form> | null>(null);
const rules = ref(validationRules);
const form = ref({
  phone: "",
  password: ""
});
const router = useRouter();
const route = useRoute();

const onSubmit = async () => {
  try {
    loading.value = true;
    await userStore.signIn(form.value);

    notification.success(
        t('common.success'),
        t('auth.loginSuccess')
    );

    // ✅ Check for redirect URL from query params
    const redirectTo = route.query.redirect as string;
    
    if (redirectTo) {
      // Redirect to the original path the user wanted to access
      await router.push(redirectTo);
    } else {
      // Default redirect to dashboard
      await router.push('/dashboard');
    }
  } catch (error: any) {
    if (error.response && error.response.data.errors) {
      const backendErrors = error.response.data.errors;
      notification.error(
          t('common.error'),
          backendErrors || t('common.checkInfo')
      );
    }
  } finally {
    loading.value = false;
  }
};
onMounted(()=>{
  console.log('✅ BASE API URL:', import.meta.env.VITE_BASE_API_URL);
})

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
