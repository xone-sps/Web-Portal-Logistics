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
                placeholder="ມື້ເລີ່ມຕົ້ນ"
                class="!mr-3"
                style="width: 200px"
                format="DD-MM-YYYY"
                :disabled-date="disableStartDate"
              />
              <a-date-picker
                v-model:value="codStore.endDate"
                placeholder="ມື້ສິ້ນສຸດ"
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
                ຄົ້ນຫາ
              </a-button>
              <a-button
                type="primary"
                class="clear-button"
                @click="codStore.clearSearch"
              >
                ລົບການຄົ້ນຫາ
              </a-button>
            </div>
            <!--            <a-button type="primary" class="export-button !text-white" @click="exportExcel">-->
            <!--              Export Excel-->
            <!--            </a-button>-->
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
      >
        <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'estimate_receive_date'">
    {{ record.estimate_receive_date ? dayjs(record.estimate_receive_date).format('DD-MM-YYYY') : '-' }}
  </template>
          <template v-if="column.key === 'details'">
            <a-button type="link" @click="handleViewDetails(record.id)">
              <EyeOutlined class="!text-green-500 text-xl cursor-pointer" />
            </a-button>
            <a-button 
              type="link" 
              :loading="loadingStates[record.id] || false" 
              @click="handleExport(record.id)"
            >
              <FileExcelOutlined class="!text-green-500 text-xl cursor-pointer" />
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive } from "vue";
import { useExportStore } from "@/stores/useExportStore";
import Pagination from "@/components/Pagination.vue";
import { EyeOutlined,FileExcelOutlined} from "@ant-design/icons-vue";
import { useRouter,useRoute } from "vue-router";
import { useCodStore } from "@/stores/cod/codStore";
import { pendingCodColumns } from "@/utils/tableColumns";
import dayjs from "dayjs";

const exportStore = useExportStore();
const router = useRouter();
const route = useRoute();
const searchQuery = ref("");
const codStore = useCodStore();

// Create a reactive object to track loading states for each row
const loadingStates = reactive<Record<string, boolean>>({});

const columns = pendingCodColumns;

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

const searching = () => {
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
});

async function handleViewDetails(id: string) {
    await codStore.viewDetails(id, router);
}
</script>

<style scoped></style>
