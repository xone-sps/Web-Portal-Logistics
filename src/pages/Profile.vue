<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from "vue";
import { UserOutlined, LoadingOutlined } from "@ant-design/icons-vue";
import { validationRules } from "@/utils/validationRules";
import { notification } from "ant-design-vue";
import type { UserProfile } from "@/types/UserProfile";
import { fetchAddressData } from "@/api/address";
import { fetchUserProfile, updateUserProfile } from "@/api/userProfile";
import dayjs, { type Dayjs } from "dayjs";
import { useUserStore } from "@/stores/useUserStore";
import ProfileSkeleton from "@/components/skeletons/ProfileSkeleton.vue";

const userStore = useUserStore();

const formRef = ref();
const rules = ref(validationRules);

const open = ref(false);
const imageUrl = ref<string | null>(null);
const loading = ref(false);
const pageLoading = ref(true);
const form = ref<Partial<UserProfile & { dob: string | Dayjs | null }>>({
  name: "",
  surname: "",
  tel: "",
  dob: null,
  gender: "male",
  province_id: null as number | null,
  district_id: null as number | null,
  village_id: null as number | null,
  customer_id: "",
  profile_picture: "",
  profile_picture_path: null,
  profile_url: "",
});

const provinces = ref<{ id: number; name: string }[]>([]);
const districts = ref<{ id: number; name: string; province_id: number }[]>([]);
const villages = ref<{ id: number; name: string; district_id: number }[]>([]);

const filteredDistricts = ref<{ id: number; name: string }[]>([]);
const filteredVillages = ref<{ id: number; name: string }[]>([]);

// Flag to prevent watchers from clearing values during initial loading
const isInitialLoading = ref(true);

// Helper function to update filtered locations
const updateLocationFilters = () => {
  // Filter districts based on selected province
  if (form.value.province_id) {
    filteredDistricts.value = districts.value.filter(
      (district) => district.province_id === form.value.province_id
    );
    
    // Update user store with selected province
    const selectedProvince = provinces.value.find(p => p.id === form.value.province_id);
    if (selectedProvince) {
      userStore.setSelectedProvince(selectedProvince);
    }
    
    // Validate that the selected district belongs to the selected province
    if (form.value.district_id) {
      const isValidDistrict = filteredDistricts.value.some(d => d.id === form.value.district_id);
      if (!isValidDistrict) {
        form.value.district_id = null;
        form.value.village_id = null;
      }
    }
    
    // Filter villages based on selected district
    if (form.value.district_id) {
      
      filteredVillages.value = villages.value.filter(
        (village) => village.district_id === form.value.district_id
      );
      
      // Update user store with selected district
      const selectedDistrict = districts.value.find(d => d.id === form.value.district_id);
      if (selectedDistrict) {
        userStore.setSelectedDistrict(selectedDistrict);
      }
      
      // Validate that the selected village belongs to the selected district
      if (form.value.village_id) {
        const isValidVillage = filteredVillages.value.some(v => v.id === form.value.village_id);
        if (!isValidVillage) {
          // Selected village does not belong to selected district, clearing village
          form.value.village_id = null;
        } else {
          // Update user store with selected village
          const selectedVillage = villages.value.find(v => v.id === form.value.village_id);
          if (selectedVillage) {
            userStore.setSelectedVillage(selectedVillage);
          }
        }
      }
    } else {
      filteredVillages.value = [];
    }
  } else {
    filteredDistricts.value = [];
    filteredVillages.value = [];
    form.value.district_id = null;
    form.value.village_id = null;
    userStore.clearLocationSelections();
  }
};

// Load initial data on component mount
const loadUserProfile = async () => {
  try {
    const userProfile = await fetchUserProfile();
    
    form.value = {
      ...userProfile,
      dob: userProfile.dob ? dayjs(userProfile.dob, "YYYY-MM-DD") : null,
      province_id: userProfile.province_id ?? null,
      district_id: userProfile.district_id ?? null, 
      village_id: userProfile.village_id ?? null,
      customer_id: userProfile.customer_id || "",
      profile_url: userProfile.profile_url || "",
      gender: userProfile.gender || "male",
    };
    
    return true;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    
    let errorMessage = "Failed to load user profile data.";
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as any;
      if (axiosError.response?.status === 401) {
        errorMessage = "Authentication failed. Please log in again.";
      } else if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      }
    }
    
    notification.error({
      message: "Error",
      description: errorMessage,
      placement: "topRight",
      duration: 5,
    });
    return false;
  }
};

