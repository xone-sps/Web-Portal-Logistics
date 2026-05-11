<template>
  <div class="px-3">
    <!-- Pending COD Table -->
    <a-card>
      <div class="flex justify-between items-center !mb-4">
        <!--       <div class="">-->
        <!--const searching = () => {
  codStore.fetchCodStatusData({
    status: "pending",
    startDate: codStore.startDate,
    endDate: codStore.endDate,
  });
};

// ✅ Handle Page Change with Cursor
const handlePaginate = (cursor: string) => {
  codStore.fetchCodStatusData({ status: "pending", cursor: cursor });
};

// ✅ Force refresh data when component mounts
onMounted(async () => {
  // Clear any existing data and fetch fresh data
  codStore.codListStatus = [];
  await codStore.fetchCodStatusData({ status: "pending" });
});lass="text-lg font-semibold">ລາຍການລໍຖ້າການໂອນ</h2>-->
        <!--         <p class="text-gray-500">ສະແດງ 1-10 ຈາກ 100 ລາຍການ</p>-->
        <!--       </div>-->

        <div>
          <Pagination
            :pagination="codStore.pagination"
            @paginate="handlePaginate"
            @pageSizeChange="handlePageSizeChange"
          />
        </div>

        <!-- Pagination & Search -->
        <div class="flex items-center gap-4">
          <!-- Pagination -->
          <div>
            <!--            <div>-->
            <!--              <Pagination  :pagination="codStore.pagination"-->
            <!--                           @paginate="handlePaginate"/>-->
            <!--            </div>-->
          </div>
          <div class="flex justify-between items-center">
            <div class="flex">
              <a-date-picker
                v-model:value="codStore.startDate"
                :placeholder="t('cod.startDate')"
                class="!mr-3"
                style="width: 200px"
                format="DD-MM-YYYY"
                :disabled-date="disableStartDate"
              />
              <a-date-picker
                v-model:value="codStore.endDate"
                :placeholder="t('cod.endDate')"
                class="!mr-3"
                style="width: 200px"
                format="DD-MM-YYYY"
                :disabled-date="disableEndDate"
              />
              <a-button
                type="primary"
                class="search-button !bg-blue-500 !text-white !mr-4"
                @click="searching"
              >
                {{ t('common.search') }}
              </a-button>
              <a-button
                type="primary"
                class="clear-button !mr-4"
                @click="codStore.clearSearch"
              >
                <ClearOutlined class="!mr-1" />
                {{ t('cod.clearSearch') }}
              </a-button>
              <!-- Export Button with Progress -->
               
              <a-button
                type="primary"
                class="!bg-green-600 !text-white"
                @click="exportAllCod"
                :disabled="exportStore.codExportLoading.pending"
                :loading="exportStore.codExportLoading.pending"
              >
                <FileExcelOutlined v-if="!exportStore.codExportLoading.pending" class="!mr-1" />
                {{ exportStore.codExportLoading.pending ? `${exportStore.codExportProgress.pending || 0}% ${t('common.exportExcel')} ...` : t('common.exportExcel') }}
              </a-button>
            </div>
          </div>
          <!-- Search Input -->
          <!--          <div class="relative w-80">-->
          <!--            <a-input-search-->
          <!--                v-model:value="searchQuery"-->
          <!--                placeholder="Search"-->
          <!--                class="!w-full !pl-10 1text-left"-->
          <!--            />-->
          <!--          </div>-->
        </div>
      </div>

      <!-- Table -->
      <a-table
        :columns="columns"
        :data-source="codStore.codListStatus"
        :pagination="false"
        :loading="codStore.loading"
        :scroll="{ x: 1200 }"
      >
        <template #bodyCell="{ column, record, index }">
          <!-- Index Column -->
          <template v-if="column.key === 'index'">
            {{ (codStore.pagination.currentPage - 1) * codStore.pagination.pageSize + index + 1 }}
          </template>
          <template v-if="column.key === 'estimate_receive_date'">
            {{ record.estimate_receive_date ? dayjs(record.estimate_receive_date, 'DD-MM-YYYY HH:mm:ss').format('DD-MM-YYYY') : '-' }}
          </template>
          <template v-if="column.key === 'details'">
            <a-button type="link" @click="handleViewDetails(record.id)">
              <EyeOutlined class="!text-green-500 text-xl cursor-pointer" />
            </a-button>
            <!-- <a-button
              type="link"
              :loading="loadingStates[record.id] || false"
              :disabled="loadingStates[record.id] || false"
              @click="handleExport(record.id)"
            >
              <template v-if="loadingStates[record.id]">
                <span class="text-green-500 text-sm">Exporting... {{ exportStore.codExportProgress.pending || 0 }}%</span>
              </template>
              <FileExcelOutlined v-else class="!text-green-500 text-xl cursor-pointer" />
            </a-button> -->
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import { useExportStore } from "@/stores/useExportStore";
import Pagination from "@/components/Pagination.vue";
import { EyeOutlined, FileExcelOutlined, ClearOutlined } from "@ant-design/icons-vue";
import { useRouter,useRoute } from "vue-router";
import { useCodStore } from "@/stores/cod/codStore";
import { makePendingCodColumns } from "@/utils/tableColumns";
import dayjs from "dayjs";

