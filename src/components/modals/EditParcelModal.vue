<template>
  <a-drawer :open="modelValue" :width="680" placement="right" :closable="false">
    <template #title>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a-avatar size="small" class="!bg-orange-600 text-white font-bold">S</a-avatar>
          <h3 class="text-lg font-semibold">{{ title || "ເພີ່ມຜູ້ຮັບ" }}</h3>
        </div>
        <CloseOutlined class="cursor-pointer" @click="handleCancel" />
      </div>
    </template>

    <!-- Form -->
    <div class="">
      <a-form layout="horizontal" ref="formRef" :model="form" :rules="rules">
        <!-- Receiver Info -->
        <div class="flex items-center gap-3 !mb-2">
          <!-- Avatar -->
          <a-avatar size="small" class="u-receiver text-white font-bold">R</a-avatar>

          <!-- Name and Edit Option -->
          <div class="flex items-center gap-2">
            <h3 class="text-lg font-semibold">ຂໍ້ມູນຜູ້ຮັບ</h3>
          </div>
        </div>
        <a-form-item label="ເບີໂທ" name="receiverPhone">
          <a-input-group compact>
            <!-- Prefix Select -->
            <a-form-item-rest>
              <a-select v-model:value="prefixPhone" style="width: 70px">
                <a-select-option value="020">020</a-select-option>
                <a-select-option value="030">030</a-select-option>
              </a-select>
            </a-form-item-rest>

            <!-- Phone Number Input -->
            <a-input v-model:value="form.receiverPhone" :maxlength="8" style="width: calc(100% - 115px)"
              placeholder="ເບີໂທ" @keydown.enter="searchReceiverByPhone" @input="onPhoneInput" type="number" />

            <!-- Search Button -->
            <a-button type="primary" @click="openSearchModal" class="!bg-blue-500 hover:!bg-blue-600"
              style="width: 45px">
              <SearchOutlined />
            </a-button>
          </a-input-group>
        </a-form-item>

        <a-form-item label="ຊື່" name="receiverName">
          <a-input placeholder="ຊື່ຜູ້ຮັບ" v-model:value="form.receiverName" />
        </a-form-item>
        <a-form-item label="ທີ່ຢູ່ຜູ້ຮັບ" name="receiverAddress">
          <a-input placeholder="ທີ່ຢູ່ຜູ້ຮັບ" v-model:value="form.receiverAddress" />
        </a-form-item>
        <div class="mb-3" v-if="receiverPhone">
          <a-checkbox v-model:checked="isReceiverInfoSaved" name="type">ບັນທຶກຂໍ້້ມູນຜູ້ຮັບ</a-checkbox>
        </div>

        <div class="flex items-center gap-3 !my-6">
          <!-- Avatar -->
          <img :src="box_fill" alt="Open Box Icon" class="w-6 h-6" />
          <!-- Parcel info -->
          <div class="flex items-center">
            <h3 class="text-lg font-semibold">ຂໍ້ມູນພັດສະດຸ</h3>
          </div>
        </div>

        <div class="items-center !mb-2">
          <div class="!py-1">
            <a-form-item label="ປະເພດພັສະດຸ" name="parcelType">
              <a-radio-group v-model:value="form.parcelType" @change="parcelTypeChange">
                <a-radio value="parcel">ພັດສະດຸທົ່ວໄປ</a-radio>
                <a-radio value="envelope">ເອກະສານ</a-radio>
              </a-radio-group>
            </a-form-item>
          </div>
          <!--           if document type-->
          <a-form-item v-if="form.parcelType == 'envelope'" label="ປະເພດເອກະສານ" class="w-full"
            name="documentSizeValue">
            <a-select v-model:value="form.documentSizeValue" :options="documentType"
              :filter-option="filterOptionDocumentSize" placeholder="ເລືອກປະເພດເອກະສານ" allow-clear
              tree-default-expand-all class="w-full custom-select" show-search />
          </a-form-item>
          <div class="">
            <a-form-item label="ບໍລິການເສີມ">
              <div class="flex">
                <div class="pr-6">
                  <a-checkbox v-model:checked="checkCDC" @change="updateShipmentPayType">CDC
                    <p class="text-xs">ເກັບຄ່າຂົນສົ່ງປາຍທາງ</p>
                  </a-checkbox>
                </div>
                <div class="pr-6" v-if="form.parcelType !== 'envelope'">
                  <a-checkbox v-model:checked="checkCOD" @change="updateShipmentPayType">
                    COD
                    <p class="text-xs">ເກັບຄ່າເຄື່ອງປາຍທາງ</p>
                  </a-checkbox>
                </div>
                <div class="pr-6" v-if="form.parcelType !== 'envelope'">
                  <a-checkbox v-model:checked="insuranceValue" @change="insuranceChange">
                    ປະກັນໄພ
                    <p class="text-xs">ຄຸມຄອງພັດສະດຸຂອງທ່ານ</p>
                  </a-checkbox>
                </div>
              </div>
            </a-form-item>
          </div>
        </div>
        <a-form-item label="ລາຄາສິນຄ້າ" name="parcelPrice" v-if="checkCOD">
          <a-input-number placeholder="ລາຄາສິນຄ້າ" type="number" style="width: 100%" :min="0" :max="10000000"
            v-model:value="form.parcelPrice" />
        </a-form-item>
        <div class="flex items-center">
          <!-- Origin Branch Select -->
          <a-form-item label="ສາຂາຕົ້ນທາງ" class="w-full !mr-2" name="originBranchValue">
            <a-select v-model:value="form.originBranchValue" placeholder="ເລືອກສາຂາຕົ້ນທາງ" show-search
              :options="manageOrderStore.originBranches" :filter-option="filterOptionOriginBranch"
              class="w-full custom-select"></a-select>
          </a-form-item>

          <!-- Centered Arrow Icon with Reduced Space -->
          <!--          <div class="justify-center arrow-button px-2">-->
          <!--            <a-avatar size="default" class="custom-avatar !bg-red-500 flex items-center justify-center">-->
          <!--              <ArrowRightOutlined class="text-white text-base"/>-->
          <!--            </a-avatar>-->
          <!--          </div>-->

          <!-- Destination Branch Select -->
          <a-form-item label="ສາຂາປາຍທາງ" class="w-full" name="destinationBranchValue">
            <a-select v-model:value="form.destinationBranchValue" placeholder="ເລືອກສາຂາປາຍທາງ" show-search
              :options="manageOrderStore.destinationBranches" :filter-option="filterOptionDestinationBranch"
              class="w-full custom-select"></a-select>
          </a-form-item>
        </div>
        <div class="!mt-4">
          <div class="flex items-center">
            <a-form-item label="ເລືອກປະເພດພັດສະດຸ" class="w-full !mr-2" name="parcelCategoryValue">
              <div class="relative">
                <a-select v-model:value="form.parcelCategoryValue" placeholder="ເລືອກປະເພດພັດສະດຸ"
                  :filter-option="filterOptionCategory" show-search class="w-full custom-select">
                  <a-select-option v-for="category in manageOrderStore.parcelCategories" :key="category.value"
                    :value="category.value">
                    {{ category.label }}
                  </a-select-option>
                </a-select>
                <!-- Custom display overlay to show category name instead of ID -->
                <div v-if="selectedCategoryName && form.parcelCategoryValue"
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none bg-white px-1 text-gray-800 z-10">
                  {{ selectedCategoryName }}
                </div>
              </div>
            </a-form-item>
          </div>
          <a-form-item label="ກວ້າງ + ສູງ + ຍາວ" name="parcelDimensions" v-if="form.parcelType === 'parcel'">
            <a-input-number placeholder="ກວ້າງ + ສູງ + ຍາວ" :min="0" type="number" :max="10000" style="width: 100%"
              v-model:value="form.parcelDimensions" class="custom-select" />
          </a-form-item>
          <a-form-item label="ນໍ້າໜັກ (kg)" name="weight">
            <a-input-number placeholder="ນໍ້າໜັກ (kg)" type="number" :min="0" :max="1000" style="width: 100%"
              v-model:value="form.weight" @keydown.enter="calculateFreight" @change="calculateFreight" />
          </a-form-item>
          <!-- <a-form-item label="ໝາຍເຫດ:">
                   <a-input placeholder="ໝາຍເຫດ" v-model:value="form.remark" />
          </a-form-item> -->
          <div class="" v-if="preview.freight">
            <p class="text-red-600 font-bold text-2xl">
              ຄ່າຂົນສົ່ງ: {{ preview.freight.toLocaleString() || "-" }} LAK
            </p>
          </div>
        </div>
      </a-form>
    </div>
    <!-- Footer -->
    <template #footer>
      <div class="flex justify-end gap-3">
        <a-button @click="handleCancel" type="primary" class="w-full !bg-orange-600 ">ຍົກເລີກ</a-button>
        <a-button type="primary" class="export-button w-full !bg-red-600 !text-white"
          @click="submitOrder">ແກ້ໄຂບິນ</a-button>
      </div>
    </template>

    <ModalSearchCustomer :isModalOpen="isSearchModalOpen" @close="isSearchModalOpen = false"
      @selectReceiver="handleReceiverSelect" :selectedReceiverPhoneNumber="receiverPhone"
      :selectedReceiverAddress="form.receiverAddress" />
  </a-drawer>
