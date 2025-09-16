<template>
  <a-drawer
      :open="modelValue"
      :width="700"
      placement="right"
      :closable="false"
  >
    <template #title>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a-avatar size="small" class="!bg-orange-600 text-white font-bold">R</a-avatar>
          <h3 class="text-lg font-semibold">{{ title || 'ເພີ່ມຜູ້ຮັບ' }}</h3>
        </div>
        <CloseOutlined class="cursor-pointer" @click="handleCancel" />
      </div>
    </template>

    <!-- Form -->
    <div class="p-6">
      <a-form layout="vertical" ref="formRef" :model="form" :rules="rules">
        <!-- Name and Phone Combined -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Recipient Name -->
          <a-form-item label="ຊື່" name="receiverName">
            <a-input v-model:value="form.receiverName" placeholder="ປ້ອນຊື່" />
          </a-form-item>

          <!-- Phone Number -->
          <a-form-item label="ເບີໂທ" name="receiverPhone">
            <a-input-group compact>
              <a-form-item-rest>
                <a-select v-model:value="form.phonePrefix" style="width: 80px">
                  <a-select-option value="020">020</a-select-option>
                  <a-select-option value="030">030</a-select-option>
                </a-select>
              </a-form-item-rest>
              <a-input
                  v-model:value="form.receiverPhone"
                  style="width: calc(100% - 80px)"
                  placeholder="ເບີໂທ"
              />
            </a-input-group>
          </a-form-item>
        </div>

        <!-- Location -->
        <div class="grid grid-cols-3 gap-4">
          <a-form-item label="ແຂວງ" name="province">
            <a-select 
              v-model:value="form.province" 
              placeholder="ເລືອກແຂວງ" 
              class="custom-select"
              show-search
              :filter-option="filterOptionProvince"
              @change="onProvinceChange"
            >
              <a-select-option 
                v-for="province in manageOrderStore.provinces" 
                :key="province.id"
                :value="province.id.toString()"
              >
                {{ province.name }}
              </a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="ເມືອງ" name="city">
            <a-select 
              v-model:value="form.city" 
              placeholder="ເລືອກເມືອງ" 
              class="custom-select"
              show-search
              :filter-option="filterOptionDistrict"
              :disabled="!form.province"
              @change="onDistrictChange"
            >
              <a-select-option 
                v-for="district in filteredDistricts" 
                :key="district.id"
                :value="district.id.toString()"
              >
                {{ district.name }}
              </a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="ບ້ານ" name="village">
            <a-select 
              v-model:value="form.village" 
              placeholder="ເລືອກບ້ານ" 
              class="custom-select"
              show-search
              :filter-option="filterOptionVillage"
              :disabled="!form.city"
            >
              <a-select-option 
                v-for="village in filteredVillages" 
                :key="village.id"
                :value="village.id.toString()"
              >
                {{ village.name }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </div>

        <!-- Branch Selection -->
        <a-form-item label="ເລືອກສາຂາຂົນສົ່ງ" name="branch">
          <a-select 
            v-model:value="form.branch" 
            placeholder="ເລືອກສາຂາ" 
            class="custom-select"
            show-search
            :filter-option="filterOptionBranch"
          >
            <a-select-option 
              v-for="branch in manageOrderStore.originBranches" 
              :key="branch.value"
              :value="branch.value.toString()"
            >
              {{ branch.label }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <!-- Option to Save as Default -->
        <!-- <a-form-item>
          <div class="flex justify-between items-center">
            <span class="text-gray-500">ເລືອກການປ້ອນຂໍ້ມູນແບບອັດຕະໂນມັດ</span>
            <a-switch v-model:checked="form.saveAsDefault" />
          </div>
        </a-form-item> -->
      </a-form>
      <!-- Detail -->
      <!-- <a-form-item name="detail">
        <a-textarea
            v-model:value="form.detail"
            placeholder="ຕົວຢ່າງ: ຮຸ່ງອາລຸນ 020 5555 5555 ນະຄອນຫຼວງວຽງຈັນ ຈັນທະບູລີ ສີສະຫວາດ ຮຸ່ງອາລຸນສາຂາສີສະຫວາດ"
            :auto-size="{ minRows: 2, maxRows: 5 }"
        />
      </a-form-item> -->

      <!-- Error Message -->
      <div v-if="errorMessage" class="text-red-500 mt-2">
        {{ errorMessage }}
      </div>
    </div>

    <!-- Footer -->
    <template #footer class="custom-drawer">
      <div class="flex justify-end gap-3 px-4">
        <a-button @click="handleCancel" class="w-full">ຍົກເລີກ</a-button>
        <a-button type="primary" class="!bg-red-500 w-full" @click="submitForm">{{ button }}</a-button>
      </div>
    </template>
  </a-drawer>
</template>

<script setup lang="ts">
import { CloseOutlined } from '@ant-design/icons-vue';
import { ref, watch, onMounted, computed } from "vue";
import { validationRules } from "@/utils/validationRules";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import type { CreateReceiverPayload } from "@/stores/address/receiverStore";
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  button: {
    type: String,
    default: 'ບັນທຶກ'
  },
  editingData: {
    type: Object,
    default: null
  }
});

