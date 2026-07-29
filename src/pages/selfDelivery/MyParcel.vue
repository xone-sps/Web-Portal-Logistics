<template>
  <div class="px-3">
    <!-- header Section -->
    <a-card class="!mb-1">
      <div class="flex justify-between items-center">
        <div class="flex">
          <a-date-picker
            v-model:value="startDate"
            :placeholder="t('cod.startDate')"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
          />
          <a-date-picker
            v-model:value="endDate"
            :placeholder="t('cod.endDate')"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
          />
                                         <a-select
            v-model:value="parcelType"
            :placeholder="t('selfDelivery.parcelTypeFilter')"
            class="!mr-3"
            style="width: 220px"
          >
            <a-select-option value="all">{{ t('selfDelivery.allTypes') }}</a-select-option>
            <a-select-option value="general">{{ t('selfDelivery.parcelGeneral') }}</a-select-option>
            <a-select-option value="cod">{{ t('selfDelivery.codType') }}</a-select-option>
          </a-select>
          <a-button
            type="primary"
            class="search-button !text-white !mr-4 !bg-blue-500"
            @click="handleSearch"
          >
            {{ t('common.search') }}
          </a-button>
          <a-button
            type="primary"
            class="clear-button !mr-2"
            @click="clearSearch"
          >
            {{ t('cod.clearSearch') }}
          </a-button>
        </div>
      </div>
    </a-card>

    <!-- Order Transactions Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            {{ t('selfDelivery.billPrePrepared') }}
            <!-- <span class="text-red-500">{{
              outboundStore.outboundList.length
            }}</span> -->
          </p>
        </div>
        <div class="flex items-center gap-4">
          <!-- Search Input -->
          <Pagination
            :pagination="outboundStore.pagination"
            @paginate="handlePaginate"
            @pageSizeChange="handlePageSizeChange"
          />
          <div class="relative w-90">
            <a-input-search
              v-model:value="searchQuery"
              @search="handleSearch"
              placeholder="Search"
              class="!w-full !pl-10 1text-left"
            >
              <template #enterButton>
                <a-button class="!bg-blue-500 !border-blue-600 !text-white hover:!bg-blue-400">
                  <SearchOutlined />
                </a-button>
              </template>
            </a-input-search>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 6px">
        <a-button
          type="primary"
          :disabled="!hasSelected"
          :loading="state.loading"
          @click="ConfirmDelete(1, true)"
          class="!mr-2 !bg-red-600 !text-white"
        >
          <DeleteOutlined class="!mr-1" />
          {{ t('selfDelivery.deleteData') }}
        </a-button>
        <a-button
          type="primary"
          :disabled="!hasSelected"
          :loading="state.loading"
          @click="handlePrint"
          class="!mr-2 !bg-green-600 !text-white"
        >
          <PrinterOutlined class="!mr-1" />
          {{ t('selfDelivery.printBill') }}
        </a-button>
        <a-button
          type="primary"
          :disabled="!hasSelected"
          :loading="isExporting"
          @click="handleExportPDF"
          class="!mr-2 !bg-blue-500 !text-white"
        >
          <FilePdfOutlined class="!mr-1" />
         {{ t('selfDelivery.saveBill') }}
        </a-button>
        <span style="margin-left: 8px">
          <template v-if="hasSelected">
            {{ t('selfDelivery.select') }} {{ state.selectedRowKeys.length }}
          </template>
        </span>
      </div>
      <div v-if="hasSelected" class="hidden">
        <PrintBillView
          ref="componentRef"
          :shipmentInfo="selectedRows"
          v-if="selectedRows?.length > 0"
        />
      </div>
      <!-- Table -->
      <a-table
        :columns="columns"
        :data-source="outboundStore.outboundList"
        :pagination="false"
        :loading="outboundStore.loading"
        :locale="{ emptyText: $emptyText() }"
        :scroll="{ x: 1500 }"
        rowKey="id"
        :row-class-name="rowClassName"
        :row-selection="{
          selectedRowKeys: state.selectedRowKeys,
          onChange: onSelectChange,
        }"
      >
        <template #bodyCell="{ column, record, index }">
          <!-- Index Column -->
          <template v-if="column.key === 'index'">
            {{ (outboundStore.pagination.currentPage - 1) * outboundStore.pagination.pageSize + index + 1 }}
          </template>
          <!-- Customize Detail Column -->
          <template v-if="column.key === 'action'">
            <a-button type="link" @click="Edit(record.shipment_number)" class="!px-2">
              <EditOutlined class="!text-green-600 text-lg cursor-pointer" />
            </a-button>
                 <a-button type="link" @click="openTrackingEvent(record.shipment_number)" class="!px-2">
                <EyeOutlined class="!text-green-600 text-lg cursor-pointer" />
              </a-button>
            <a-button type="link" @click="ConfirmDelete(record.id, false)" class="!px-2">
              <DeleteOutlined class="!text-red-500 text-lg cursor-pointer" />
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
 
    <a-modal
      v-model:open="isModalOpen"
      :footer="null"
      :title="t('selfDelivery.confirmDeleteBill')"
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
            @click="Cancel"
          >
            {{ t('common.cancel') }}
          </a-button>
          <a-button
            type="primary"
            block
            class="!mt-6 !bg-red-500 !text-white !text-lg w-full !h-10 !mr-2"
            @click="deleteItemOption"
            :loading="loading"
          >
            {{ t('common.delete') }}
          </a-button>
        </div>
      </div>
    </a-modal>

      <EditParcel
        v-model="openDrawer"
        :editData="selectedParcel"
        :title="t('selfDelivery.editParcelItem')"
      />
  <PreorderBillModal
    v-model="openTracking"
    :title="t('selfDelivery.billPrePrepared')"
    :parcel-data="shipmentInfo"
    :tracking-events="trackingEvents"
    :show-nav="true"
    :has-prev="hasPrev"
    :has-next="hasNext"
    @prev="goPrevTracking"
    @next="goNextTracking"
  />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useOutboundParcelStore } from "@/stores/parcel/outboundStore";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { notification, message } from "ant-design-vue";