</template>

<script setup lang="ts">
import { CloseOutlined, SearchOutlined } from "@ant-design/icons-vue";
import { computed, onMounted, ref, watch } from "vue";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { notification } from "ant-design-vue";
import { validationRules } from "@/utils/validationRules";
import ModalSearchCustomer from "@/components/modals/ModalSearchCustomer.vue";
import box_fill from "@/assets/icons/box-fill.svg";
import { debounce } from "lodash";

// Props definition
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    default: "",
  },
  editData: {
    type: [String, Object],
    default: () => null,
  },
});

// Emits definition
const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  "confirm": [data: any];
  "update": [];
}>();

// Store initialization
const manageOrderStore = useManageOrderStore();

// Form refs and reactive data
const formRef = ref<any>(null);
const rules = ref(validationRules);
const checkCOD = ref(false);
const checkCDC = ref(false);
const insuranceValue = ref(false);
const isReceiverInfoSaved = ref(false);
const prefixPhone = ref<string>("020");
const isSearchModalOpen = ref(false);
const receiverPhone = ref<string>("");
const preOrderParcelId = ref<number | null>(null);
const preOrderId = ref<string | null>(null);

// Form state
interface ParcelForm {
  parcelPrice: string;
  weight: string;
  parcelDimensions: string;
  insurancePrice: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  senderName: string;
  senderPhoneNumber: string;
  recipientProvince: string;
  recipientDistrict: string;
  senderProvince: string;
  senderDistrict: string;
  senderAddress: string;
  destinationBranchValue: string | null;
  originBranchValue: string | null;
  parcelCategoryValue: number | null;
  parcelType: string;
  courierService: string;
  remark: string;
  shipmentPayType: string;
  documentSizeValue: string | null;
  freight: number | 12000;
}

