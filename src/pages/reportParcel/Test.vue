<template>
  <div class="px-3">
    <!-- Receiver Address Table -->
<a-card class="!mb-1">
  <div class="flex">
          <a-date-picker
            v-model:value="startDate"
            placeholder="ມື້ເລີ່ມຕົ້ນ"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
            :disabled-date="disableStartDate"
          />
          <a-date-picker
            v-model:value="endDate"
            placeholder="ມື້ສິ້ນສຸດ"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
            :disabled-date="disableEndDate"
          />
          <a-select
            v-model:value="parcelType"
            placeholder="ສະຖານະ"
            class="!mr-3"
            style="width: 220px"
          >
            <a-select-option value="">ທັງໝົດ</a-select-option>
            <a-select-option value="pending">ລໍຖ້າດຳເນີນການ</a-select-option>
            <a-select-option value="resolved">ແກ້ໄຂແລ້ວ</a-select-option>
          </a-select>
          <a-button
            type="primary"
            class="search-button !text-white !mr-4 !bg-blue-500"
            @click="handleSearch"
          >
            ຄົ້ນຫາ
          </a-button>
          <a-button type="primary" class="clear-button" @click="clearSearch">
            <ClearOutlined class="!mr-1" />
            ລົບການຄົ້ນຫາ
          </a-button>
        </div>

</a-card>
 
    <a-card>
      <div class="flex justify-between items-center !mb-4">
       <div class="">
         <p class="text-gray-500">ສະແດງ ລາຍການ {{ pagination.total_items }} ລາຍການ</p>
       </div>

        <!-- Pagination & Search -->
        <div class="flex items-center gap-4">
          <!-- Pagination -->
          <Pagination
            :pagination="pagination"
            @paginate="onPaginate"
          />
          <!-- Search Input -->
          <div class="relative w-80">
            <a-input-search
                v-model:value="searchQuery"
                placeholder="ຄົ້ນຫາເລກບິນ, ຊື່ລູກຄ້າ..."
                class="!w-full !pl-10 text-left"
                @search="onSearch"
            >
              <template #enterButton>
                <a-button class="!bg-blue-500 !border-blue-600 !text-white hover:!bg-blue-400">
                  <SearchOutlined />
                </a-button>
              </template>
            </a-input-search>
          </div>
          <div>
            <a-button type="primary" class="!bg-red-500 !text-white" @click="openAddModal">
              <PlusOutlined class="!text-white text-xl cursor-pointer" />
            </a-button>
          </div>
        </div>
      </div>

      <!-- Table -->
      <a-table
        :columns="columns"
        :data-source="issueParcels"
        :pagination="false"
        :loading="loading"
        :scroll="{ x: 1200 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <!-- Display formatted date -->
          <template v-if="column.key === 'created_at'">
            {{ formatDate(record.created_at) }}
          </template>
          
          <!-- Display status with color -->
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'resolved' ? 'green' : record.status === 'pending' ? 'orange' : 'red'">
              {{ record.status }}
            </a-tag>
          </template>

          <!-- Display issue type with color -->
          <template v-if="column.key === 'issue_type'">
            <a-tag color="blue">
              {{ record.issue_type }}
            </a-tag>
          </template>

          <!-- Truncate description if too long -->
          <template v-if="column.key === 'description'">
            <div class="max-w-xs">
              <span :title="record.description" class="truncate block">
                {{ record.description || 'ບໍ່ມີລາຍລະອຽດ' }}
              </span>
            </div>
          </template>

          <!-- Action buttons -->
          <template v-if="column.key === 'action'">
            <a-button type="link" @click="editIssue(record)" :loading="loading">
              <EditOutlined class="text-[#16A34A] text-xl cursor-pointer" />
            </a-button>
            <a-popconfirm
              title="ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລົບ?"
              ok-text="ແມ່ນ"
              cancel-text="ບໍ່"
              @confirm="deleteIssue(record.id)"
            >
              <a-button type="link" :loading="loading">
                <DeleteOutlined class="!text-red-500 text-xl cursor-pointer" />
              </a-button>
            </a-popconfirm>
          </template>
        </template>

      </a-table>
    </a-card>
    
    <!-- Issue Report Modal (placeholder for future implementation) -->
    <a-modal
      v-model:open="isModalOpen"
      title="ລາຍງານບັນຫາພັດສະດຸ"
      @ok="closeModal"
      @cancel="closeModal"
    >
      <p>Modal for reporting issue parcels (to be implemented)</p>
    </a-modal>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined, ClearOutlined } from "@ant-design/icons-vue";
import { api } from '@/plugins/axios';
import Pagination from "@/components/Pagination.vue";
import { debounce } from "lodash";
import dayjs, { Dayjs } from "dayjs";
import { formatDate } from "@/utils/format";
import { message } from "ant-design-vue";

// Issue Parcel API Types
interface IssueParcel {
  id: number;
  bill_number: string;
  issue_type: string;
  status: string;
  created_at: string;
  description?: string;
  customer_name?: string;
  customer_phone?: string;
  branch_name?: string;
}

interface IssueParcelResponse {
  data: IssueParcel[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    per_page: number;
  };
}