import {
  EyeOutlined,
  DeleteOutlined,
  EditOutlined,
  PrinterOutlined,
  SearchOutlined,
  FilePdfOutlined,
} from "@ant-design/icons-vue";
import type { Dayjs } from "dayjs";
import { useRouter } from "vue-router";
import { useExportStore } from "@/stores/useExportStore";
import Pagination from "@/components/Pagination.vue";
import dayjs from "dayjs";
import { debounce } from "lodash";
import type { UploadChangeParam } from "ant-design-vue";
import { v4 as uuidv4 } from "uuid";
import { useVueToPrint } from "vue-to-print";
import { usePdfExport } from "@/composables/usePdfExport";
import PrintBillView from "@/components/Print.vue";
import { formatDate } from "@/utils/format";
import EditParcel from "@/components/modals/EditParcelModal.vue";
import PreorderBillModal from "@/components/modals/PreorderBillModal.vue";
import { useTracking } from "@/composables/useTracking";
import { makeMyParcelColumns } from "@/utils/tableColumns";

const { t } = useI18n();
const { openTracking, shipmentInfo, trackingEvents, openTrackingWithNav, hasPrev, hasNext, goPrevTracking, goNextTracking, currentTrackingNumber } = useTracking();

// Highlight the row whose detail is currently open in the drawer (follows prev/next).
const rowClassName = (record: any) =>
  record.shipment_number && record.shipment_number === currentTrackingNumber.value
    ? "active-tracking-row"
    : "";
const outboundStore = useOutboundParcelStore();
const manageOrderStore = useManageOrderStore();
// Initialize store actions
const {
  fetchPreOrderDetail,
  deleteParcel,
  deleteParcels,
  clearOrderData
} = manageOrderStore;

const parcelType = ref("all");
// Type definitions
interface ApiResponse {
  data: {
    message: string;
  };
}

interface ErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}

type Key = string | number;

const searchQuery = ref("");
const router = useRouter();
const exportStore = useExportStore();
const startDate = ref<Dayjs>(dayjs().subtract(1, "day"));
const endDate = ref<Dayjs>(dayjs());
const isModalOpen = ref(false);
const isModalImportExcel = ref(false);
const deleteMore = ref(false);
const billId = ref("");
const selectedParcel = ref("");
const fileList = ref([]);
const loading = ref(false);
const openDrawer = ref(false);

const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [],
  loading: false,
});
const selectedRows = ref<any[]>([]);

const handleChange = (info: UploadChangeParam): void => {
  const status = info.file.status;
  if (status !== "uploading") {
  }
  if (status === "done") {
    message.success(`${info.file.name} file uploaded successfully.`);
  } else if (status === "error") {
    message.error(`${info.file.name} file upload failed.`);
  }
};

function handleRemove(): void {
  fileList.value = [];
}
const onSelectChange = (selectedRowKeys: Key[]) => {
  state.selectedRowKeys = selectedRowKeys;
  selectedRows.value = outboundStore.outboundList.filter((row) =>
    selectedRowKeys.includes(row.id)
  );
};

