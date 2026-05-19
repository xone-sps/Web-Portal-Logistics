<template>
  <div class="login-page flex min-h-screen relative">
    <!-- Back to home -->
    <button
      type="button"
      class="back-btn"
      @click="goBack"
      :aria-label="t('common.back')"
    >
      <ArrowLeftOutlined />
      <span class="hidden sm:inline">{{ t('common.back') }}</span>
    </button>

    <!-- Left brand panel (lg+ only) -->
    <div class="brand-panel hidden lg:flex flex-col justify-between w-1/2 relative overflow-hidden">
      <div class="brand-orb brand-orb-1"></div>
      <div class="brand-orb brand-orb-2"></div>
      <div class="brand-orb brand-orb-3"></div>

      <!-- Top: small logo + brand mark -->
      <div class="relative z-10 p-10 flex items-center gap-3">
        <img :src="logo" alt="HAL Logistics" class="w-10 h-10 rounded-full bg-white p-1" />
        <div class="text-white font-semibold tracking-wide">{{ t('common.brand') }}</div>
      </div>

      <!-- Middle: big brand identity -->
      <div class="relative z-10 px-12 pb-10">
        <div class="big-logo mb-8">
          <img :src="logo" alt="" class="w-full h-full object-contain" />
        </div>
        <h1 class="text-white text-4xl xl:text-5xl font-bold leading-tight mb-3">
          {{ t('common.brand') }}
        </h1>
        <p class="text-white/85 text-xl mb-1">{{ t('common.brandTagline') }}</p>
        <p class="text-white/70 text-base">{{ t('sidebar.tagline') }}</p>
      </div>

      <!-- Bottom: contact strip -->
      <div class="relative z-10 px-12 pb-10 text-white/80 text-sm flex items-center gap-6">
        <span>{{ t('nav.hotline') }}: 1419</span>
        <span class="opacity-50">·</span>
        <a href="mailto:info@halexpress.la" class="text-white/90 hover:!text-white">info@halexpress.la</a>
      </div>
    </div>

    <!-- Right form panel -->
    <div class="form-panel flex flex-col justify-center items-center w-full lg:w-1/2 p-6 lg:p-10">
      <!-- Mobile brand band (only < lg) -->
      <div class="lg:hidden w-full max-w-md mb-6 mobile-brand-band rounded-2xl p-6 text-center">
        <img :src="logo" alt="HAL Logistics" class="w-16 h-16 rounded-full bg-white p-1 mx-auto mb-3" />
        <p class="text-white font-bold text-lg leading-tight">{{ t('common.brand') }}</p>
        <p class="text-white/85 text-sm">{{ t('common.brandTagline') }}</p>
      </div>

      <div class="login-card w-full max-w-md bg-white rounded-2xl shadow-xl p-8 lg:p-10">
        <!-- Heading -->
        <div class="mb-8">
          <h2 class="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
            {{ t('auth.welcomeBack') }}
          </h2>
          <p class="text-gray-500 text-sm">{{ t('auth.signInSubtitle') }}</p>
        </div>

        <!-- Form -->
        <a-form
          :model="form"
          layout="vertical"
          @finish="onSubmit"
          ref="formRef"
          :rules="rules"
          class="login-form"
        >
          <a-form-item name="phone" :label="t('auth.phoneLabel')">
            <a-input
              v-model:value="form.phone"
              :placeholder="t('auth.phonePlaceholder')"
              size="large"
              class="!rounded-lg"
            >
              <template #prefix>
                <PhoneOutlined class="!text-gray-400 !mr-2" />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item name="password" :label="t('auth.passwordLabel')">
            <a-input-password
              v-model:value="form.password"
              :placeholder="t('auth.passwordPlaceholder')"
              size="large"
              class="!rounded-lg"
            >
              <template #prefix>
                <LockOutlined class="!text-gray-400 !mr-2" />
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item class="!mb-0 !mt-2">
            <a-button
              type="primary"
              block
              class="login-submit !h-12 !rounded-lg !font-semibold !text-base"
              html-type="submit"
              :loading="loading"
            >
              {{ t('auth.login') }}
            </a-button>
          </a-form-item>
        </a-form>

        <!-- Footer help -->
        <div class="mt-8 pt-6 border-t border-gray-100 text-center text-sm text-gray-500">
          {{ t('auth.needHelp') }}
          <a href="tel:1419" class="text-red-600 hover:!text-red-700 font-medium ml-1">{{ t('nav.hotline') }} 1419</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, inject, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { LockOutlined, PhoneOutlined, ArrowLeftOutlined } from "@ant-design/icons-vue";
import logo from "@/assets/images/logo_hal.png";
import { validationRules } from "@/utils/validationRules";
import { useUserStore } from '@/stores/useUserStore';
import { useRouter, useRoute } from "vue-router";
import { Form } from 'ant-design-vue';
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

    const redirectTo = route.query.redirect as string;

    if (redirectTo) {
      await router.push(redirectTo);
    } else {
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

const goBack = () => {
  router.push('/');
};

onMounted(() => {
  console.log('✅ BASE API URL:', import.meta.env.VITE_BASE_API_URL);
});
</script>

<style scoped>
.login-page {
  background: #f5f7fa;
}

/* === Back button === */
.back-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.95);
  color: #374151;
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  transition: transform 0.15s ease, box-shadow 0.15s ease, color 0.15s ease;
}
.back-btn:hover {
  color: #c2000f;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}
.back-btn:active {
  transform: translateY(0);
}

/* === Brand panel === */
.brand-panel {
  background: linear-gradient(135deg, #c2000f 0%, #7a0009 100%);
  color: #fff;
}

.brand-orb {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  filter: blur(2px);
  pointer-events: none;
}
.brand-orb-1 {
  width: 420px;
  height: 420px;
  top: -120px;
  right: -120px;
  background: rgba(255, 255, 255, 0.12);
}
.brand-orb-2 {
  width: 320px;
  height: 320px;
  bottom: -80px;
  left: -100px;
  background: rgba(255, 255, 255, 0.07);
}
.brand-orb-3 {
  width: 180px;
  height: 180px;
  top: 40%;
  left: 30%;
  background: rgba(255, 255, 255, 0.05);
}

.big-logo {
  width: 96px;
  height: 96px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.95);
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
}

/* === Mobile band === */
.mobile-brand-band {
  background: linear-gradient(135deg, #c2000f 0%, #8b0009 100%);
}

/* === Card + form === */
.login-card {
  border: 1px solid #eef0f3;
}

.login-form :deep(.ant-input-affix-wrapper),
.login-form :deep(.ant-input) {
  border-radius: 8px;
}
.login-form :deep(.ant-input-affix-wrapper) {
  padding: 6px 12px;
}
.login-form :deep(.ant-form-item-label > label) {
  color: #374151;
  font-weight: 500;
}

.login-submit {
  background: linear-gradient(135deg, #e00c16 0%, #c2000f 100%) !important;
  border: none !important;
  box-shadow: 0 6px 18px rgba(224, 12, 22, 0.28);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.login-submit:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(224, 12, 22, 0.34);
}
.login-submit:active {
  transform: translateY(0);
}
</style>