const form = ref<ParcelForm>({
  parcelPrice: "",
  weight: "",
  parcelDimensions: "",
  insurancePrice: "",
  receiverName: "",
  receiverPhone: "",
  receiverAddress: "",
  senderName: "",
  senderPhoneNumber: "",
  recipientProvince: "",
  recipientDistrict: "",
  senderProvince: "",
  senderDistrict: "",
  senderAddress: "",
  originBranchValue: "",
  destinationBranchValue: "",
  parcelCategoryValue: null,
  parcelType: "parcel",
  courierService: "",
  remark: "",
  shipmentPayType: "origin_freight_fees",
  documentSizeValue: null,
  freight: 12000, // Default value
});

// Single watcher for props.editData

const documentType = ref([
  { value: "A3", label: "A3" },
  { value: "A4", label: "A4" },
  { value: "A5", label: "A5" },
]);
const preview = ref<{
  freight: number | 12000;
}>({
  freight: 12000, // Default value
});

// Computed property to get category name
const selectedCategoryName = computed(() => {
  if (!form.value.parcelCategoryValue) return '';

  // Fallback method if getCategoryNameById is not available
  if (typeof manageOrderStore.getCategoryNameById === 'function') {
    try {
      return manageOrderStore.getCategoryNameById(form.value.parcelCategoryValue);
    } catch (error) {
      console.warn('Error getting category name:', error);
    }
  }

  // Fallback: find the category manually from the store
  const category = manageOrderStore.parcelCategories.find((cat: any) =>
    cat.value?.toString() === form.value.parcelCategoryValue?.toString()
  );
  return category?.label || `Category ${form.value.parcelCategoryValue}`;
});