const hasSelected = computed(() => state.selectedRowKeys.length > 0);

const columns = computed(() => makeMyParcelColumns(t));

const Edit = async (shipmentNumber: string): Promise<void> => {
  try {
    if (!shipmentNumber) {
      throw new Error("Shipment number is required");
    }

    // Clear previous data
    clearOrderData();
    selectedParcel.value = "";
    openDrawer.value = false;
    // Fetch the data using try/catch to get more detailed error info
    try {
      const response = await fetchPreOrderDetail(shipmentNumber);
      
      if (response) {
        // Update the state and open drawer
        selectedParcel.value = shipmentNumber;
        openDrawer.value = true;
        // Highlight the edited row in the list (same as the view action).
        currentTrackingNumber.value = shipmentNumber;
      }
    } catch (fetchError) {
      throw fetchError;
    }
    
  } catch (error) {
    notification.error({
      message: t('common.error'),
      description: typeof error === 'string' ? error : t('selfDelivery.fetchFailed'),
      placement: "topRight",
      duration: 3,
    });
  }
};

const openTrackingEvent = async (trackingNumber: string) => {
  try {
    if (trackingNumber) {
      // Open the drawer and remember the list for prev/next navigation
      await openTrackingWithNav(trackingNumber, outboundStore.outboundList);
    } else {
      notification.warning({
        message: t('parcel.dataIncomplete'),
        description: t('parcel.trackingNotFound'),
        placement: "topRight",
        duration: 3,
      });
    }
  } catch (error) {
    // Error handling is already done in the composable
    console.error("Tracking error:", error);
  }
};

const gotoImportExcel = (): void => {
  router.push({ name: "import-excel" });
};



function handleUpload(): void {
  ImportExcel();
}

const ImportExcel = async (): Promise<void> => {
  const importId = uuidv4();
  try {
    const payload = {
      shipment_file: fileList.value,
      import_id: importId,
      formData: true,
      download: true,
    };
    const res = await exportStore.importExcel(payload);
    const response = res as unknown as ApiResponse;
    if (response?.data?.message) {
      notification.success({
        message: t('common.success'),
        description: response.data.message || t('selfDelivery.downloadSuccess'),
        placement: "topRight",
        duration: 3,
      });
    }
  } catch (e: any) {
    console.error("Error importing Excel file:", e);
    notification.error({
      message: t('common.error'),
      description: t('selfDelivery.templateDownloadError'),
      placement: "topRight",
      duration: 3,
    });
  }
};
const exportTemplate = async (): Promise<void> => {
  try {
    const res = await exportStore.exportTemplate();
    const response = res as unknown as ApiResponse;
    if (response?.data?.message) {
      notification.success({
        message: t('common.success'),
        description: response.data.message || t('selfDelivery.downloadSuccess'),
        placement: "topRight",
        duration: 3,
      });
    }
  } catch (e) {
    console.error("Error downloading the Excel template:", e);
    notification.error({
      message: t('common.error'),
      description: t('selfDelivery.templateDownloadError'),
      placement: "topRight",
      duration: 3,
    });
  }
};

const handlePaginate = (cursor: string, direction: 'next' | 'prev'): void => {
  if (direction === 'next') {
    outboundStore.pagination.currentPage++;
  } else {
    outboundStore.pagination.currentPage = Math.max(1, outboundStore.pagination.currentPage - 1);
  }
  outboundStore.fetchOutboundData({
    status: "pending",
    cursor: cursor,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  }).then(() => {
    outboundStore.filterByParcelType(parcelType.value);
  });
};

const handlePageSizeChange = (newSize: number): void => {
  outboundStore.pagination.pageSize = newSize;
  outboundStore.pagination.currentPage = 1;
  outboundStore.fetchOutboundData({
    status: "pending",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  }).then(() => {
    outboundStore.filterByParcelType(parcelType.value);
  });
};

const handleSearch = (): void => {
  if (startDate.value != null && endDate.value != null) {
    outboundStore.fetchOutboundData({
      status: "pending",
      query: searchQuery.value,
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    }).then(() => {
      outboundStore.filterByParcelType(parcelType.value);
    });
  }
};

watch(searchQuery, (newValue) => {
  if (!newValue) {
    handleSearch();
  }
});

