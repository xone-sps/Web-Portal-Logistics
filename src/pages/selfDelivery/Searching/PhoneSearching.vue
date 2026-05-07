<template>
  <div class="phone-search">
    <h2 class="text-base font-semibold pb-2">{{ t('searchBranch.titlePhone') }}</h2>
    <div class="input-group">
      <a-input
          style="width:400px"
          v-model:value="phoneQuery"
          :placeholder="t('searchBranch.enterPhone')"
          class="p-inputtext p-component"
          type="number"
          @input="onInputChange"
          @keyup.enter="onPhoneSearch"
      />
      <a-button
          :label="t('searchBranch.searchLabel')"
          class="p-button-success ml-2 !bg-green-600"
          type=""
          @click="onPhoneSearch"
      >
        <SearchOutlined class="!text-white"/>

      </a-button>
    </div>
    <div v-if="selectedReceiverPhoneNumber"
         class="customer-info-display flex align-items-start justify-content-center gap-2 p-1 mb-1">
      <div class="flex align-items-center" style="margin-left: -10px;">
        <i class="pi pi-phone mr-2 text-blue-500"></i>
        <span class="text-sm font-bold">{{ t('searchBranch.resultByPhone') }}: </span>
        <span class="text-sm font-semibold ml-1"
              style="max-width: 200px;">
          {{ selectedReceiverPhoneNumber || t('searchBranch.noData') }}</span>
      </div>
      <div class="separator h-full border-right-1 border-gray-300"></div>
      <div class="flex align-items-start">
        <i class="pi pi-map-marker mt-1 mr-2 text-blue-500"></i>
        <span class="text-sm font-medium">{{ t('searchBranch.addressLabel') }}: </span>
        <span
            class="text-sm font-semibold ml-1"
            style="max-width: 200px;">
          {{ selectedReceiverAddress || t('searchBranch.noData') }}
        </span>
      </div>
    </div>
    <div v-if="phoneError" class="error-message">
      {{ phoneError }}
    </div>
    <div v-if="isLoading" class="loading">
      {{ t('searchBranch.searching') }}
    </div>
    <div v-if="!isLoading && searchedPhone && customerData && customerData.length > 0">
      <div v-if="!selectedReceiverPhoneNumber" class="searched-phone text-xl font-bold text-center border-b-1 border-gray-300 pb-2 mb-4">
        {{ t('searchBranch.resultByPhone') }}: {{ searchedPhone }}
      </div>
      <div class="overflow-auto" style="width:100%;height: 600px;">
        <ul class="p-0 pl-1 text-base">
          <li
              v-for="(item, index) in customerData"
              :key="index"
                     @click="handleSelectedBranch(item)"
            class="cursor-pointer border-b-2 border-gray-400 py-3 px-1 flex justify-content-between"
              style="list-style: none; font-size: 14px;"
              :style="{
                maxHeight: props.excelSearch ? '650px' : '',
              }">
            <div @click.stop="copyToClipboard(item)">
              <span
                  class="bg-red-500 px-3 text-white rounded">{{ item.name }}</span>
                                <span 
                :class="branchStatus ? 'bg-green-600 text-white' : 'bg-red-600 text-white'" 
                class="!px-2 rounded !ml-2">
                {{ branchStatus ? t('branch.open') : t('branch.closed') }}
              </span>
              {{ item.detail }}
            </div>
            <div @click.stop="copyToClipboard(item)" class="cursor-pointer mr-2">
              <i v-if="props.excelSearch" style="font-size: 22px !important;" class="fas fa-save text-primary"></i>
              <i v-else style="font-size: 22px !important;" class="pi pi-copy text-primary"></i>
            </div>
            <CopyOutlined class="!ml-1 text-xl !text-blue-500 cursor-pointer" @click.stop="copyToClipboard(item)"/>
            </li>

        </ul>
      </div>
    </div>

    <div v-if="!isLoading && searchedPhone && (customerData?.length ?? 0) <= 0" class="p-scrollpanel p-component"
         style="width: 100%; height: 400px; min-width: 650px;">
      <div class="text-center pt-4 text-gray-500">
        {{ phoneError || t('searchBranch.noData') }} {{ customerData.length }}
      </div>
    </div>

  </div>