const filterOptionDocumentSize = (input: string, option: any) => {
  return option.label.toLowerCase().includes(input.toLowerCase());
};
const filterOptionOriginBranch = (input: string, option: any) => {
  // Filter by branch name (label), not ID (value)
  const label = option.label || '';
  return label.toLowerCase().includes(input.toLowerCase());
};
const filterOptionDestinationBranch = (input: string, option: any) => {
  // Filter by branch name (label), not ID (value)
  const label = option.label || '';
  return label.toLowerCase().includes(input.toLowerCase());
};
const filterOptionCategory = (input: string, option: any) => {
  // Filter by category name (label), not ID (value)
  const label = option.label || '';
  return label.toLowerCase().includes(input.toLowerCase());
};

const handleCancel = () => {
  form.value = {
    parcelPrice: "",
    weight: "",
    parcelDimensions: "",
    insurancePrice: "",
    receiverName: "",
    receiverPhone: "",
    receiverAddress: "",
    senderName: "",
    senderPhoneNumber: "",
    recipientProvince: "",
    recipientDistrict: "",
    senderProvince: "",
    senderDistrict: "",
    senderAddress: "",
    originBranchValue: "",
    destinationBranchValue: "",
    parcelCategoryValue: null,
    parcelType: "parcel",
    courierService: "",
    shipmentPayType: "origin_freight_fees",
    documentSizeValue: null,
    freight: 12000,
    remark: "",
  };
  receiverPhone.value = "";
  prefixPhone.value = "020";
  isSearchModalOpen.value = false;
  emit("update:modelValue", false);
};

const parcelTypeChange = (value: any) => {
  if (value.target.value) {
    form.value.parcelType = value.target.value;
    form.value.documentSizeValue = null;
  } else {
    form.value.parcelType = "parcel";
  }
};
const onPhoneInput = (e: Event) => {
  const input = e.target as HTMLInputElement;
  form.value.receiverPhone = input.value.replace(/\D/g, "");

  if (form.value.receiverPhone.length === 8) {
    searchReceiverByPhone();
  }
};

const openSearchModal = () => {
  receiverPhone.value = form.value.receiverPhone;
  isSearchModalOpen.value = true;
};

const handleReceiverSelect = (receiverData: any) => {
  form.value.receiverName = receiverData.receiverName;
  form.value.receiverPhone = receiverData.receiverPhone;
  form.value.receiverAddress = receiverData.receiverAddress;

  if (receiverData.originBranchId) {
    form.value.originBranchValue = receiverData.originBranchId.toString();
  }
  if (receiverData.destinationBranchId) {
    form.value.destinationBranchValue = receiverData.destinationBranchId.toString();
  }

  isSearchModalOpen.value = false;

  notification.success({
    message: "ສຳເລັດ!",
    description: "ໄດ້ເລືອກຂໍ້ມູນຜູ້ຮັບແລ້ວ",
    placement: "topRight",
    duration: 2,
  });
};