const loadAddressData = async () => {
  try {
    const addressData = await fetchAddressData();
    
    provinces.value = addressData.provinces;
    districts.value = addressData.districts;
    villages.value = addressData.villages;
    
    return true;
  } catch (error) {
    notification.error({
      message: "Error",
      description: "Failed to load address data.",
      placement: "topRight",
      duration: 5,
    });
    return false;
  }
};

onMounted(async () => {
  pageLoading.value = true;
  
  try {
    // Load data in parallel for better performance
    const [userLoaded, addressLoaded] = await Promise.all([
      loadUserProfile(),
      loadAddressData()
    ]);
    
    // Only update location filters if both data sets loaded successfully
    if (userLoaded && addressLoaded) {
      // Ensure reactive data is fully updated before filtering
      await nextTick();
      
      // Temporarily disable watchers during filtering to prevent interference
      isInitialLoading.value = true;
      
      updateLocationFilters();
      
      // Re-enable watchers after a short delay
      setTimeout(() => {
        isInitialLoading.value = false;
      }, 50);
    }
  } finally {
    // Add a small delay to prevent flashing
    setTimeout(() => {
      pageLoading.value = false;
    }, 500);
  }
});

// Watch for changes in province to filter districts and reset dependent fields
watch(
  () => form.value.province_id,
  () => {
    // Skip clearing values during initial loading
    if (isInitialLoading.value) {
      return;
    }
    
    // Reset district and village when province changes (user-initiated change)
    if (form.value.district_id) {
      form.value.district_id = null;
    }
    if (form.value.village_id) {
      form.value.village_id = null;
    }
    updateLocationFilters();
  }
);

// Watch for changes in district to filter villages and reset village field
watch(
  () => form.value.district_id,
  (newDistrictId) => {
    // Skip clearing values during initial loading
    if (isInitialLoading.value) {
      return;
    }
    
    // Reset village when district changes (user-initiated change)
    if (form.value.village_id && !newDistrictId) {
      form.value.village_id = null;
    }
    updateLocationFilters();
  }
);
const openUploadfile = () => {
  open.value = true;
};

const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith("image/");
  if (!isImage) {
    notification.error({
      message: "Error",
      description: "Please upload a valid image file.",
      placement: "topRight",
      duration: 5,
    });
  }
  return isImage;
};

const handleChange = (info: any) => {
  if (info.file.status === "done") {
    imageUrl.value = URL.createObjectURL(info.file.originFileObj);
    form.value.profile_picture_path = info.file.originFileObj;
    loading.value = false;
  } else if (info.file.status === "uploading") {
    loading.value = true;
  } else if (info.file.status === "error") {
    loading.value = false;
    notification.error({
      message: "Error",
      description: "Failed to upload the image. Please try again.",
      placement: "topRight",
      duration: 5,
    });
  }
};

const filterSelectOption = (input: string, option: any) => {
  return option?.label?.toLowerCase().includes(input.toLowerCase());
};

const removeImage = () => {
  imageUrl.value = null;
  form.value.profile_picture_path = null;
};
// Submit form data
const submitForm = async () => {
  try {
    const formattedForm = {
      ...form.value,
      dob: form.value.dob
        ? (typeof form.value.dob === "string"
            ? form.value.dob
            : form.value.dob.format("YYYY-MM-DD"))
        : null,
    };
    await formRef.value.validate();
    await updateUserProfile(formattedForm); // Update the user profile
    notification.success({
      message: "ສຳເລັດ!",
      description: "ຂໍໍາູນຂອງທ່ານຖືກບັນທຶກສຳເລັດ",
      placement: "topRight", // Show at top right
      duration: 5, // Auto close in 5 seconds
    });
  } catch (error) {
    notification.error({
      message: "ຜິດພາດ!",
      description: "ກະລຸນາກວດຄືນຂໍໍາູນຂອງທ່ານ",
      placement: "topRight", // Show at top right
      duration: 5, // Auto close in 5 seconds
    });
  }
};
</script>

