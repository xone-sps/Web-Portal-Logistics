<template>
  <div class="!bg-white px-6 pb-2">
    <!-- Breadcrumb Component -->
    <Breadcrumb />
  </div>
  <div class="p-2">
    <!-- Header Section -->
    <a-card class="!mb-1">
      <div class="flex justify-between items-center">
        <div>
          <p class="text-lg font-bold">
            {{ codStore.codDetail.invoice_number }}​​​    
          </p>
        </div>
        <!-- <a-button
          type="default"
          class="!bg-orange-500 !text-white rounded-md px-4 py-2"
        >
          ລໍຖ້າການໂອນ
        </a-button> -->
      </div>
    </a-card>

    <!-- Summary Section -->
    <a-card class="!mb-1">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <p class="text-gray-500">ຍອດລວມສຸດທິ</p>
          <p class="text-red-600 text-base sm:text-lg md:text-lg lg:text-xl font-bold">
            {{
              codStore.codDetail.total_price
                ? new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(codStore.codDetail.total_price)
                : "-"
            }}
            LAK
          </p>
        </div>
        <div>
          <p class="text-gray-500">ຍອດ COD ທັງໝົດ</p>
          <p class="text-base sm:text-lg md:text-lg lg:text-lg font-bold">
            {{
              codStore.codDetail.sub_total_price
                ? new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(codStore.codDetail.sub_total_price)
                : "-"
            }}
            LAK
          </p>
        </div>
        <div>
          <p class="text-gray-500">ຈະໄດ້ຮັບເງິນໃນວັນທີ</p>
          <p class="text-base sm:text-lg md:text-lg lg:text-lg">
               {{ codStore.codDetail.estimate_receive_date ? dayjs(codStore.codDetail.estimate_receive_date).format('DD-MM-YYYY') : '-' }}
          </p>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <p class="text-gray-500">ຄ່າທໍານຽມ COD</p>
          <p class="text-base sm:text-lg md:text-lg lg:text-lg">
            {{
              codStore.codDetail.cod_fee_percent
                ? new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(codStore.codDetail.cod_fee_percent)
                : "-"
            }}
            %
          </p>
        </div>
        <div>
          <p class="text-gray-500">ຄ່າທໍານຽມໂອນ</p>
          <p class="text-base sm:text-lg md:text-lg lg:text-lg">
            {{
              codStore.codDetail.transfer_fee
                ? new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(codStore.codDetail.transfer_fee)
                : "-"
            }}
            LAK
          </p>
        </div>
      </div>
    </a-card>

    <!-- COD Transactions Table -->
    <a-card>
      <div class="flex justify-between items-center mb-4">
        <p class="text-lg font-semibold">
          ລາຍການພັດສະດຸ
          <span class="text-red-500">
            {{ codStore.totalQty }}
          </span>
          <span v-if="searchQuery" class="text-gray-500 text-sm">
            (ຄົ້ນຫາຈາກ {{ codStore.codDetail.data ? codStore.codDetail.data.length : 0 }} ລາຍການ)
          </span>
        </p>
        <div class="flex items-center gap-4">
            <Pagination
              :pagination="codStore.pagination"
              @paginate="handlePaginate"
              @pageSizeChange="handlePageSizeChange"
            />
          <!-- <a-pagination v-model:current="pagination.current" :total="pagination.total" :pageSize="pagination.pageSize" show-less-items /> -->
          <a-input-search
            v-model:value="searchQuery"
            placeholder="ຄົ້ນຫາເລກພັດສະດຸ"
            class="!w-72"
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
      </div>
      <a-table
        :columns="columns"
        :data-source="filteredData"
        :loading="codStore.loading"
        :pagination="false"
        :scroll="{ x: 1200 }"
      >
           <template #bodyCell="{ column, record, index }">
          <!-- Index Column -->
          <template v-if="column.key === 'index'">
            {{ (codStore.pagination.currentPage - 1) * codStore.pagination.pageSize + index + 1 }}
          </template>
          <!-- Customize Detail Column -->
          <template v-if="column.key === 'details'">
            <a-button type="link" @click="viewParcelDetails(record.shipment_payment.shipment.shipment_number)">
              <EyeOutlined class="!text-green-500 text-xl cursor-pointer" />
            </a-button>
          </template>
        </template>
  
      </a-table>
    </a-card>

    <!-- Tracking Sidebar -->
    <TrackingView 
      v-model="openTracking"
      :title="`ລາຍລະອຽດພັດສະດຸ - ${selectedTrackingId}`"
      :parcel-data="shipmentInfo"
      :tracking-events="trackingEvents"
      @update:modelValue="openTracking = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { EyeOutlined, SearchOutlined } from "@ant-design/icons-vue";