const searchReceiverByPhone = debounce(async () => {
  if (form.value.receiverPhone && form.value.receiverPhone.length >= 8) {
    try {
      const fullPhoneNumber = form.value.receiverPhone;
      const response = await manageOrderStore.searchReceiverByPhone(fullPhoneNumber);

      if (response && response.length > 0) {
        const latestOrder = response[0];

        if (latestOrder.receiver_customer) {
          form.value.receiverName = latestOrder.receiver_customer.name || "";
          form.value.receiverAddress = latestOrder.receiver_customer.location || "";
        }

        if (latestOrder.start_branch) {
          form.value.originBranchValue = latestOrder.start_branch.id.toString();
        }
        if (latestOrder.end_branch) {
          form.value.destinationBranchValue = latestOrder.end_branch.id.toString();
        }

        notification.success({
          message: "ພົບຂໍ້ມູນ!",
          description: "ໄດ້ເຕີມຂໍ້ມູນຜູ້ຮັບແລະບໍລິການທີ່ໃຊ້ຄັ້ງລ່າສຸດແລ້ວ",
          placement: "topRight",
          duration: 2,
        });
      }
    } catch (error) {
      console.error("Error searching receiver:", error);
    }
  }
}, 500);
// shipment type
const updateShipmentPayType = () => {
  if (checkCDC.value && checkCOD.value) {
    form.value.shipmentPayType = "destination_freight_fees_cod";
  } else if (!checkCDC.value && !checkCOD.value) {
    form.value.shipmentPayType = "origin_freight_fees";
  } else if (checkCDC.value) {
    form.value.shipmentPayType = "destination_freight_fees";
  } else if (checkCOD.value) {
    form.value.parcelPrice = form.value.parcelPrice
      ? ""
      : form.value.parcelPrice;
    form.value.shipmentPayType = "origin_freight_fees_cod";
  }
};
// insurance type
const insuranceChange = (e: any) => {
  insuranceValue.value = e.target.checked; // Update checkbox state
};
const calculateFreight = debounce(async () => {
  if (form.value.weight && form.value.originBranchValue && form.value.destinationBranchValue) {
    try {
      const payload = {
        weight: String(form.value.weight || 0),
        dimensionLength: String(form.value.parcelDimensions || ""),
        parcelSize: form.value.documentSizeValue || undefined,
        startBranchId: String(form.value.originBranchValue || ""),
        endBranchId: String(form.value.destinationBranchValue || ""),
        calculateType: form.value.parcelType === "envelope" ? "document" : "parcel",
        shipmentPayType: form.value.shipmentPayType || "origin_freight_fees",
      };
      const result = await manageOrderStore.calculateFreight(payload);
      form.value.freight = result.freight;
      preview.value.freight = result.freight;
    } catch (error: any) {
      console.error("Error calculating freight:", error);
      // Don't show error notification for freight calculation
    }
  }
}, 300);
// This function is no longer needed - freight calculation is now handled by calculateFreight function

const submitOrder = async () => {
  try {
    await formRef.value.validate();
    const _parcels = [
      {
        id: preOrderParcelId.value, // Use ID for update, null for new
        name: "",
        size: form.value.documentSizeValue || null,
        category_id: form.value.parcelCategoryValue,
        dimension_length: parseFloat(form.value.parcelDimensions) || 1,
        weight: parseFloat(form.value.weight) || 1,
        price: form.value.parcelPrice ? parseFloat(form.value.parcelPrice) : 1,
        insurance_price: form.value.insurancePrice ? parseFloat(form.value.insurancePrice) : null,
        freight: form.value.freight || 1,
      },
    ];
    const orderData = {
      id: preOrderId.value,
      shipment_id: typeof props.editData === 'string' ? props.editData : (props.editData?.shipment_id || props.editData?.shipment_number || ''),
      sender_branch_id: 1,
      receive_branch_id: 2,
      receiver: {
        full_name: form.value.receiverName,
        phone_number: form.value.receiverPhone,
        location: form.value.receiverAddress,
      },
      payment_gateway: "BCEL_ONE",
      shipment_pay_type: form.value.shipmentPayType,
      shipment_type: "express",
      parcel_type: form.value.parcelType,
      pieces: 1,
      // remark: form.value.remark || "",
      parcels: _parcels,
    };
    await manageOrderStore.updateOrder(orderData);
    notification.success({
      message: "ສຳເລັດ!",
      description: "ອັບເດດບິນສຳເລັດ!",
      duration: 2,
    });
    await manageOrderStore.get
    emit('update'); // Notify parent to refresh
    emit("update:modelValue", false); // Close modal 
  } catch (error: any) {
    if (error.response?.data) {
      // Extract message from response
      const errorMessage = error.response.data.message || "ກະລຸນາຕື່ມຂໍ້ມູນ";
      // Extract validation errors
      const validationErrors = Object.values(error.response.data.errors || {})
        .flat()
        .filter((err) => err !== errorMessage) // ✅ Filter out duplicate messages
        .join(", ");
      const fullErrorMessage = validationErrors
        ? `${errorMessage}: ${validationErrors}`
        : errorMessage;
      notification.error({
        message: "ຜິດພາດ!",
        description: fullErrorMessage,
        placement: "topRight",
        duration: 5, // Auto close in 5 seconds
      });
    } else {
      // Fallback message if no response is available
      notification.error({
        message: "ຜິດພາດ!",
        description: "ກະລຸນາຕື່ມຂໍ້ມູນຂອງທ່ານ",
        placement: "topRight",
        duration: 5,
      });
    }
  }
};