const { t } = useI18n();
const exportStore = useExportStore();
const router = useRouter();
const route = useRoute();
const searchQuery = ref("");
const codStore = useCodStore();

// Create a reactive object to track loading states for each row
const loadingStates = reactive<Record<string, boolean>>({});

const columns = computed(() => makePendingCodColumns(t));

// Disable dates for the Start Date picker
const disableStartDate = (current: Date) => {
  if (!codStore.endDate) {
    return false; // If no endDate is selected, allow all dates
  }
  return current > new Date(codStore.endDate); // Disable dates after the selected endDate
};

// Disable dates for the End Date picker
const disableEndDate = (current: Date) => {
  if (!codStore.startDate) {
    return false; // If no startDate is selected, allow all dates
  }
  return current < new Date(codStore.startDate); // Disable dates before the selected startDate
};

const handleExport = async (id: string): Promise<void> => {
  try {
    // Set loading state for this specific row
    loadingStates[id] = true;

    await exportStore.exportCod({
      startDate: codStore.startDate,
      endDate: codStore.endDate,
      status: "pending",
    });
  } catch (error) {
    console.error("Export COD error:", error);
  } finally {
    // Clear loading state for this specific row
    loadingStates[id] = false;
  }
};

// Export all COD data with progress
const exportAllCod = async (): Promise<void> => {
  try {
    await exportStore.exportCod({
      startDate: codStore.startDate,
      endDate: codStore.endDate,
      status: "pending",
    });
  } catch (error) {
    console.error("Export COD error:", error);
  }
};

const searching = () => {
  codStore.fetchCodStatusData({
    status: "pending",
    startDate: codStore.startDate,
    endDate: codStore.endDate,
  });
};
// ✅ Handle Page Change with Cursor
const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  if (direction === 'next') {
    codStore.pagination.currentPage++;
  } else if (direction === 'prev') {
    codStore.pagination.currentPage = Math.max(1, codStore.pagination.currentPage - 1);
  }
  codStore.fetchCodStatusData({ status: "pending", cursor: cursor });
};

// Handle page size change
const handlePageSizeChange = (newSize: number) => {
  codStore.pagination.pageSize = newSize;
  codStore.pagination.currentPage = 1;
  codStore.fetchCodStatusData({ status: "pending" });
};

// ✅ Force refresh data when component mounts
onMounted(async () => {
  // Clear any existing data and fetch fresh data
  codStore.codListStatus = [];
  await codStore.fetchCodStatusData({ status: "pending" });
});

async function handleViewDetails(id: string) {
    await codStore.viewDetails(id, router);
}
</script>

<style scoped></style>
