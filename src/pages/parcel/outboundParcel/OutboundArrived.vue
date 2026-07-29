<template>
  <div class="px-3">
    <!-- Summary Section -->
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
              <a-button
            type="primary"
            class="search-button !text-white !mr-4 !bg-blue-500"
            @click="handleSearch"
          >
            {{ t('common.search') }}
          </a-button>
          <a-button type="primary" class="clear-button" @click="clearSearch">
            <ClearOutlined class="!mr-1" />
            {{ t('cod.clearSearch') }}
          </a-button>
        </div>

        <a-button
          class="export-button !text-white bg-green" 
          @click="handleExport"
          :loading="exportStore.isExportLoading"
        >
          {{ exportStore.isExportLoading ? `${exportStore.exportProgress || 0}% ${t('common.exportExcel')}` : t('common.exportExcel') }}
        </a-button>
      </div>
    </a-card>
    <!-- COD Transactions Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
          {{ t('cod.parcelList') }}
                  <a-tag color="red" class="!text-base !px-3 !py-1 !rounded-full !font-bold !ml-2">
              {{ outboundStore.totalQty?.toLocaleString() || 0 }}
            </a-tag>
          </p>
        </div>
        <div class="flex items-center gap-4">
          <Pagination
            :pagination="outboundStore.pagination"
            @paginate="handlePaginate"
            @pageSizeChange="handlePageSizeChange"
          />
          <!-- <a-pagination v-model:current="pagination.current" :total="pagination.total" :pageSize="pagination.pageSize"
                        show-less-items/> -->
          <!-- Search Input -->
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
      <a-table
        :columns="columns"
        :data-source="outboundStore.outboundList"
        :pagination="false"
        :loading="outboundStore.loading"
        :locale="{ emptyText: $emptyText() }"
        :scroll="{ x: 1500 }"
        :row-class-name="rowClassName"
        rowKey="id"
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
          <template v-if="column.key === 'start_branch'">
            <div class="flex items-center">
              <span class="!text-black">{{ record.start_branch?.name || "" }} ({{ record.start_branch?.tel || "" }})</span>
              <a-button v-if="isValidPhoneNumber(record.start_branch?.tel)" type="link" @click="openChatBranch(record.start_branch.tel)" class="!p-1 !ml-1">
                <WhatsAppOutlined class="!text-green-500 text-xl cursor-pointer" />
              </a-button>
            </div>
          </template>
          <template v-if="column.key === 'end_branch'">
            <div class="flex items-center">
              <span class="!text-black">{{ record.end_branch?.name || "" }} ({{ record.end_branch?.tel || "" }})</span>
              <a-button v-if="isValidPhoneNumber(record.end_branch?.tel)" type="link" @click="openChatBranch(record.end_branch.tel)" class="!p-1 !ml-1">
                <WhatsAppOutlined class="!text-green-500 text-xl cursor-pointer" />
              </a-button>
            </div>
          </template>
          <template v-if="column.key === 'details'">
            <a-button type="link" @click="openTrackingEvent(record.shipment_number)">
              <EyeOutlined class="!text-red-500 text-xl cursor-pointer" />
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
  <ViewTracking
    v-model="openTracking"
    :title="t('cod.parcelDetail')"
    :parcel-data="shipmentInfo"
    :tracking-events="trackingEvents"
    :show-nav="true"
    :has-prev="hasPrev"
    :has-next="hasNext"
    :allow-edit-destination="true"
    @prev="goPrevTracking"
    @next="goNextTracking"
    @edit-destination="openChangeDestination"
  />
  <ChangeDestinationBranchModal
    v-model="openChangeDest"
    :parcel="changeDestParcel"
    @success="handleChangeDestSuccess"
  />
</template>

<script setup lang="ts">
import { computed, ref, reactive, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { EyeOutlined, SearchOutlined, WhatsAppOutlined, ClearOutlined } from "@ant-design/icons-vue";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useModalStore } from "@/stores/useModalStore";
import { useRouter } from "vue-router";
import { useOutboundParcelStore } from "@/stores/parcel/outboundStore";
import Pagination from "@/components/Pagination.vue";
import { useExportStore } from "@/stores/useExportStore";
import { debounce } from "lodash";
import { formatDate } from "@/utils/format";
import { makeOutboundStatusColumns } from "@/utils/tableColumns";
import { useTracking } from "@/composables/useTracking";
import { notification, message } from "ant-design-vue";
import ChangeDestinationBranchModal from "@/components/modals/ChangeDestinationBranchModal.vue";
import { downloadOutboundExcel } from "@/utils/exportOutbound";