// Watch for shipment number changes and fetch details
watch(
  () => props.editData,
  async (newValue) => {
    if (!newValue) return;

    const shipmentId = typeof newValue === 'string' ? newValue : newValue?.shipment_number || newValue?.shipment_id;
    if (shipmentId) {
      try {
        // Ensure branches are loaded before fetching preorder detail
        if (manageOrderStore.originBranches.length === 0 || manageOrderStore.destinationBranches.length === 0) {
          await Promise.all([
            manageOrderStore.fetchFilterBranch(),
            manageOrderStore.fetchOriginBranch(),
            manageOrderStore.fetchParcelCategory()
          ]);
        }

        const data = await manageOrderStore.fetchPreOrderDetail(shipmentId);
        if (data) {
          // Convert branch IDs to strings to match the options values
          const originBranchId = data.start_branch?.id?.toString() || "";
          const destinationBranchId = data.end_branch?.id?.toString() || "";
          preOrderParcelId.value = data.parcel_in_shipments?.[0]?.parcel?.id || null;
          preOrderId.value = data.id || null;
          preview.value.freight = data.total_freight;


          // Branch values will be validated by the select components

          // Update form with fetched data
          form.value = {
            ...form.value,
            // Map the response data to form fields
            parcelPrice: data.parcel_in_shipments?.[0]?.parcel?.price?.toString() || "",
            weight: data.parcel_in_shipments?.[0]?.parcel?.weight?.toString() || "",
            parcelDimensions: data.parcel_in_shipments?.[0]?.parcel?.dimension_length?.toString() || "",
            // insurancePrice: data.total_insurance_price?.toString() || "",
            receiverName: data.receiver_customer?.name || "",
            receiverPhone: data.receiver_customer?.tel || "",
            senderName: data.sender_customer?.name || "",
            senderPhoneNumber: data.sender_customer?.tel || "",
            recipientProvince: data.receiver_customer?.village?.district?.province?.name || "",
            recipientDistrict: data.receiver_customer?.village?.district?.name || "",
            receiverAddress: data.optional_metas?.shipment_address?.location || "",
            senderProvince: data.sender_customer?.village?.district?.province?.name || "",
            senderDistrict: data.sender_customer?.village?.district?.name || "",
            senderAddress: data.sender_customer?.village?.name || "",
            parcelCategoryValue: data.parcel_in_shipments?.[0]?.parcel?.parcel_category?.id || null,
            parcelType: data.parcel_in_shipments?.[0]?.parcel?.parcel_type || "parcel",
            courierService: data.shipment_type || "",
            documentSizeValue: data.parcel_in_shipments?.[0]?.parcel?.size || null,
            originBranchValue: originBranchId,
            destinationBranchValue: destinationBranchId,
            shipmentPayType: data.shipment_pay_type || "origin_freight_fees",
            remark: data.remark || "",
          };
          // Set checkbox states based on response
          checkCDC.value = data.shipment_pay_type?.includes('destination_freight_fees') || false;
          checkCOD.value = data.shipment_pay_type?.includes('cod') || false;
          // insuranceValue.value = !!data.total_insurance_price;
        }
      } catch (error) {
        console.error("Error fetching preorder detail:", error);
        // Error is already handled by the store with notification
      }
    }
    console.log("Form values after update:", form.value);
  },

  { immediate: true }
);

// Removed unused computed properties for branch selection

// Fetch data only when drawer opens
watch(
  () => props.modelValue,
  async (isOpen) => {
    if (isOpen) {
      await Promise.all([
        manageOrderStore.fetchFilterBranch(),
        manageOrderStore.fetchOriginBranch(),
        manageOrderStore.fetchParcelCategory()
      ]);
    }
  },
  { immediate: false }
);

</script>

<style scoped>
.custom-drawer .ant-drawer .ant-drawer-footer {
  border-top: none;
}
</style>