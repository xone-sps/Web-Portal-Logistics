<template>
  <div class="px-2">
    <!-- Header Section -->
    <div class="mb-2">
      <a-card class="custom-card">
        <div class="flex justify-between items-center">
          <!-- Sender Info -->
          <div class="flex items-center gap-3">
            <!-- Avatar -->
            <a-avatar size="small" class="!bg-red-500 text-white font-bold"
              >S</a-avatar
            >
            <!-- Name and Edit Option -->
            <div class="flex items-center gap-2">
              <p class="text-lg font-semibold">ຜູ້ສົ່ງ</p>
              <!-- <span class="text-blue-500 cursor-pointer flex items-center">
                <EditOutlined class="!mr-1" /> ແກ້ໄຂຂໍ້ມູນ
              </span> -->
            </div>
          </div>
          <!-- Save Button -->
          <!-- <a-button
            type="default"
            class="!flex !items-center !gap-2 !bg-gray-100"
          >
            <SaveOutlined />
            <span>ບັນທຶກໄວ້</span>
          </a-button> -->
        </div>

        <!-- Sender Details -->
        <div class="mt-4 space-y-2">
          <div class="flex">
            <p class="text-gray-500 w-24">ຊື່</p>
            <p class="font-semibold">{{ profile?.userName || "No Name" }}</p>
          </div>
          <div class="flex">
            <p class="text-gray-500 w-24">ເບີໂທລະສັບ</p>
            <p class="font-semibold">{{ profile?.userTel || "N/A" }}</p>
          </div>
          <div class="flex">
            <p class="text-gray-500 w-24">ທີ່ຢູ່</p>
            <p class="font-semibold">
              {{ profile?.userProfile?.addresss || "N/A" }}
            </p>
          </div>
        </div>
      </a-card>
    </div>

    <div class="!mb-2">
      <a-card>
        <div class="flex justify-between items-center !mb-4">
          <p class="text-gray-500">ລາຍການພັດສະດຸ</p>
          <!-- Pagination & Search -->
          <div class="flex items-center gap-4">
            <div>
              <a-button
                type="primary"
                class="!bg-red-500 !text-white !mr-1"
                @click="openAddModal"
              >
                <PlusOutlined class="!text-white text-l cursor-pointer pr-1" />
                ເພີມ
              </a-button>
              <a-button
                type="primary"
                class="!bg-green-600 !text-white"
                @click="gotoImportExcel"
              >
                <FileExcelOutlined
                  class="!text-white text-l cursor-pointer pr-1"
                />
                ຝາກຫຼາຍພັດສະດຸ
              </a-button>
            </div>
          </div>
        </div>

        <div
          class="flex justify-between items-center !mb-4"
          v-if="outboundStore.outboundList.length"
        >
          <div class="flex items-center">
            <div>
              <p class="text-gray-500 !mr-4">
                ສະແດງ {{ outboundStore.outboundList.length }} ລາຍການ
              </p>
            </div>
            <Pagination
              :pagination="outboundStore.pagination"
              @paginate="handlePaginate"
            />
          </div>
          <!-- Pagination & Search -->
          <div class="relative w-80">
            <a-input-search
              placeholder="Search"
              class="!w-full !pl-10 1text-left"
            />
          </div>
        </div>

        <!-- Table -->
        <a-table
          v-if="outboundStore.outboundList.length"
          :columns="columns"
          :data-source="outboundStore.outboundList"
          :pagination="false"
          :locale="{ emptyText: $emptyText() }"
        >
          <template #bodyCell="{ column, record }">
            <!-- Customize Detail Column -->
            <template v-if="column.key === 'action'">
              <a-button type="link" @click="openTrackingEvent(record.shipment_number)" class="!px-2">
                <EyeOutlined class="!text-green-600 text-lg cursor-pointer" />
              </a-button>
              <a-button type="link" @click="deleteItem(record.id, false)" class="!px-2">
                <DeleteOutlined class="!text-red-500 text-lg cursor-pointer" />
              </a-button>
            </template>
          </template>
        </a-table>
        <div v-if="outboundStore.outboundList == 0">
          <div class="flex flex-col items-center justify-center p-6">
            <img :src="empty_box" alt="No Data" class="w-22 h-22 mb-2" />
            <a-button
              type="dashed"
              class="!text-red-500 !mr-1"
              @click="openAddModal"
            >
              <PlusOutlined class="!text-red-500 text-l cursor-pointer pr-1" />
              ເພີມລາຍການ
            </a-button>
          </div>
        </div>
      </a-card>
    </div>
    <!-- Print Options -->
    <!-- <a-card class="mb-4">
      <h3 class="text-lg font-semibold">ປິ້ນ</h3>
      <div class="flex gap-4 mt-4">
        <a-button>Web View</a-button>
        <a-button>Mobile Printer</a-button>
      </div>
    </a-card> -->
    <div class="flex justify-between items-center">
      <!-- Remark Info -->
      <div class="flex items-center gap-3">
        <p>
          <span class="text-red-500">ໝາຍເຫດ: </span>
          ຄ່າບໍລິການແມ່ນຕ້ອງອ້າງອີງຕາມການຄິດໄລ່ຕົວຈິງຂອງພະນັກງານຮຸ່ງອາລຸນ
        </p>
      </div>
      <!-- Save Button -->
      <!-- <div class="text-right !mt-2">
        <a-button
          type="primary"
          class="!bg-blue-600 !text-white"
          @click="submitForm"
          >ປິ້ນບິນ</a-button
        >
      </div> -->
    </div>
  </div>
  <a-modal
      v-model:open="isModalOpen"
      :footer="null"
      title="ທ່ານຕ້ອງການລຶບຂໍ້ມູນບິນບໍ່"
      centered
      :maskClosable="false"
      :closable="true"
    >
      <div class="divider"></div>
      <div class="p-2">
        <div class="flex flex-col items-center text-center p-6">
          <DeleteOutlined class="!text-red-600 text-5xl !mb-4" />
        </div>
        <div class="flex">
          <a-button
            type="primary"
            block
            class="!mt-6 !text-white !text-lg w-full !h-10 !mr-3 !bg-red-400"
            @click="isModalOpen = false"
          >
            ຍົກເລີກ
          </a-button>
          <a-button
            type="primary"
            block
            class="!mt-6 !bg-red-500 !text-white !text-lg w-full !h-10 !mr-2"
            @click="ConfirmDelete"
            :loading="loading"
          >
            ລຶບ
          </a-button>
        </div>
      </div>
    </a-modal>
  <!-- Use the modal component -->
  <AddMoreParcel v-model="openDrawer" title="ເພີ່ມລາຍການພັດສະດຸ">
  </AddMoreParcel>
  <ViewTracking 
    v-model="openTracking" 
    title="ລາຍລະອຽດການຕິດຕາມ"
    :parcel-data="outboundStore.shipmentInfo"
    :tracking-events="outboundStore.trackingEvent"
    debug
  />
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { validationRules } from "@/utils/validationRules";
import {
  EyeOutlined,
  SaveOutlined,
  PlusOutlined,
  FileExcelOutlined,
  DeleteOutlined,
  EditOutlined
} from "@ant-design/icons-vue";
import Pagination from "@/components/Pagination.vue";
import { useOutboundParcelStore } from "@/stores/parcel/outboundStore";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { notification } from "ant-design-vue";
import empty_box from "@/assets/icons/empty.svg";
import AddMoreParcel from "@/components/modals/AddParcelModal.vue";
import ViewTracking from "@/components/modals/TrackingView.vue";
import { useUserStore } from "@/stores/useUserStore";
import dayjs, { Dayjs } from "dayjs";
import { useRouter } from "vue-router";
import { formatDate } from "@/utils/format";

