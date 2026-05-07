<template>
  <div class="p-2">
    <div class="flex flex-col items-center text-center p-6">
      <a-upload
          :before-upload="(file) => { importExcelStore.previewExcelUpload(file,router); return false; }"
          :file-list="importExcelStore.fileExcel ? [importExcelStore.fileExcel] : []"
          :max-count="1"
          name="file"
          @remove="importExcelStore.handleRemove"
          accept=".xls,.xlsx"
          :disabled="importExcelStore.isImportLoading"
      >
      <div class="border-1 border-dashed rounded-lg px-4 py-2 cursor-pointer hover:border-blue-400" 
           :class="{ 'opacity-50 cursor-not-allowed': importExcelStore.isImportLoading }">
        <p class="ant-upload-drag-icon">
          <FileExcelOutlined v-if="!importExcelStore.isImportLoading" class="!text-green-600 text-2xl"/>
          <a-spin v-else size="large" />
        </p>
        <p class="ant-upload-text !p-3">
          {{ importExcelStore.isImportLoading ? t('upload.uploading') : t('upload.clickToUpload') }}
        </p>
      </div>
      </a-upload>
    </div>
    <!-- <div class="flex">
      <a-button
          type="primary"
          block
          class="!mt-6 !text-white !text-lg w-full !h-10"
          @click="handleUpload"
      >
        Import
      </a-button>
    </div> -->
  </div>
</template>


<script setup lang="ts">
import {useI18n} from "vue-i18n";
import {FileExcelOutlined} from "@ant-design/icons-vue";
import {useImportExcelStore} from "@/stores/parcel/useImportExcelStore";
import {useRouter} from 'vue-router';

const { t } = useI18n();
const router = useRouter();


const importExcelStore = useImportExcelStore();
const handleUpload = async (file: File) => {
  await importExcelStore.previewExcelUpload(file,router);
};
</script>