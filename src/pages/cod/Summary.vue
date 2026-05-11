<template>
  <div class="px-3">
    <!-- Summary Section -->
    <a-card class="!mb-4">
      <div class="flex justify-between items-center">
        <div>
          <p class="text-gray-500">{{ t('cod.totalCodAmount') }}</p>
          <p
            class="text-red-600 text-base sm:text-lg md:text-lg lg:text-xl font-bold"
          >
            {{ codStore.codSummary.toLocaleString() || "-" }} LAK
          </p>
        </div>
        <div>
          <p class="text-gray-500">{{ t('cod.codFee') }}</p>
          <p class="text-base sm:text-lg md:text-lg lg:text-xl font-bold">
            {{ codStore.cod_fee_percent }} %
          </p>
        </div>
        <div>
          <p class="text-gray-500">{{ t('cod.transferFee') }}</p>
          <p class="text-base sm:text-lg md:text-xl lg:text-xl font-bold">
            {{ codStore.transferFee.toLocaleString() || "-" }} LAK
          </p>
        </div>
        <a-button
          type="primary"
          class="ant-btn-primary"
          :class="{ 'btn-disabled': codStore.codSummary <= 0 }"
          @click="openCODModal"
          :disabled="codStore.codSummary <= 0"
        >
          {{ t('cod.confirmReceive') }}
        </a-button>
      </div>
    </a-card>
    <!-- COD Transactions Table -->
    <a-card>
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            {{ t('cod.listLabel') }}
                <a-tag color="red" class="!text-base !px-3 !py-1 !rounded-full !font-bold !ml-2">
              {{ codStore.totalQty?.toLocaleString() || 0 }}
            </a-tag>
            <!-- <span v-if="searchQuery" class="text-gray-500 text-sm">
              (ຄົ້ນຫາຈາກ {{ codStore.totalQty }} ລາຍການ)
            </span> -->
          </p>
        </div>
        <div class="flex items-center gap-4">
          <!--          <div>-->
          <!--            <Pagination-->
          <!--                :pagination="codStore.pagination"-->
          <!--                :pageSize="codStore.pagination.pageSize"-->
          <!--                :currentPage="codStore.pagination.currentPage"-->
          <!--                :totalItems="10"-->
          <!--                @paginate="handlePaginate"-->
          <!--            />-->
          <!--          </div>-->
          <div>
            <Pagination
              :pagination="codStore.pagination"
              @paginate="handlePaginate"
              @pageSizeChange="handlePageSizeChange"
            />
          </div>
          <!--          <a-pagination v-model:current="codStore.pagination.current" :total="codStore.pagination.total" :pageSize="codStore.pagination.pageSize" show-less-items />-->
          <!-- Search Input -->
          <div class="relative w-90">
            <a-input-search
              v-model:value="searchQuery"
              :placeholder="t('cod.searchTrackingNumber')"
              class="!w-full !pl-10 text-left"
              @search="handleSearch"
              @pressEnter="handleSearch"
            >
              <template #enterButton>
                <a-button class="!bg-blue-600 !border-blue-600 !text-white hover:!bg-blue-700">
                  <SearchOutlined />
                </a-button>
              </template>
            </a-input-search>
          </div>
                  <a-button
          type="primary"
          class="!bg-green-600 !text-white"
          :class="{ 'btn-disabled': codStore.codSummary <= 0 }"
          @click="exportCodSummary"
          :disabled="codStore.codSummary <= 0 || exportStore.codExportLoading.summary"
          :loading="exportStore.codExportLoading.summary"
        >
          {{ exportStore.codExportLoading.summary ? `${exportStore.codExportProgress.summary || 0}% ${t('common.exportExcel')} ...` : t('common.exportExcel') }}
        </a-button>
        </div>
      </div>
      <a-table
        :columns="columns"
        :data-source="filteredData"
        :pagination="false"
        :loading="codStore.loading"
        :scroll="{ x: 1200 }"
      >
        <template #bodyCell="{ column, record, index }">
          <!-- Index Column -->
          <template v-if="column.key === 'index'">
            {{ (codStore.pagination.currentPage - 1) * codStore.pagination.pageSize + index + 1 }}
          </template>
          <!-- Shipment Number -->
          <template v-if="column.key === 'shipment_number'">
            {{ record.shipment?.shipment_number || "-" }}
          </template>

          <!-- Sender -->
          <template v-if="column.key === 'sender'">
            {{ record.shipment?.sender_customer?.account_name || "-" }}
          </template>

          <!-- End Branch -->
          <template v-if="column.key === 'end_branch'">
            {{ record.shipment?.end_branch?.name || "-" }}
          </template>

          <!-- Paid -->
          <template v-if="column.key === 'paid'">
            {{ record.paid ? `${record.paid.toLocaleString()} ${t('cod.kip')}` : "-" }}
          </template>

          <!--          &lt;!&ndash; Status &ndash;&gt;-->
          <!--          <template v-if="column.key === 'status'">-->
          <!--            <a-tag :color="record.status === 'complete' ? 'green' : 'red'">-->
          <!--              {{ record.status }}-->
          <!--            </a-tag>-->
          <!--          </template>-->
          <template v-if="column.key === 'parcel_category'">
            {{
              record?.shipment?.parcel_in_shipment?.parcel?.parcel_category
                ?.name || "-"
            }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import Pagination from "@/components/Pagination.vue";
import { useModalStore } from "@/stores/useModalStore";
import { useCodStore } from "@/stores/cod/codStore";
import { useExportStore } from "@/stores/useExportStore";
import { makeCodSummaryColumns } from "@/utils/tableColumns";
import { formatDate } from "@/utils/format";
import { SearchOutlined } from "@ant-design/icons-vue";

const { t } = useI18n();
const searchQuery = ref("");
const modalStore = useModalStore();
const codStore = useCodStore();
const exportStore = useExportStore();

const openCODModal = () => {
  modalStore.showModal({
    totalAmount: codStore.codSummary,
    codAmount: codStore.codSummary,
    codRate: codStore.cod_fee_percent,
    transferFee: codStore.transferFee,
    bankAccount: codStore.codList[0]?.shipment?.sender_customer?.account_number,
    bankOwner: codStore.codList[0]?.shipment?.sender_customer?.account_name,
    receiveDate: codStore.estimate_receive_date,
  });
};

const columns = computed(() => makeCodSummaryColumns(t));

// Filter data based on search query
const filteredData = computed(() => {
  if (!searchQuery.value) {
    return codStore.codList;
  }
  
  return codStore.codList.filter((item: any) => {
    const shipmentNumber = item.shipment?.shipment_number?.toLowerCase() || '';
    const query = searchQuery.value.toLowerCase();
    return shipmentNumber.includes(query);
  });
});

// Handle search functionality
const handleSearch = (value: string) => {
  searchQuery.value = value;
};

// Export function for COD summary
const exportCodSummary = async () => {
  try {
    await exportStore.exportCod({  // Add date range logic if needed
      status: "summary" // Or appropriate status
    });
  } catch (error) {
    console.error("Export failed:", error);
  }
};
// ✅ Handle Page Change with Cursor
const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  if (direction === 'next') {
    codStore.pagination.currentPage++;
  } else if (direction === 'prev') {
    codStore.pagination.currentPage = Math.max(1, codStore.pagination.currentPage - 1);
  }
  codStore.fetchCodData(cursor);
};

// Handle page size change
const handlePageSizeChange = (newSize: number) => {
  codStore.pagination.pageSize = newSize;
  codStore.pagination.currentPage = 1;
  codStore.fetchCodData();
};
const confirmCOD = (cursor: string) => {
  codStore.fetchCodData(cursor);
};
onMounted(async () => {
  await codStore.fetchCodData();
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
button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
</style>