const manageOrderStore = useManageOrderStore();
const formRef = ref();
const rules = ref(validationRules);
const emit = defineEmits(['update:modelValue', 'confirm', 'close']);

const form = ref({
  receiverName: '',
  phonePrefix: '020',
  receiverPhone: '',
  province: '',
  city: '',
  village: '',
  branch: '',
  detail: '',
  saveAsDefault: false,
});

const errorMessage = ref<string | null>(null);

// Computed properties for filtered data
const filteredDistricts = computed(() => {
  if (!form.value.province) return [];
  return manageOrderStore.districts.filter((district: any) => 
    district.province_id?.toString() === form.value.province
  );
});

const filteredVillages = computed(() => {
  if (!form.value.city) return [];
  return manageOrderStore.villages.filter((village: any) => 
    village.district_id?.toString() === form.value.city
  );
});

// Filter functions for search
const filterOptionProvince = (input: string, option: any) => {
  const province = manageOrderStore.provinces.find(p => p.id.toString() === option.value);
  return province?.name?.toLowerCase().includes(input.toLowerCase()) || false;
};

const filterOptionDistrict = (input: string, option: any) => {
  const district = filteredDistricts.value.find(d => d.id.toString() === option.value);
  return district?.name?.toLowerCase().includes(input.toLowerCase()) || false;
};

const filterOptionVillage = (input: string, option: any) => {
  const village = filteredVillages.value.find(v => v.id.toString() === option.value);
  return village?.name?.toLowerCase().includes(input.toLowerCase()) || false;
};

const filterOptionBranch = (input: string, option: any) => {
  const branch = manageOrderStore.originBranches.find(b => b.value.toString() === option.value);
  return branch?.label?.toLowerCase().includes(input.toLowerCase()) || false;
};

// Change handlers for cascading dropdowns
const onProvinceChange = () => {
  // Reset dependent dropdowns
  form.value.city = '';
  form.value.village = '';
  
  // The filtered computed properties will automatically update
  // No need to fetch if data is already in store
};

const onDistrictChange = () => {
  // Reset dependent dropdown
  form.value.village = '';
  
  // The filtered computed properties will automatically update
  // No need to fetch if data is already in store
};

// Define resetForm function first
const resetForm = () => {
  form.value = {
    receiverName: '',
    phonePrefix: '020',
    receiverPhone: '',
    province: '',
    city: '',
    village: '',
    branch: '',
    detail: '',
    saveAsDefault: false,
  };
  errorMessage.value = null;
};

// Watch for editing data changes
watch(
  () => props.editingData,
  async (newData) => {
    if (newData) {
      // For the actual API structure, we need to extract from nested branch data
      const provinceId = newData.branch?.village?.district?.province?.id?.toString() || '';
      const districtId = newData.branch?.village?.district?.id?.toString() || '';
      const villageId = newData.branch?.village?.id?.toString() || '';
      
      // Populate form with editing data
      form.value = {
        receiverName: newData.customer_name || '',
        phonePrefix: '020', // Extract from phone if needed
        receiverPhone: newData.customer_phone || '',
        province: provinceId,
        city: districtId,
        village: villageId,
        branch: newData.branch_id?.toString() || '',
        detail: newData.detail || '',
        saveAsDefault: newData.is_default || newData.is_current === 1 || false,
      };
      
      // Province, district, and village data should already be available in the store
      // No need to fetch as they are already loaded
    } else {
      // Reset form for new entry
      resetForm();
    }
  },
  { immediate: true }
);

const handleCancel = () => {
  resetForm();
  emit('close');
  emit('update:modelValue', false);
};

const submitForm = async () => {
  try {
    await formRef.value.validate();
    
    // Prepare the payload for API
    const payload: CreateReceiverPayload = {
      customer_name: form.value.receiverName,
      customer_phone: `${form.value.phonePrefix}${form.value.receiverPhone}`,
      customer_location: form.value.detail,
      branch_id: parseInt(form.value.branch),
      province_id: parseInt(form.value.province),
      district_id: parseInt(form.value.city),
      village_id: parseInt(form.value.village),
      detail: form.value.detail,
      is_default: form.value.saveAsDefault,
    };

    emit('confirm', payload);
    resetForm();
  } catch (error) {
    console.error("Form validation error:", error);
    errorMessage.value = "ກະລຸນາກວດຄືນຂໍ້ມູນຂອງທ່ານ";
  }
};

// Load initial data
onMounted(async () => {
  try {
    await Promise.all([
      manageOrderStore.fetchOriginBranch(),
      manageOrderStore.fetchFilterBranch(),
    ]);
  } catch (error) {
    console.error("Error loading initial data:", error);
  }
});
</script>

<style scoped>
.custom-drawer .ant-drawer .ant-drawer-footer {
  border-top: none;
}
</style>