const debouncedSearch = debounce(async (): Promise<void> => {
  if (searchQuery.value.trim()) {
    await outboundStore.fetchOutboundData({
      status: "pending",
      query: searchQuery.value.trim(),
    });
    outboundStore.filterByParcelType(parcelType.value);
  }
}, 300);

const clearSearch = (): void => {
  startDate.value = dayjs();
  endDate.value = dayjs();
  searchQuery.value = "";
};

const ConfirmDelete = async (id: any, items: any): Promise<void> => {
  isModalOpen.value = true;
  deleteMore.value = items;
  billId.value = id;
};

const billRef = ref<HTMLElement | null>(null);
const PrintBill = async (id: any, items: any): Promise<void> => {
  billId.value = id;
  if (!billRef.value) {
    return;
  }
};

const componentRef = ref();
const { handlePrint } = useVueToPrint({
  content: componentRef,
  // documentTitle: "AwesomeFileName",
  // removeAfterPrint: true,
});

const { isExporting, exportToPDF } = usePdfExport();

const handleExportPDF = async () => {
  if (!componentRef.value || !hasSelected.value) {
    return;
  }

  const timestamp = dayjs().format('DD-MM-YYYY_HH-mm-ss');
  const filename = `ພັດສະດຸຂອງຂ້ອຍ_${state.selectedRowKeys.length}_ລາຍການ_${timestamp}.pdf`;

  await exportToPDF(componentRef.value, {
    filename,
    selectedCount: state.selectedRowKeys.length,
    orientation: 'portrait',
    format: 'a4'
  });
};

const deleteItemOption = async (): Promise<void> => {
  if (deleteMore.value == true) {
    await deleteItems();
  } else {
    await deleteItem();
  }
};


const Cancel = (): void => {
  isModalOpen.value = false;
  billId.value = "";
};
const deleteItem = async (): Promise<void> => {
  loading.value = true;
  try {
    const data = {
      id: billId.value,
    };
    const response = await deleteParcel(data);
    const apiResponse = response as unknown as ApiResponse;
    if (apiResponse?.data?.message) {
      notification.success({
        message: t('common.success'),
        description: apiResponse.data.message,
        placement: "topRight",
        duration: 3,
      });
    }
    await outboundStore.fetchOutboundData({
      status: "pending",
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    });
    outboundStore.filterByParcelType(parcelType.value);
    isModalOpen.value = false;
  } catch (error: unknown) {
    const errorResponse = error as ErrorResponse;
    notification.error({
      message: t('common.error'),
      description:
        errorResponse.response?.data?.message ||
        "An error occurred while deleting the item.",
      placement: "topRight",
      duration: 5,
    });
  } finally {
    loading.value = false;
  }
};

const deleteItems = async (): Promise<void> => {
  if (state.selectedRowKeys.length === 0) return;
  state.loading = true;
  try {
    const data = {
      ids: state.selectedRowKeys,
    };
    const response = await deleteParcels(data);
    const apiResponse = response as unknown as ApiResponse;
    if (apiResponse?.data?.message) {
      notification.success({
        message: t('common.success'),
        description: apiResponse.data.message || t('selfDelivery.deleteSuccess'),
        placement: "topRight",
        duration: 3,
      });
    }
    outboundStore.outboundList = outboundStore.outboundList.filter(
      (item) => !state.selectedRowKeys.includes(item.id)
    );
    state.selectedRowKeys = [];
    isModalOpen.value = false;
    await outboundStore.fetchOutboundData({
      status: "pending",
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    });
    outboundStore.filterByParcelType(parcelType.value);
  } catch (error: unknown) {
    const errorResponse = error as ErrorResponse;
    notification.error({
      message: t('common.error'),
      description:
        errorResponse.response?.data?.message ||
        "An error occurred while deleting items.",
      placement: "topRight",
      duration: 5,
    });
  } finally {
    state.loading = false;
  }
};

// Watch for parcelType changes and filter accordingly
// watch(parcelType, (newParcelType) => {
//   outboundStore.filterByParcelType(newParcelType);
// });

onMounted(async () => {
  await outboundStore.fetchOutboundData({
    status: "pending",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
  // outboundStore.filterByParcelType(parcelType.value);
});
</script>

<style scoped>
:deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #e00c16 !important; /* Custom active tab color */
  font-size: 15px !important;
}

:deep(.ant-tabs-ink-bar) {
  height: 3px !important; /* Thicker bottom border */
  background-color: #e00c16 !important; /* Custom red border */
  border-radius: 2px;
}

/* Highlight the row currently open in the tracking drawer */
:deep(.active-tracking-row > td) {
  background-color: #fff1f0 !important;
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