const formRef = ref();
const isModalOpen = ref(false);
const openDrawer = ref(false);
const openTracking = ref(false);
const outboundStore = useOutboundParcelStore();
const manageOrderStore = useManageOrderStore();
const userStore = useUserStore();
const startDate = ref<Dayjs>(dayjs().subtract(3, "month"));
const endDate = ref<Dayjs>(dayjs());
const profile = computed(() => userStore.user);
const deleteMore = ref(false);
const billId = ref("");
const loading = ref(false);
const router = useRouter();
// const form = ref({
//   senderName: "",
//   senderPhone: "",
//   senderAddress: "",
//   receiverName: "",
//   receiverPhone: "",
//   receiverAddress: "",
//   packageType: "",
//   selectedServices: [],
//   originValue: undefined,
//   destinationValue: undefined,
//   parcelType: "",
//   originBranch: [],
//   parcelCategoryValue: undefined,
//   parcelDimensions: "",
//   weight: "",
// });
const columns = [
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    dataIndex: ["parcel", "parcel_category", "name"],
    key: "parcel_category",
  },
  {
    title: "ລາຄາຂົນສົ່ງ",
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ລາຄາ COD",
    dataIndex: "total_price",
    key: "cod",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ສາຂາຕົ້ນທາງ",
    key: "start_branch",
    customRender: ({ record }: any) => {
      return `${record.start_branch?.name || ""} (${
        record.start_branch?.tel || ""
      })`;
    },
  },
  {
    title: "ສາຂາປາຍທາງ",
    key: "end_branch",
    customRender: ({ record }: any) => {
      return `${record.end_branch?.name || ""} (${
        record.end_branch?.tel || ""
      })`;
    },
  },
  {
    title: "ວັນທີສົ່ງບິນ",
    dataIndex: "start_date_actual",
    key: "start_date_actual",
    sorter: (a, b) =>
      new Date(a.start_date_actual).getTime() -
      new Date(b.start_date_actual).getTime(),
  },
  {
    title: "ຈັດການຂໍ້ມູນ",
    key: "action",
    width:"140px",
    align: "center",
  },
];
const openTrackingEvent = async (trackingNumber: string) => {
  try {
    console.log('Opening tracking for:', trackingNumber);
    if (trackingNumber) {
      // Fetch tracking data for the specific parcel
      await outboundStore.fetchTrackingParcel(trackingNumber);
      console.log('Tracking data:', outboundStore.trackingEvent);
      console.log('Shipment info:', outboundStore.shipmentInfo);
      openTracking.value = true;
    } else {
      notification.warning({
        message: "ຂໍ້ມູນບໍ່ຄົບຖ້ວນ",
        description: "ບໍ່ພົບເລກພັດສະດຸ",
        placement: "topRight",
        duration: 3,
      });
    }
  } catch (error) {
    console.error('Error fetching tracking data:', error);
    notification.error({
      message: "ຜິດພາດ!",
      description: "ບໍ່ສາມາດດຶງຂໍ້ມູນການຕິດຕາມໄດ້",
      placement: "topRight",
      duration: 3,
    });
  }
};

