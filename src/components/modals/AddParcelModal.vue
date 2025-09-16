<template>
<div>
  <a-drawer
    :open="modelValue"
    :width="680"
    placement="right"
    :closable="false"
  >
    <template #title>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a-avatar size="small" class="!bg-orange-600 text-white font-bold"
            >S</a-avatar
          >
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
          <a-avatar size="small" class="u-receiver text-white font-bold"
            >R</a-avatar
          >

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
            <a-input
              v-model:value="form.receiverPhone"
              :maxlength="8"
              style="width: calc(100% - 115px)"
              placeholder="ເບີໂທ"
              @keydown.enter="searchReceiverByPhone"
              type="number"
            />
            
            <!-- Search Button -->
            <a-button 
              type="primary" 
              @click="openSearchModal"
              class="!bg-blue-500 hover:!bg-blue-600"
              style="width: 45px"
            >
              <SearchOutlined />
            </a-button>
          </a-input-group>
        </a-form-item>

        <a-form-item label="ຊື່" name="receiverName">
          <a-input
            placeholder="ຊື່ຜູ້ຮັບ"
            v-model:value="form.receiverName"
          />
        </a-form-item>
        <a-form-item label="ທີ່ຢູ່ຜູ້ຮັບ" name="receiverAddress">
          <a-input
            placeholder="ທີ່ຢູ່ຜູ້ຮັບ"
            v-model:value="form.receiverAddress"
          />
        </a-form-item>
        <div class="mb-3">
          <a-checkbox v-model:checked="isReceiverInfoSaved" name="type"
            >ບັນທຶກຂໍ້້ມູນຜູ້ຮັບ</a-checkbox
          >
        </div>

           <div class="flex items-center">
          <!-- Origin Branch Select -->
          <a-form-item
            label="ສາຂາຕົ້ນທາງ"
            class="w-full !mr-2"
            name="originBranchValue"
          >
            <a-select
              v-model:value="form.originBranchValue"
              placeholder="ເລືອກສາຂາຕົ້ນທາງ"
              show-search
              :options="manageOrderStore.originBranches"
              :filter-option="filterOptionOriginBranch"
              class="w-full custom-select"
            ></a-select>
          </a-form-item>

          <!-- Centered Arrow Icon with Reduced Space -->
          <!--          <div class="justify-center arrow-button px-2">-->
          <!--            <a-avatar size="default" class="custom-avatar !bg-red-500 flex items-center justify-center">-->
          <!--              <ArrowRightOutlined class="text-white text-base"/>-->
          <!--            </a-avatar>-->
          <!--          </div>-->

          <!-- Destination Branch Select -->
          <a-form-item
            label="ສາຂາປາຍທາງ"
            class="w-full"
            name="destinationBranchValue"
          >
            <a-select
              v-model:value="form.destinationBranchValue"
              placeholder="ເລືອກສາຂາປາຍທາງ"
              show-search
              :options="manageOrderStore.destinationBranches"
              :filter-option="filterOptionDestinationBranch"
              class="w-full custom-select"
            ></a-select>
          </a-form-item>
        </div>

        <div class="flex items-center gap-3 !my-2">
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
              <a-radio-group
                v-model:value="form.parcelType"
                @change="parcelTypeChange"
              >
                <a-radio value="parcel">ພັດສະດຸທົ່ວໄປ</a-radio>
                <a-radio value="envelope">ເອກະສານ</a-radio>
              </a-radio-group>
            </a-form-item>
          </div>
          <!--           if document type-->
          <a-form-item
            v-if="form.parcelType == 'envelope'"
            label="ປະເພດເອກະສານ"
            class="w-full"
            name="documentSizeValue"
          >
            <a-select
              v-model:value="form.documentSizeValue"
              :options="documentType"
              :filter-option="filterOptionDocumentSize"
              placeholder="ເລືອກປະເພດເອກະສານ"
              allow-clear
              tree-default-expand-all
              class="w-full custom-select"
              show-search
            />
          </a-form-item>
          <div class="">
            <a-form-item label="ບໍລິການເສີມ">
              <div class="flex">
                <div class="pr-6">
                  <a-checkbox
                    v-model:checked="checkCDC"
                    @change="updateShipmentPayType"
                    >CDC
                    <p class="text-xs">ເກັບຄ່າຂົນສົ່ງປາຍທາງ</p>
                  </a-checkbox>
                </div>
                <div class="pr-6" v-if="form.parcelType !== 'envelope'">
                  <a-checkbox
                    v-model:checked="checkCOD"
                    @change="updateShipmentPayType"
                  >
                    COD
                    <p class="text-xs">ເກັບຄ່າເຄື່ອງປາຍທາງ</p>
                  </a-checkbox>
                </div>
                <div class="pr-6" v-if="form.parcelType !== 'envelope'">
                  <a-checkbox
                    v-model:checked="insuranceValue"
                    @change="insuranceChange"
                  >
                    ປະກັນໄພ
                    <p class="text-xs">ຄຸມຄອງພັດສະດຸຂອງທ່ານ</p>
                  </a-checkbox>
                </div>
              </div>
            </a-form-item>
          </div>
        </div>
        <a-form-item label="ລາຄາສິນຄ້າ" name="parcelPrice" v-if="checkCOD">
          <a-input-number
            placeholder="ລາຄາສິນຄ້າ"
            type="number"
            style="width: 100%"
            :min="0"
            :max="10000000"
            v-model:value="form.parcelPrice"
          />
        </a-form-item>
     
        <div class="!mt-4">
          <div class="flex items-center">
            <a-form-item
              label="ເລືອກປະເພດພັດສະດຸ"
              class="w-full !mr-2"
              name="parcelCategoryValue"
            >
              <a-select
                v-model:value="form.parcelCategoryValue"
                placeholder="ເລືອກປະເພດພັດສະດຸ"
                :options="manageOrderStore.parcelCategories"
                :filter-option="filterOptionCategory"
                show-search
                class="w-full custom-select"
              ></a-select>
            </a-form-item>
          </div>
          <a-form-item label="ກວ້າງ + ສູງ + ຍາວ" name="parcelDimensions">
            <a-input-number
              placeholder="ກວ້າງ + ສູງ + ຍາວ"
              :min="0"
              type="number"
              :max="10000"
              style="width: 100%"
              v-model:value="form.parcelDimensions"
              class="custom-select"
            />
          </a-form-item>
          <a-form-item label="ນໍ້າໜັກ (kg)" name="weight">
            <a-input-number
              placeholder="ນໍ້າໜັກ (kg)"
              type="number"
              :min="0"
              :max="1000"
              style="width: 100%"
              v-model:value="form.weight"
              @keydown.enter="calculateFreight"
              @change="calculateFreight"
            />
          </a-form-item>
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
        <a-button
          @click="handleCancel"
          type="primary"
          class="w-full !bg-orange-600"
          >ຍົກເລີກ</a-button
        >
        <a-button
          @click="resetForm"
          type="primary"
          class="!bg-orange-400 w-full text-white"
          >ເຄຍຂໍ້ມູນ</a-button
        >
        <a-button
          type="primary"
          class="export-button w-full !bg-red-600 !text-white"
          @click="submitOrder"
          >ເພີ່ມບິນ</a-button
        >
      </div>
    </template>
    <!--Notify Success Orders-->
    <!--    <a-modal v-model:open="isModalOpen" :footer="null" title="ສ້າງບິນຂົນສົ່ງລ່ວງໜ້າ" centered :maskClosable="false"-->
    <!--             :closable="true">-->
    <!--      <div class="divider"></div>-->
    <!--      <div class="p-2">-->
    <!--        <div class="flex flex-col items-center text-center p-6">-->
    <!--          <CheckCircleOutlined class="!text-green-600 text-5xl !mb-4"/>-->
    <!--          <div class="flex items-center">-->
    <!--            &lt;!&ndash; Origin Branch Select &ndash;&gt;-->

    <!--            <p class="text-gray-500 text-sm"> {{ selectedOriginBranch?.label || '-' }}</p>-->
    <!--            &lt;!&ndash; Centered Arrow Icon with Reduced Space &ndash;&gt;-->
    <!--            <div class="flex justify-center arrow-button">-->
    <!--              <a-avatar size="default" class="custom-avatar !bg-red-500 flex items-center justify-center">-->
    <!--                <ArrowRightOutlined class="text-white text-base"/>-->
    <!--              </a-avatar>-->
    <!--            </div>-->

    <!--            &lt;!&ndash; Destination Branch Select &ndash;&gt;-->
    <!--            <p class="text-gray-500 text-sm"> {{ selectedDestinationBranch?.label || '-' }}</p>-->
    <!--          </div>-->
    <!--          <div class="text-center">-->
    <!--            <p class="text-gray-500 text-sm !my-2">ຄ່າຂົນສົ່ງ</p>-->
    <!--            <p class="text-red-600 font-bold text-2xl">{{ preview.freight.toLocaleString() || '-' }} LAK</p>-->
    <!--          </div>-->

    <!--          <div class="dashed-line"></div>-->
    <!--          <div class="space-y-2 flex justify-between">-->
    <!--            <p>COD: </p>-->
    <!--            <p class="mt-2 text-gray-700">0 %</p>-->
    <!--          </div>-->

    <!--          &lt;!&ndash; Receive Date &ndash;&gt;-->
    <!--          <div class="mt-4 space-y-2 flex justify-between rounded-lg bg-gray-100">-->
    <!--            <WarningOutlined class="text-center p-3"/>-->
    <!--            <p class="p-3 text-gray-500 text-center">ທ່ານຈະໄດ້ຮັບເຄື່ອງພາຍໃນ</p>-->
    <!--            <div class="p-3 font-semibold text-center">-->
    <!--              2-5 ວັນ-->
    <!--            </div>-->
    <!--          </div>-->
    <!--        </div>-->
    <!--        <a-button-->
    <!--            type="primary"-->
    <!--            block-->
    <!--            class="!mt-6 !bg-red-600 !text-white !text-lg w-full !h-10"-->
    <!--            @click="submitOrder"-->
    <!--        >-->
    <!--          ຢືນຢັນສ້າງບິນ-->
    <!--        </a-button>-->
    <!--      </div>-->
    <!--    </a-modal>-->
  </a-drawer>

      <ModalSearchCustomer
      :isModalOpen="isSearchModalOpen"
      @close="isSearchModalOpen = false"
      @selectReceiver="handleReceiverSelect"
      :selectedReceiverPhoneNumber="receiverPhone"
      :selectedReceiverAddress="form.receiverAddress"
    />
    </div>