// Issue Parcel API Function
const getMyIssueParcelFilter = async (
  langCode: string, 
  filter: string
): Promise<IssueParcelResponse | null> => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await api.get(`/injured-parcel${filter}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Locale': langCode,
      },
      timeout: 60000,
    });

    return response.data;
    
  } catch (error: any) {
    console.error('Error fetching issue parcels:', error);
    
    if (error.response?.status === 401) {
      message.error('Unauthorized - please login again');
    } else if (error.response?.status === 404) {
      message.error('Endpoint not found');
    } else {
      message.error('Failed to fetch issue parcels');
    }
    
    return null;
  }
};

// Reactive state
const startDate = ref<Dayjs>(dayjs().subtract(1, "day"));
const endDate = ref<Dayjs>(dayjs());
const parcelType = ref(""); // Empty string for "all"
const searchQuery = ref("");
const loading = ref(false);
const isModalOpen = ref(false);

// Issue parcels data
const issueParcels = ref<IssueParcel[]>([]);
const pagination = ref({
  current_page: 1,
  total_pages: 1,
  total_items: 0,
  per_page: 20
});

// Current language (you might want to get this from a store or composable)
const currentLang = ref('lo');

const columns = [
  { title: "ລຳດັບ", dataIndex: "id", key: "id", width: 80 },
  { title: "ເລກບິນ", dataIndex: "bill_number", key: "bill_number", width: 150 },
  { title: "ປະເພດບັນຫາ", dataIndex: "issue_type", key: "issue_type", width: 150 },
  { title: "ສະຖານະ", dataIndex: "status", key: "status", width: 120 },
  { title: "ຊື່ລູກຄ້າ", dataIndex: "customer_name", key: "customer_name", width: 150 },
  { title: "ເບີໂທ", dataIndex: "customer_phone", key: "customer_phone", width: 120 },
  { title: "ສາຂາ", dataIndex: "branch_name", key: "branch_name", width: 120 },
  { title: "ວັນທີ", dataIndex: "created_at", key: "created_at", width: 120 },
  { title: "ລາຍລະອຽດ", dataIndex: "description", key: "description" },
  {
    title: "ຈັດການ",
    key: "action",
    align: "center" as const,
    width: 120,
  },
];


// Disable dates for the Start Date picker
const disableStartDate = (current: Date) => {
  if (!endDate.value) {
    return false; // If no endDate is selected, allow all dates
  }
  return current > new Date(formatDate(endDate.value)); // Disable dates after the selected endDate
};

// Disable dates for the End Date picker
const disableEndDate = (current: Date) => {
  if (!startDate.value) {
    return false; // If no startDate is selected, allow all dates
  }
  return current < new Date(formatDate(startDate.value)); // Disable dates before the selected startDate
};


// Fetch issue parcels with filters
const fetchIssueParcels = async (page: number = 1) => {
  loading.value = true;
  try {
    // Build filter query - format: ?status=$status&start_date=$startDateFormat&end_date=$endDateFormat
    let filter = `?page=${page}&per_page=${pagination.value.per_page}`;
    
    // Add status filter
    if (parcelType.value) {
      filter += `&status=${parcelType.value}`;
    }
    
    // Add date filters
    if (startDate.value) {
      filter += `&start_date=${formatDate(startDate.value)}`;
    }
    if (endDate.value) {
      filter += `&end_date=${formatDate(endDate.value)}`;
    }
    
    // Add search query
    if (searchQuery.value.trim()) {
      filter += `&search=${encodeURIComponent(searchQuery.value.trim())}`;
    }
    
    const response = await getMyIssueParcelFilter(currentLang.value, filter);
    
    if (response) {
      issueParcels.value = response.data;
      pagination.value = response.pagination;
    }
  } catch (error) {
    console.error('Error fetching issue parcels:', error);
    message.error('ເກີດຂໍ້ຜິດພາດໃນການໂຫຼດຂໍ້ມູນ');
  } finally {
    loading.value = false;
  }
};

// Debounced search function
const debouncedSearch = debounce(async (query: string) => {
  await fetchIssueParcels(1); // Reset to page 1 when searching
}, 500);

// Event handlers
const onSearch = (value: string) => {
  debouncedSearch(value);
};

const onPaginate = async (page: number) => {
  await fetchIssueParcels(page);
};

const handleSearch = async () => {
  await fetchIssueParcels(1);
};

const clearSearch = async () => {
  startDate.value = dayjs().subtract(3, "month");
  endDate.value = dayjs();
  parcelType.value = ""; // Reset to empty string for "all"
  searchQuery.value = "";
  await fetchIssueParcels(1);
};

const openAddModal = () => {
  isModalOpen.value = true;
};

const editIssue = async (record: IssueParcel) => {
  try {
    // Handle editing issue parcel
    console.log('Edit issue parcel:', record);
    // You can implement edit functionality here
  } catch (error) {
    console.error("Error loading issue parcel for edit:", error);
  }
};

const deleteIssue = async (id: number) => {
  try {
    // Handle deleting issue parcel
    console.log('Delete issue parcel:', id);
    // You can implement delete functionality here
    message.success('ລົບຂໍ້ມູນສຳເລັດ');
    await fetchIssueParcels(pagination.value.current_page);
  } catch (error) {
    console.error("Error deleting issue parcel:", error);
    message.error('ເກີດຂໍ້ຜິດພາດໃນການລົບຂໍ້ມູນ');
  }
};

const closeModal = () => {
  isModalOpen.value = false;
};

// Initialize data
onMounted(async () => {
  await fetchIssueParcels();
});
</script>

<style scoped>
</style>
