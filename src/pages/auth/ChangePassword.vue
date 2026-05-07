<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { UserOutlined } from "@ant-design/icons-vue";
import { validationRules } from "@/utils/validationRules";
import { notification } from "ant-design-vue";
import {changePassword } from "@/api/userProfile";
import { useUserStore } from "@/stores/useUserStore";

const { t } = useI18n();
const userStore = useUserStore();

const formRef = ref();
const rules = ref(validationRules);

const open = ref(false);

const loading = ref(false);
const form = ref({
  oldPassword: "",
  newPassword: "",
    confirmPassword: "",
});

// Submit form data
const submitForm = async () => {
  try {
    await formRef.value.validate();
    await changePassword(form.value); // Update the user profile
    notification.success({
      message: t('common.success'),
      description: t('common.saveSuccess'),
      placement: "topRight",
      duration: 5,
    });
  } catch (error) {
    notification.error({
      message: t('common.error'),
      description: t('common.checkInfo'),
      placement: "topRight",
      duration: 5,
    });
  }
};
</script>

<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Profile Header Section -->
    <div class="!mx-3">
      <a-form layout="vertical" ref="formRef" :model="form" :rules="rules">
        <!-- Form Section -->
        <a-card class="!mt-2">
          <h3 class="text-lg font-semibold mb-4">{{ t('auth.changePasswordTitle') }}</h3>
          <div class="grid grid-cols-1 md:grid-cols-1">
            <!-- Left Column -->
            <div>
              <a-form-item :label="t('auth.oldPasswordLabel')" name="oldPassword">
                <a-input v-model:value="form.oldPassword" type="password" :placeholder="t('auth.oldPasswordPlaceholder')" />
              </a-form-item>
            </div>
            <!-- Right Column -->
            <div>
              <a-form-item :label="t('auth.newPasswordLabel')" name="newPassword">
                <a-input v-model:value="form.newPassword" type="password" :placeholder="t('auth.newPasswordPlaceholder')" />
              </a-form-item>
            </div>
            <div>
              <a-form-item :label="t('auth.confirmPasswordLabel')" name="confirmPassword">
                <a-input
                  v-model:value="form.confirmPassword"
                    type="password"
                  :placeholder="t('auth.confirmPasswordPlaceholder')"
                />
              </a-form-item>
            </div>
          </div>
        </a-card>
        <!-- Submit Button -->
        <div class="flex justify-end mt-6">
          <a-button
            type="primary"
            class="!bg-red-500 !text-white"
            @click="submitForm"
          >
            {{ t('auth.changePasswordTitle') }}
          </a-button>
        </div>
      </a-form>
    </div>
  </div>
</template>
<style scoped></style>