</template>

<script setup lang="ts">
import { CloseOutlined,SearchOutlined } from "@ant-design/icons-vue";
import { computed, onMounted, ref } from "vue";
import { notification } from "ant-design-vue";
import { validationRules } from "@/utils/validationRules";
import ModalSearchCustomer from "@/components/modals/ModalSearchCustomer.vue";
import box_fill from "@/assets/icons/box-fill.svg";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { useOutboundParcelStore } from "@/stores/parcel/outboundStore";
import { debounce } from "lodash";
import dayjs, { Dayjs } from "dayjs";

const manageOrderStore = useManageOrderStore();
const outboundStore = useOutboundParcelStore();
defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    default: "",
  },
});
const checkCOD = ref(false);
const checkCDC = ref(false);
const insuranceValue = ref(false);
const isReceiverInfoSaved = ref(false);
const formRef = ref();
const rules = ref(validationRules);
const startDate = ref<Dayjs>(dayjs().subtract(3, "month"));
const endDate = ref<Dayjs>(dayjs());
const emit = defineEmits(["update:modelValue", "confirm"]);

const form = ref({
  senderName: "",
  senderPhone: "",
  senderAddress: "",
  receiverName: "",
  receiverPhone: "",
  receiverAddress: "",
  packageType: "",
  selectedServices: [],
  shipmentPayType: "origin_freight_fees",
  originBranchValue: null,
  destinationBranchValue: null,
  parcelType: "parcel",
  originBranch: [],
  documentSizeValue: null,
  parcelCategoryValue: null,
  parcelDimensions: "",
  weight: "",
  codValue: "origin_freight_fees_cod",
  insuranceValue: "",
  parcelPrice: "",
});
const codStatus = ref(false);
const isSearchModalOpen = ref(false);
const prefixPhone = ref<string>("020");
const receiverPhone = ref<string>("");
const documentType = ref([
  { value: "A3", label: "A3" },
  { value: "A4", label: "A4" },
  { value: "A5", label: "A5" },
]);
const preview = ref<{
  freight: number | null;
}>({
  freight: null, // Default value
});
const selectedOriginBranch = computed(() => {
  return manageOrderStore.destinationBranches.find(
    (branch: any) => branch.value === form.value.originBranchValue
  );
});
const selectedDestinationBranch = computed(() => {
  return manageOrderStore.destinationBranches.find(
    (branch: any) => branch.value === form.value.destinationBranchValue
  );
});
const filterOptionDocumentSize = (input: string, option: any) => {
  return option.label.toLowerCase().includes(input.toLowerCase());
};
const filterOptionOriginBranch = (input: string, option: any) => {
  return option.label.toLowerCase().includes(input.toLowerCase());
};
const filterOptionDestinationBranch = (input: string, option: any) => {
  return option.label.toLowerCase().includes(input.toLowerCase());
};
const filterOptionCategory = (input: string, option: any) => {
  return option.label.toLowerCase().includes(input.toLowerCase());
};