const { t } = useI18n();
const outboundStore = useOutboundParcelStore();
const parcelType = ref("all");
const exportStore = useExportStore();
const searchQuery = ref("");
const modalStore = useModalStore();
const router = useRouter();
const startDate = ref<Dayjs>(dayjs().subtract(3, "day"));
const endDate = ref<Dayjs>(dayjs());
const {openTracking, shipmentInfo, trackingEvents, openTrackingWithNav, hasPrev, hasNext, goPrevTracking, goNextTracking, currentTrackingNumber } = useTracking();

// Highlight the row whose detail is currently open in the drawer (follows prev/next).
const rowClassName = (record: any) =>
  record.shipment_number && record.shipment_number === currentTrackingNumber.value
    ? "active-tracking-row"
    : "";

// Row selection for selected-rows export.
type Key = string | number;
const state = reactive<{ selectedRowKeys: Key[] }>({ selectedRowKeys: [] });
const selectedRows = ref<any[]>([]);
const onSelectChange = (selectedRowKeys: Key[]) => {
  state.selectedRowKeys = selectedRowKeys;
  selectedRows.value = outboundStore.outboundList.filter((row: any) =>
    selectedRowKeys.includes(row.id)
  );
};
const hasSelected = computed(() => state.selectedRowKeys.length > 0);

const columns = computed(() => makeOutboundStatusColumns(t));

// Change-destination-branch flow
const openChangeDest = ref(false);
const changeDestParcel = ref<Record<string, any> | null>(null);

const openChangeDestination = (parcel: Record<string, any>) => {
  changeDestParcel.value = parcel;
  openChangeDest.value = true;
};

const handleChangeDestSuccess = () => {
  handleSearch();
};

const handleExport = async () => {
  // If rows are selected, export only those (client-side); otherwise export all (server-side).
  if (hasSelected.value) {
    downloadOutboundExcel(selectedRows.value);
    message.success("ດາວໂຫລດສຳເລັດ");
    return;
  }
  await exportStore.exportExcel({
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    status: "arrived_status",
    query: "",
    exportType: "",
  });
};
const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  if (direction === 'next') {
    outboundStore.pagination.currentPage++;
  } else {
    outboundStore.pagination.currentPage--;
  }
  outboundStore.fetchOutboundData({
    status: "arrived_status",
    cursor: cursor,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
};

const handlePageSizeChange = (newSize: number) => {
  outboundStore.pagination.pageSize = newSize;
  outboundStore.pagination.currentPage = 1;
  outboundStore.fetchOutboundData({
    status: "arrived_status",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
};

const handleSearch = async () => {
  // if (startDate.value != null && endDate.value != null) {
    await outboundStore.fetchOutboundDataWithCount({
      status: "arrived_status",
      query: searchQuery.value,
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    });
  // }
};

watch(searchQuery, (newValue) => {
  if (!newValue) {
    handleSearch();
  }
});

const debouncedSearch = debounce(async () => {
  if (searchQuery.value.trim()) {
    await outboundStore.fetchOutboundDataWithCount({
      status: "arrived_status",
      query: searchQuery.value.trim(),
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    });
  }
}, 300);
const clearSearch = () => {
  startDate.value = <Dayjs>dayjs();
  endDate.value = <Dayjs>dayjs();
  searchQuery.value = "";
};

const openChatBranch = async (phone: string) => {
  try {
    if (phone) {
      // Clean phone number - remove any non-digits and single leading zero
      const cleanPhone = phone.replace(/\D/g, '').replace(/^0/, '');
      // Format: 856 + phone number (without leading 0)
      const whatsappUrl = `https://wa.me/856${cleanPhone}`;
      window.open(whatsappUrl, "_blank");
    }
  } catch (error) {
    console.error("Error opening WhatsApp:", error);
  }
};

const isValidPhoneNumber = (phone: string) => {
  if (!phone) return false;
  const cleanPhone = phone.replace(/\D/g, '');
  
  // More inclusive validation for Lao phone numbers
  // Accept any number that's 8-11 digits and doesn't start with invalid patterns
  if (cleanPhone.length < 8 || cleanPhone.length > 11) return false;
  
  // Remove leading zero for checking
  const withoutLeadingZero = cleanPhone.replace(/^0/, '');
  
  // Very basic validation - just check it's not obviously invalid
  // Most Lao numbers start with 2, 3, 5, 7, 8, 9
  return /^[23579]/.test(withoutLeadingZero);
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

const viewDetails = (trackingId: string) => {
  router.push({ name: "parcel-detail", params: { trackingId } });
};

onMounted(async () => {
  await outboundStore.fetchOutboundDataWithCount({
    status: "arrived_status",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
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
  background-color: #fff1f0 !important; /* light red */
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