</template>

<script setup>
import {ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import debounce from 'lodash/debounce'
import {api} from "@/plugins/axios.js";
import {SearchOutlined} from "@ant-design/icons-vue";
import {message} from "ant-design-vue";
import {
  CopyOutlined,
} from "@ant-design/icons-vue";

const { t } = useI18n();

const props = defineProps([
  'excelSearch',
  'selectedReceiverPhoneNumber',
  'selectedReceiverAddress'
]);

const emit = defineEmits(['close', 'change', 'selectedStartBranch'])
const phoneQuery = ref('')
const searchedPhone = ref('')
const isLoading = ref(false)
const customerData = ref([])
const phoneError = ref('')
const branchStatus = ref(true) // true = ເປີດ, false = ປິດ

watch(phoneQuery, (newVal, oldVal) => {
  if (newVal && newVal !== oldVal) {
    phoneError.value = ''
  }
})
function handleSelectedBranch(branch) {
  emit('selectedStartBranch', branch)
}
const debouncedSearch = debounce(() => {
  onPhoneSearch()
}, 500)

function onInputChange() {
  debouncedSearch()
}

function doSearchPhone(phoneNumber) {
  phoneQuery.value = `${phoneNumber}`;
  onPhoneSearch();
}

async function onPhoneSearch() {
  console.log("Phone"+phoneQuery.value)
  const trimmedPhone = phoneQuery.value.trim();
  const isDigits = /^\d+$/.test(trimmedPhone);
  console.log(trimmedPhone)

  if (!isDigits || trimmedPhone.length < 6 || trimmedPhone.length > 14) {
    phoneError.value = t('searchBranch.phoneInvalid');
    customerData.value = [];
    return;
  }

  phoneError.value = '';
  isLoading.value = true;

  try {
    // const body = bodyHelper([
    //   { phone_number: trimmedPhone },
    //   { is_active: 'true' },
    // ]);

    const query = {
      phone_number:trimmedPhone,
      is_active:branchStatus.value,
    }

    const res = await api.get('v2/auth/customer/store/search-branches',{params:query});

    if (res?.data?.data?.length) {
      customerData.value = res.data.data;
      searchedPhone.value = trimmedPhone;
      phoneError.value = ''; // Clear error when data is found
    } else {
      phoneError.value = t('searchBranch.notFoundShort');
      customerData.value = [];
      searchedPhone.value = '';
    }
  } catch (e) {
    phoneError.value =
        e?.response?.data?.errors?.phone_number?.[0] ||
        t('searchBranch.unexpectedError');
    customerData.value = [];
    searchedPhone.value = '';
  } finally {
    isLoading.value = false;
  }
}


const copyToClipboard = (item) => {
  const formattedText = `${item.name} ${item.detail}`;
  navigator.clipboard.writeText(formattedText)
      .then(() => {
        // Optional notification
      message.success(t('branch.copySuccess'))
        
      })
      .catch((err) => {
             message.error('Copy failed', err)
      });
        if (props.excelSearch) {
    emit('close', formattedText)
  }
}

// Expose the ref and methods to parent components
defineExpose({
  doSearchPhone,
});

</script>

<style scoped>
.phone-search {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.input-group {
  display: flex;
  align-items: center;
  margin-bottom: 0.5rem;
}

.ml-2 {
  margin-left: 0.5rem;
}

.error-message {
  color: red;
  margin-top: 0.25rem;
}

.searched-phone {
  margin: 0.5rem 0;
  font-size: 1rem;
  color: #333;
}

.loading {
  margin-top: 1rem;
  font-weight: bold;
}

.no-results {
  padding: 1rem;
  text-align: center;
  color: #555;
}
</style>