const openAddModal = () => {
  openDrawer.value = true;
};
const handlePaginate = (cursor: string) => {
  outboundStore.fetchOutboundData({
    status: "pending",
    // cursor: cursor,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
};
const gotoImportExcel = () => {
  router.push({ name: "import-excel" });
};

const rules = ref(validationRules); // Assign imported rules
const submitForm = async () => {
  try {
    await formRef.value.validate();
    notification.success({
      message: "ສຳເລັດ!",
      description: "ຂໍ້ມູນຂອງທ່ານຖືກບັນທຶກສຳເລັດ",
      placement: "topRight", // Show at top right
      duration: 5, // Auto close in 5 seconds
    });
  } catch (error) {
    notification.error({
      message: "ຜິດພາດ!",
      description: "ກະລຸນາກວດຄືນຂໍ້ມູນຂອງທ່ານ",
      placement: "topRight", // Show at top right
      duration: 5, // Auto close in 5 seconds
    });
  }
};
onMounted(async () => {
  await outboundStore.fetchOutboundData({
    status: "pending",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
});
const deleteItem = async (id: any, items: any) => {
  isModalOpen.value = true;
  deleteMore.value = items;
  billId.value = id;
};
const ConfirmDelete = async () => {
  loading.value = true;
  try {
    const data = {
      id: billId.value,
    };
    const response = await manageOrderStore.deleteParcel(data);
    notification.success({
      message: "ສຳເລັດ!",
      description: response.data.message,
      placement: "topRight", // Show at top right
      duration: 3, // Auto close in 5 seconds
    });
    await outboundStore.fetchOutboundData({
      status: "pending",
      startDate: formatDate(startDate.value) || "",
      endDate: formatDate(endDate.value) || "",
    });
    isModalOpen.value = false;
  } catch (error) {
    // Show error notification if delete fails
    notification.error({
      message: "ຜິດພາດ!",
      description:
        error.response?.data?.message ||
        "An error occurred while deleting the item.",
      placement: "topRight",
      duration: 5, // Auto close in 5 seconds
    });
  } finally {
    loading.value = false;
  }
};
const viewDetails = (trackingId: string) => {
  router.push({ name: "parcel-detail", params: { trackingId } });
};
</script>

<style scoped>
.custom-avatar {
  font-size: 14px !important; /* Adjust icon size */
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  margin: auto;
  border-radius: 40%;
  padding: 0px 12px;
  margin: 0px 12px;
  vertical-align: 0px !important;
}

.arrow-button {
  /*height: 40px;*/
  margin-top: 6px;
  padding: 0px 16px;
  border-radius: 40%;
}
</style>
