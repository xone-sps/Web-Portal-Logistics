<template>
      <div class="!bg-white fixed lg:top-24 md:top-20 sm:top-14 left-0 right-0 w-full z-20">
    <div class="flex items-center h-10 mx-auto max-w-3xl">
      <Breadcrumb />
    </div>
  </div>
  <div class="lg:min-h-200 md:min-h-180 sm:min-h-180 pt-18 flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-2xl w-full space-y-8 bg-white rounded-lg py-8">
      <div class="text-center">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">ຄິດໄລ່ຄ່າຂົນສົ່ງ</h2>
      </div>
      
      <div class="px-6">
        <a-form
          :model="form"
          layout="vertical"
          class="space-y-4"
          ref="formRef"
          :rules="rules"
          @finish="calculateFreight"
        >
          <!-- Origin and Destination -->
          <div class="flex flex-col md:flex-row gap-3 md:items-center">
            <div class="flex-1">
              <a-form-item label="ຕົ້ນທາງ" name="originBranchValue" class="mb-0">
                <a-select 
                  v-model:value="form.originBranchValue" 
                  placeholder="ເລືອກຕົ້ນທາງ" 
                  show-search
                  :options="originBranches" 
                  :filter-option="filterOptionOriginBranch"
                  class="w-full"
                />
              </a-form-item>
            </div>
            <div class="flex justify-center arrow-button md:block">
              <a-avatar
                size="default"
                class="custom-avatar !bg-red-500 flex items-center justify-center"
              >
                <ArrowRightOutlined v-if="isDesktop" class="text-white text-base" />
                <ArrowDownOutlined v-else class="text-white text-base" />
              </a-avatar>
            </div>
            
            <div class="flex-1">
              <a-form-item label="ປາຍທາງ" name="destinationBranchValue" class="mb-0">
                <a-select 
                  v-model:value="form.destinationBranchValue" 
                  placeholder="ເລືອກປາຍທາງ" 
                  show-search
                  :options="destinationBranches" 
                  :filter-option="filterOptionDestinationBranch"
                  class="w-full"
                />
              </a-form-item>
            </div>
          </div>

          <!-- Weight -->
          <a-form-item label="ນ້ຳໜັກ (Kg)" name="weight">
            <a-input 
              v-model:value="form.weight" 
              placeholder="ນ້ຳໜັກ"
              type="number"
              min="0"
              step="0.1"
              class="w-full"
            />
          </a-form-item>

          <!-- Dimensions -->
          <a-form-item label="ຂະໜາດ (Cm)">
            <div class="grid grid-cols-3 gap-2">
              <a-form-item name="length" :wrapper-col="{ span: 24 }" class="mb-0">
                <a-input 
                  v-model:value="form.length" 
                  placeholder="ຄວາມຍາວ"
                  type="number"
                  min="0"
                  step="0.1"
                />
              </a-form-item>
              <a-form-item name="width" :wrapper-col="{ span: 24 }" class="mb-0">
                <a-input 
                  v-model:value="form.width" 
                  placeholder="ຄວາມກວ້າງ"
                  type="number"
                  min="0"
                  step="0.1"
                />
              </a-form-item>
              <a-form-item name="height" :wrapper-col="{ span: 24 }" class="mb-0">
                <a-input 
                  v-model:value="form.height" 
                  placeholder="ຄວາມສູງ"
                  type="number"
                  min="0"
                  step="0.1"
                />
              </a-form-item>
            </div>
          </a-form-item>

          <!-- Submit Button -->
          <a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              class="w-full !bg-red-500 hover:!bg-red-600 h-12 font-semibold text-lg"
              :loading="loading"
            >
              ຄໍານວນຄ່າຂົນສົ່ງ
            </a-button>
          </a-form-item>
        </a-form>
      </div>
      <div class="border-t border-gray-200 mx-6"></div>
      <!-- Result Card -->
      <div v-if="showResult && freightResult" class="bg-gray-50 rounded-lg border border-gray-200 p-6 mt-4 mx-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div class="w-19 h-22 rounded-lg flex items-center justify-center">
              <img :src="ParcelBoxIcon" alt="Parcel Box" class="w-full h-full text-white" />
            </div>
            <div>
              <p class="text-gray-600 text-sm mb-1">ຄາດຄະເນຄ່າຂົນສົ່ງ</p>
              <p class="text-red-500 text-2xl font-bold">
                {{ formatCurrency(freightResult?.freight || 0) }} ກິບ
              </p>
            </div>
          </div>
          <a-button 
            @click="resetForm" 
            class="!bg-gray-100 hover:!bg-gray-200 !text-gray-700"
          >
            ຄິດໄລ່ໃໝ່
          </a-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { ArrowRightOutlined, ArrowDownOutlined } from "@ant-design/icons-vue";
import { Form, message } from 'ant-design-vue';
import { api } from '@/plugins/axios';
import ParcelBoxIcon from '@/assets/icons/parcel_box.png';
import Breadcrumb from "@/components/breadcrumb.vue";
const loading = ref(false);
const formRef = ref<InstanceType<typeof Form> | null>(null);
const showResult = ref(false);
const freightResult = ref<any>(null);

// Format currency helper function
const formatCurrency = (amount: number): string => {
  return amount.toLocaleString();
};

// Reset form and results
const resetForm = () => {
  // formRef.value?.resetFields();
  showResult.value = false;
  freightResult.value = null;
};