const handleCancel = () => {
  form.value = {
    senderName: "",
    senderPhone: "",
    senderAddress: "",
    receiverName: "",
    receiverPhone: "",
    receiverAddress: "",
    packageType: "",
    selectedServices: [],
    shipmentPayType: "origin_freight_fees",
    originBranchValue: null,
    destinationBranchValue: null,
    parcelType: "parcel",
    originBranch: [],
    documentSizeValue: null,
    parcelCategoryValue: null,
    parcelDimensions: "",
    weight: "",
    codValue: "origin_freight_fees_cod",
    insuranceValue: "",
    parcelPrice: "",
  };
  receiverPhone.value = "";
  prefixPhone.value = "020";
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

const openSearchModal = () => {
  receiverPhone.value = form.value.receiverPhone;
  isSearchModalOpen.value = true;
};

const handleReceiverSelect = (receiverData) => {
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
const onPhoneInput = (e: Event) => {
  const input = e.target as HTMLInputElement;
  form.value.receiverPhone = input.value.replace(/\D/g, "");
  
  if (form.value.receiverPhone.length === 8) {
    searchReceiverByPhone();
  }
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
          form.value.originBranchValue = latestOrder.start_branch.id;
        }
        if (latestOrder.end_branch) {
          form.value.destinationBranchValue = latestOrder.end_branch.id;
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
const updateShipmentPayType = () => {
  if (checkCDC.value && checkCOD.value) {
    form.value.shipmentPayType = "destination_freight_fees_cod";
  } else if (!checkCDC.value && !checkCOD.value) {
    form.value.shipmentPayType = "origin_freight_fees";
  } else if (checkCDC.value) {
    form.value.shipmentPayType = "destination_freight_fees";
  } else if (checkCOD.value) {
    codStatus.value = true;
    form.value.parcelPrice = form.value.parcelPrice ? "" : form.value.parcelPrice;
    form.value.shipmentPayType = "origin_freight_fees_cod";
  }
};
const insuranceChange = (e: any) => {
  checkCDC.value = e.target.checked;
  form.value.insuranceValue = checkCDC.value ? "" : "";
};
const calculateFreight = debounce(async () => {
  if (form.value.weight) {
    await callPricing();
  }
}, 300);
const callPricing = async () => {
  try {
    await formRef.value.validate();
    const payload = {
      weight: form.value.weight || 0,
      dimensionLength: form.value.parcelDimensions || null,
      parcelSize: form.value.documentSizeValue || null,
      startBranchId: form.value.originBranchValue || null,
      endBranchId: form.value.destinationBranchValue || null,
      calculateType: form.value.parcelType === "document" ? "document" : "parcel",
      shipmentPayType: form.value.shipmentPayType || "origin_freight_fees",
    };
    const result = await manageOrderStore.calculateFreight(payload);
    preview.value = result;
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || "ກະລຸນາກວດຄືນຂໍ້ມູນຂອງທ່ານ";
    const validationErrors = Object.values(error.response?.data?.errors || {})
      .flat()
      .filter((err) => err !== errorMessage)
      .join(", ");
    const fullErrorMessage = validationErrors ? `${errorMessage}: ${validationErrors}` : errorMessage;
    
    notification.error({
      message: "ຜິດພາດ!",
      description: fullErrorMessage,
      placement: "topRight",
      duration: 5,
    });
  }
};

const submitOrder = async () => {
  try {
    const orderData = {
      sender_branch_id: form.value.originBranchValue,
      receive_branch_id: form.value.destinationBranchValue,
      receiver: {
        full_name: form.value.receiverName,
        phone_number: form.value.receiverPhone, //no need to add prefix here
        location: form.value.receiverAddress,
      },
      payment_gateway: "BCEL_ONE",
      shipment_pay_type: form.value.shipmentPayType,
      shipment_type: "express",
      parcel_type: form.value.parcelType,
      pieces: 1,
      parcels: [
        {
          size: null,
          category_id: form.value.parcelCategoryValue,
          dimension_length: JSON.parse(form.value.parcelDimensions),
          weight: JSON.parse(form.value.weight),
          price: form.value.parcelPrice,
          insurance_price: form.value.insuranceValue ? form.value.insuranceValue : null,
          freight: JSON.parse(manageOrderStore.packages.freight),
        },
      ],
    };
    const result = await manageOrderStore.createOrder(orderData);
    notification.success({
      message: "Order Created",
      description: `Order ${result.shipment_number} created successfully!`,
      duration: 2,
    });
    resetForm();
    await outboundStore.fetchOutboundData({
      status: "pending",
      startDate: startDate.value || "",
      endDate: endDate.value || "",
    });
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || "ກະລຸນາຕື່ມຂໍ້ມູນ";
    const validationErrors = Object.values(error.response?.data?.errors || {})
      .flat()
      .filter((err) => err !== errorMessage)
      .join(", ");
    const fullErrorMessage = validationErrors ? `${errorMessage}: ${validationErrors}` : errorMessage;
    
    notification.error({
      message: "ຜິດພາດ!",
      description: fullErrorMessage,
      placement: "topRight",
      duration: 5,
    });
  }
};

const resetForm = () => {
  form.value = {
    senderName: "",
    senderPhone: "",
    senderAddress: "",
    receiverName: "",
    receiverPhone: "",
    receiverAddress: "",
    packageType: "",
    selectedServices: [],
    shipmentPayType: "origin_freight_fees",
    originBranchValue: null,
    destinationBranchValue: null,
    parcelType: "parcel",
    originBranch: [],
    documentSizeValue: null,
    parcelCategoryValue: null,
    parcelDimensions: "",
    weight: "",
    codValue: "origin_freight_fees_cod",
    insuranceValue: "",
    parcelPrice: "",
  };
  receiverPhone.value = "";
  prefixPhone.value = "020";
  preview.value.freight = null;
  
  notification.success({
    message: "Success!",
    description: "Form has been cleared.",
    placement: "topRight",
    duration: 2,
  });
};

onMounted(async () => {
  await manageOrderStore.fetchFilterBranch();
  await manageOrderStore.fetchOriginBranch();
  await manageOrderStore.fetchParcelCategory();
});
</script>

<style scoped>
.custom-drawer .ant-drawer .ant-drawer-footer {
  border-top: none;
}
</style>