import Pagination from "@/components/Pagination.vue";
import { useRoute } from "vue-router";
import Breadcrumb from "@/components/breadcrumb.vue";
import { useCodStore } from "@/stores/cod/codStore";
import { useRouter } from "vue-router";
import dayjs from "dayjs";
import TrackingView from "@/components/modals/TrackingView.vue";
import { useTracking } from "@/composables/useTracking";

const codStore = useCodStore();
const route = useRoute();
const searchQuery = ref("");
const router = useRouter();
const selectedTrackingId = ref("");
const { openTracking, shipmentInfo, trackingEvents, fetchTracking } = useTracking();

// Filter data based on search query
const filteredData = computed(() => {
  if (!searchQuery.value || !codStore.codDetail.data) {
    return codStore.codDetail.data || [];
  }
  
  return codStore.codDetail.data.filter((item: any) => {
    const shipmentNumber = item.shipment_payment?.shipment?.shipment_number?.toLowerCase() || '';
    const query = searchQuery.value.toLowerCase();
    return shipmentNumber.includes(query);
  });
});

// Handle search functionality
const handleSearch = (value: string) => {
  searchQuery.value = value;
};

// Handle pagination
const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  if (direction === 'next') {
    codStore.pagination.currentPage++;
  } else {
    codStore.pagination.currentPage = Math.max(1, codStore.pagination.currentPage - 1);
  }
  const idParam = route.params?.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  codStore.fetchCodDetail(id as string, { cursor });
};

// Handle page size change
const handlePageSizeChange = (newSize: number) => {
  codStore.pagination.pageSize = newSize;
  codStore.pagination.currentPage = 1;
  const idParam = route.params?.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  codStore.fetchCodDetail(id as string);
};

const columns = [
  {
    title: "ລຳດັບ",
    key: "index",
    width: "70px",
    align: "center" as const,
  },
  {
    title: "ເລກພັດສະດຸ",
    dataIndex: ["shipment_payment", "shipment", "shipment_number"],
    key: "shipment",
  },
  {
    title: "ປະເພດພັດສະດຸ",
    dataIndex: [
      "shipment_payment",
      "shipment",
      "parcel_in_shipment",
      "parcel",
      // "parcel_category",
      "name",
    ],
    key: "shipment",
  },
  {
    title: "COD",
    dataIndex: ["shipment_payment", "paid"],
    key: "shipment",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
  // {
  //   title: "ສາຂາສົ່ງອອກ",
  //   dataIndex: [
  //     "shipment_payment",
  //     "shipment",
  //     "parcel_in_shipment",
  //     "parcel",
  //     "parcel_category",
  //     "name",
  //   ],
  //   key: "shipment",
  // },
  {
    title: "ສາຂາປາຍທາງ",
    dataIndex: ["shipment_payment", "shipment", "end_branch", "name"],
    key: "end_branch",
  },
  {
    title: "ວັນທີສົ່ງບິນ",
    dataIndex: ["shipment_payment", "shipment", "start_date_actual"],
    key: "start_date_actual",
  },
  {
    title: "ເບິ່ງບິນ",
    dataIndex: ["details", "details", "details"],
    key: "details",
  },
];

const viewParcelDetails = async (trackingId: string) => {
  selectedTrackingId.value = trackingId;
  
  try {
    if (trackingId) {
      // Use the composable's fetchTracking method
      await fetchTracking(trackingId);
      // The composable automatically updates shipmentInfo and trackingEvents
      // Open the modal manually
      openTracking.value = true;
    } else {
      console.error("No tracking ID provided");
    }
  } catch (error) {
    // Error handling is already done in the composable
    console.error("Tracking error:", error);
  }
};

onMounted(async () => {
  const idParam = route.params?.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  await codStore.fetchCodDetail(id as string);
});
</script>

<style scoped>
:deep(.ant-tabs-tab-active) {
  font-weight: bold !important;
}

:deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #e00c16 !important; /* Custom active tab color */
  font-size: 15px !important;
}

:deep(.ant-tabs-ink-bar) {
  height: 3px !important; /* Thicker bottom border */
  background-color: #e00c16 !important; /* Custom red border */
  border-radius: 2px;
}
</style>
