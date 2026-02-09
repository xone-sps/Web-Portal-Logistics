<template>
  <div class="px-2">
    <!-- Header Section -->
    <div class="mb-2">
      <a-card class="custom-card">
        <div class="flex justify-between items-center">
          <!-- Sender Info -->
          <div class="flex items-center gap-3">
            <a-avatar size="small" class="!bg-red-500 text-white font-bold"
              >S</a-avatar
            >
            <div class="flex items-center gap-2">
              <p class="text-lg font-semibold">ຜູ້ສົ່ງ</p>
            </div>
          </div>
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
          :loading="outboundStore.loading"
          :scroll="{ x: 1500 }"
        >
          <template #bodyCell="{ column, record }">
            <!-- Customize Detail Column -->
            <template v-if="column.key === 'action'">
              <a-button
                type="link"
                @click="openTrackingEvent(record.shipment_number)"
                class="!px-2"
              >
                <EyeOutlined class="!text-green-600 text-lg cursor-pointer" />
              </a-button>
              <a-button
                type="link"
                @click="deleteItem(record.id, false)"
                class="!px-2"
              >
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
    <div class="flex justify-between items-center">
      <div class="flex items-center gap-3">
        <p>
          <span class="text-red-500">ໝາຍເຫດ: </span>
          ຄ່າບໍລິການແມ່ນຕ້ອງອ້າງອີງຕາມການຄິດໄລ່ຕົວຈິງຂອງພະນັກງານຮຸ່ງອາລຸນ
        </p>
      </div>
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
    title="ລາຍລະອຽດພັດສະດຸ"
    :parcel-data="shipmentInfo"
    :tracking-events="trackingEvents"
  />
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import {
  EyeOutlined,
  PlusOutlined,
  FileExcelOutlined,
  DeleteOutlined,
} from "@ant-design/icons-vue";
import Pagination from "@/components/Pagination.vue";
import { useOutboundParcelStore } from "@/stores/parcel/outboundStore";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { notification } from "ant-design-vue";
import empty_box from "@/assets/icons/empty.svg";
import AddMoreParcel from "@/components/modals/AddParcelModal.vue";
import { useUserStore } from "@/stores/useUserStore";
import { useTracking } from "@/composables/useTracking";
import dayjs, { Dayjs } from "dayjs";
import { useRouter } from "vue-router";
import { formatDate } from "@/utils/format";
import { outboundParcelColumns } from "@/utils/tableColumns";

const formRef = ref();
const isModalOpen = ref(false);
const openDrawer = ref(false);
const outboundStore = useOutboundParcelStore();
const manageOrderStore = useManageOrderStore();
const userStore = useUserStore();
const {openTracking, shipmentInfo, trackingEvents, fetchTracking, showTracking } =
  useTracking();
const startDate = ref<Dayjs>(dayjs().subtract(1, "day"));
const endDate = ref<Dayjs>(dayjs());
const profile = computed(() => userStore.user);
const deleteMore = ref(false);
const billId = ref("");
const loading = ref(false);
const router = useRouter();
const columns = outboundParcelColumns;

const openTrackingEvent = async (trackingNumber: string) => {
  try {
    if (trackingNumber) {
      // Use the composable's fetchTracking method
      await fetchTracking(trackingNumber);
      // The composable automatically updates shipmentInfo and trackingEvents
      // Open the modal manually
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
    // Error handling is already done in the composable
    console.error("Tracking error:", error);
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
      placement: "topRight",
      duration: 3,
    });
    await outboundStore.fetchOutboundData({
      status: "pending",
      startDate: formatDate(startDate.value) || "",
      endDate: formatDate(endDate.value) || "",
    });
    isModalOpen.value = false;
  } catch (error) {
    notification.error({
      message: "ຜິດພາດ!",
      description:
        error.response?.data?.message ||
        "An error occurred while deleting the item.",
      placement: "topRight",
      duration: 5,
    });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.custom-avatar {
  font-size: 14px !important;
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
  margin-top: 6px;
  padding: 0px 16px;
  border-radius: 40%;
}
</style>
