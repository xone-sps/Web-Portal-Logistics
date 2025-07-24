<template>

  <a-modal :visible="modelValue" :footer="null" centered :maskClosable="false" :closable="false">
    <template #title>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a-avatar size="small" class="!bg-orange-600 text-white font-bold">!</a-avatar>
          <h3 class="text-lg font-semibold">{{ title || 'ແຈ້ງເຕືອນ' }}</h3>
        </div>
        <CloseOutlined class="cursor-pointer" @click="handleCancel" />
      </div>
    </template>

    <!-- Form -->
    <div class="p-6">
      <!-- Error Message -->
      <div v-if="errorMessage" class="text-red-500 mt-2">
        {{ errorMessage }}
      </div>
      <div class="!mt-2">
        <p class="!text-gray-500 text-sm">{{message}}</p>
      </div>
    </div>

    <!-- Footer -->
    <template #footer class="custom-drawer">
      <div class="flex justify-end gap-3">
        <a-button @click="handleCancel" class="w-full">Close</a-button>
      
      </div>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import { CloseOutlined, ExclamationCircleOutlined } from '@ant-design/icons-vue';
import {ref} from "vue";
import {notification} from "ant-design-vue";
import {validationRules} from "@/utils/validationRules";
defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  }
});

const formRef = ref();
const rules = ref(validationRules);
const emit = defineEmits(['update:modelValue', 'confirm']);

const handleOk = () => {
  emit('confirm'); // Emit confirm event
  emit('update:modelValue', false); // Close the modal
};

const handleCancel = () => {
  emit('update:modelValue', false); // Close the modal
};

const errorMessage = ref<string | null>(null);

const closeModal = () => {
  this.modelValue.value = false;
};
</script>

<style scoped>
.custom-drawer .ant-drawer .ant-drawer-footer {
  border-top: none;
}
</style>