// Form validation rules
const rules = ref({
  originBranchValue: [{ required: true, message: "ກະລຸນາເລືອກຕົ້ນທາງ", trigger: "change" }],
  destinationBranchValue: [{ required: true, message: "ກະລຸນາເລືອກປາຍທາງ", trigger: "change" }],
  weight: [
    { required: true, message: "ກະລຸນາປ້ອນນ້ຳໜັກ", trigger: "blur" },
    { 
      validator: (_rule: any, value: string) => {
        if (!value) return Promise.reject(new Error("ກະລຸນາປ້ອນນ້ຳໜັກ"));
        if (isNaN(Number(value)) || Number(value) <= 0) {
          return Promise.reject(new Error("ນ້ຳໜັກຕ້ອງເປັນຕົວເລກທີ່ມາກກວ່າ 0"));
        }
        return Promise.resolve();
      },
      trigger: "blur"
    }
  ],
  length: [
    { required: true, message: "ກະລຸນາປ້ອນຄວາມຍາວ", trigger: "blur" },
    { 
      validator: (_rule: any, value: string) => {
        if (!value) return Promise.reject(new Error("ກະລຸນາປ້ອນຄວາມຍາວ"));
        if (isNaN(Number(value)) || Number(value) <= 0) {
          return Promise.reject(new Error("ຄວາມຍາວຕ້ອງເປັນຕົວເລກທີ່ມາກກວ່າ 0"));
        }
        return Promise.resolve();
      },
      trigger: "blur"
    }
  ],
  width: [
    { required: true, message: "ກະລຸນາປ້ອນຄວາມກວ້າງ", trigger: "blur" },
    { 
      validator: (_rule: any, value: string) => {
        if (!value) return Promise.reject(new Error("ກະລຸນາປ້ອນຄວາມກວ້າງ"));
        if (isNaN(Number(value)) || Number(value) <= 0) {
          return Promise.reject(new Error("ຄວາມກວ້າງຕ້ອງເປັນຕົວເລກທີ່ມາກກວ່າ 0"));
        }
        return Promise.resolve();
      },
      trigger: "blur"
    }
  ],
  height: [
    { required: true, message: "ກະລຸນາປ້ອນຄວາມສູງ", trigger: "blur" },
    { 
      validator: (_rule: any, value: string) => {
        if (!value) return Promise.reject(new Error("ກະລຸນາປ້ອນຄວາມສູງ"));
        if (isNaN(Number(value)) || Number(value) <= 0) {
          return Promise.reject(new Error("ຄວາມສູງຕ້ອງເປັນຕົວເລກທີ່ມາກກວ່າ 0"));
        }
        return Promise.resolve();
      },
      trigger: "blur"
    }
  ],
});

// Screen size detection
const isDesktop = ref(false);

const checkScreenSize = () => {
  isDesktop.value = window.innerWidth >= 768; // md breakpoint
};

// Form data
const form = ref({
  originBranchValue: "",
  destinationBranchValue: "",
  weight: "",
  length: "",
  width: "",
  height: ""
});

// Province options (you'll need to populate these with actual data from API)
const originBranches = ref([
]);

const destinationBranches = ref([
]);

// Filter functions
const filterOptionOriginBranch = (input: string, option: any) => {
  const label = option.label || '';
  return label.toLowerCase().includes(input.toLowerCase());
};

const filterOptionDestinationBranch = (input: string, option: any) => {
  const label = option.label || '';
  return label.toLowerCase().includes(input.toLowerCase());
};

// Calculate freight function
const calculateFreight = async (values: any) => {
  loading.value = true;
  try {
    // Call the freight calculation API
    const response = await api.get('/v1/calculate/freight/provinces', {
      params: {
        width: Number(values.width),
        height: Number(values.height),
        length: Number(values.length),
        weight: Number(values.weight),
        start_province_id: values.originBranchValue,
        end_province_id: values.destinationBranchValue
      }
    });

    
    // Handle the response
    if (response.data && !response.data.error) {
      const freightData = response.data.data || response.data;
      // Store result and show result card
      freightResult.value = freightData;
      showResult.value = true;
    } else {
      message.error('ບໍ່ສາມາດຄິດໄລ່ຄ່າຂົນສົ່ງໄດ້');
    }
    
  } catch (error: any) {
    // Show error message to user
    const errorMessage = error.response?.data?.message || 'ເກີດຂໍ້ຜິດພາດໃນການຄິດໄລ່ຄ່າຂົນສົ່ງ';
    message.error(errorMessage);
  } finally {
    loading.value = false;
  }
};

// Load province data on mount
onMounted(async () => {
  // Initialize screen size detection
  checkScreenSize();
  window.addEventListener('resize', checkScreenSize);
  
  try {
    // Fetch provinces from API
    const response = await api.get('/v1/listing/provinces');
    if (response.data) {
      // Check if data is directly in response.data or response.data.data
      const provincesList = response.data.data || response.data;
      if (Array.isArray(provincesList)) {
        const provinces = provincesList.map((province: any) => ({
          label: `${province.prefix}-${province.name}`,
          value: province.id
        }));
    
        originBranches.value = provinces;
        destinationBranches.value = provinces;
      } else {
      }
    }
  } catch (error) {
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize);
});
</script>

<style scoped>
/* Custom styling for the freight calculator */
.ant-select {
  border-radius: 8px;
}

.ant-input {
  border-radius: 8px;
}

.ant-btn-primary {
  background-color: #ef4444 !important;
  border-color: #ef4444 !important;
  border-radius: 8px;
}

.ant-btn-primary:hover {
  background-color: #dc2626 !important;
  border-color: #dc2626 !important;
}

.ant-form-item-label > label {
  font-weight: 500;
  color: #374151;
}

.arrow-button {
  /*height: 40px;*/
  margin-top: 6px;
  padding: 0px 16px;
  border-radius: 40%;
}
</style>