<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Skeleton Loading -->
    <ProfileSkeleton v-if="pageLoading" />

    <!-- Actual Content -->
    <div v-else>
      <!-- Profile Header Section -->
      <div class="flex items-center gap-6 bg-white rounded-lg p-6">
      <!-- Profile Avatar -->
      <a-avatar
        size="large"
        class="bg-gray-300 text-white flex items-center justify-center rounded-full"
      >
        <img :src="form.profile_url ?? undefined" alt="Profile Picture" />
        <UserOutlined v-if="!form.profile_url" class="text-4xl" />
      </a-avatar>

      <!-- Profile Details -->
      <div>
        <h3 class="text-xl font-bold">{{ form.name }} {{ form.surname }}</h3>
        <p class="text-gray-500 text-sm">ລະຫັດ: {{ form.customer_id }}</p>
        <p class="text-gray-500 text-sm">ເບີໂທ: {{ form.tel }}</p>
      </div>

      <!-- Profile Actions -->
      <!-- <div class="ml-auto flex items-center gap-3">
        <a-button
          type="primary"
          danger
          class="!bg-red-500"
          @click="openUploadfile"
          >ອັບໂຫຼດໃໝ່</a-button
        >
        <a-button @click="removeImage">ລົບອອກ</a-button>
      </div> -->
    </div>

    <a-modal v-model:open="open" :footer="null" centered>
      <div class="flex flex-col items-center text-center p-6">
        <a-upload
          name="avatar"
          list-type="picture-card"
          class="avatar-uploader"
          :show-upload-list="false"
          :before-upload="beforeUpload"
          @change="handleChange"
        >
          <img v-if="imageUrl" :src="imageUrl" alt="avatar" />
          <div v-else>
            <loading-outlined v-if="loading"></loading-outlined>
            <div class="ant-upload-text">Upload</div>
          </div>
        </a-upload>
        <a-button
          type="primary"
          block
          class="!mt-6 !bg-red-600 !text-white"
          @click="submitForm"
        >
          Save
        </a-button>
      </div>
    </a-modal>

    <div class="!mx-3">
      <a-form layout="vertical" ref="formRef" :model="form" :rules="rules">
        <!-- Form Section -->
        <a-card class="!mt-2">
          <h3 class="text-lg font-semibold mb-4">ຂໍ້ມູນໂປຣໄຟລ</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Left Column -->
            <div>
              <!-- Sender Name -->
              <a-form-item label="ຊື່" name="userName">
                <a-input v-model:value="form.name" placeholder="ປ້ອນຊື່" />
              </a-form-item>

              <!-- Phone Number -->
              <a-form-item label="ວັນເດືອນປີເກີດ" name="dob">
                <a-date-picker
                  v-model:value="form.dob"
                  placeholder="ເລືອກວັນເດືອນປີເກີດ"
                  class="!mr-3"
                  style="width: 100%"
                  format="DD-MM-YYYY"
                />
              </a-form-item>
            </div>
            <!-- Right Column -->
            <div>
              <!-- Receiver Name -->
              <a-form-item label="ນາມສະກຸນ" name="surname">
                <a-input
                  v-model:value="form.surname"
                  placeholder="ປ້ອນນາມສະກຸນ"
                />
              </a-form-item>
              <a-form-item label="ເລືອກເພດ" name="gender">
                <a-radio-group v-model:value="form.gender">
                  <a-radio value="male">ຊາຍ</a-radio>
                  <a-radio value="female">ຍິງ</a-radio>
                </a-radio-group>
              </a-form-item>
              <!-- Receiver Address -->
              <!-- <a-form-item label="ທີ່ຢູ່ປະຈຸບັນ" name="userAddress">
                <a-input v-model:value="form.userAddress" placeholder="ປ້ອນທີ່ຢູ່"/>
              </a-form-item> -->
            </div>
          </div>
        </a-card>

        <!-- Address Section -->
        <a-card class="!mt-2">
          <h3 class="text-lg font-semibold mb-4">ທີ່ຢູ່</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Province -->
            <a-form-item label="ແຂວງ" name="province_id">
              <a-select
                v-model:value="form.province_id"
                placeholder="ເລືອກແຂວງ"
                class="w-full custom-select"
                showSearch
                :options="provinces.map(province => ({
                  value: province.id,
                  label: province.name,
                }))"
                :filterOption="filterSelectOption"
              />
            </a-form-item>
            <!-- City -->
            <a-form-item label="ເມືອງ" name="district_id">
              <a-select
                v-model:value="form.district_id"
                placeholder="ເລືອກເມືອງ"
                class="w-full custom-select"
                showSearch
                :options="filteredDistricts.map(district => ({
                  value: district.id,
                  label: district.name,
                }))"
                :filterOption="filterSelectOption"
              />
            </a-form-item>

            <!-- Village -->
            <a-form-item label="ບ້ານ" name="village_id">
              <a-select
                v-model:value="form.village_id"
                placeholder="ເລືອກບ້ານ"
                class="w-full custom-select"
                showSearch
                :options="filteredVillages.map((village) => ({
                  value: village.id,
                  label: village.name,
                }))"
                :filterOption="filterSelectOption"
              />
            </a-form-item>
          </div>
        </a-card>

        <!-- Submit Button -->
        <div class="flex justify-end mt-6">
          <a-button
            type="primary"
            class="!bg-red-500 !text-white"
            @click="submitForm"
          >
            ບັນທຶກ
          </a-button>
        </div>
      </a-form>
    </div>
    </div> <!-- End of actual content div -->
  </div>
</template>
<style scoped></style>