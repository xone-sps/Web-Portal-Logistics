<template>
  <div class="px-3">
    <!-- Receiver Address Table -->
<a-card class="!mb-1">
  <div class="flex">
          <a-date-picker
            v-model:value="startDate"
            :placeholder="t('cod.startDate')"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
            :disabled-date="disableStartDate"
          />
          <a-date-picker
            v-model:value="endDate"
            :placeholder="t('cod.endDate')"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
            :disabled-date="disableEndDate"
          />
          <a-select
            v-model:value="status"
            :placeholder="t('report.statusLabel')"
            class="!mr-3"
            style="width: 220px"
          >
            <a-select-option value="">{{ t('report.statusAll') }}</a-select-option>
            <a-select-option value="pending">{{ t('report.statusPending') }}</a-select-option>
            <a-select-option value="resolved">{{ t('report.statusResolved') }}</a-select-option>
          </a-select>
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

</a-card>
 
    <a-card>
      <div class="flex justify-between items-center !mb-4">
       <div class="">
         <p class="text-gray-500">{{ t('selfDelivery.showItemsLabel', { count: issueParcels.length }) }}</p>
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
                :placeholder="t('report.searchPlaceholder')"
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
        <template #bodyCell="{ column, record, index }">
          <!-- Display row index -->
          <template v-if="column.key === 'index'">
            {{ index + 1 }}
          </template>

          <!-- Display formatted date -->
          <template v-if="column.key === 'created_at'">
            {{ formatDate(record.created_at) }}
          </template>

          <!-- Display shipment number -->
          <template v-if="column.key === 'shipment_number'">
            {{ record.shipment?.shipment_number || 'N/A' }}
          </template>
          
          <!-- Display customer name -->
          <template v-if="column.key === 'customer_name'">
            {{ record.customer?.name || 'N/A' }} {{ record.customer?.surname || '' }}
          </template>
          
          <!-- Display status with color -->
          <template v-if="column.key === 'status_name'">
            <a-tag :color="record.status === 4 ? 'green' : record.status === 1 ? 'orange' : 'red'">
              {{ record.status_name }}
            </a-tag>
          </template>

          <!-- Display issue type with color -->
          <template v-if="column.key === 'type_name'">
            <a-tag color="blue">
              {{ record.type_name }}
            </a-tag>
          </template>

          <!-- Display amount -->
          <template v-if="column.key === 'amount'">
            {{ record.amount?.toLocaleString() || '0' }} {{ t('report.kip') }}
          </template>

          <!-- Truncate description if too long -->
          <template v-if="column.key === 'description'">
            <div class="max-w-xs">
              <span :title="record.description" class="truncate block">
                {{ record.description || t('report.noDetails') }}
              </span>
            </div>
          </template>

          <!-- Action buttons -->
          <template v-if="column.key === 'action'">
            <a-popconfirm
              :title="t('common.confirmDelete')"
              :ok-text="t('common.yes')"
              :cancel-text="t('common.no')"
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
    
    <!-- Issue Report Drawer -->
    <a-drawer
      v-model:open="isDrawerOpen"
      :title="t('report.title')"
      placement="right"
      width="500"
      :closable="true"
      @close="closeDrawer"
    >
      <a-form
        layout="vertical"
        :model="createForm"
        @finish="submitCreateForm"
      >
        <!-- Shipment ID -->
        <a-form-item
          :label="t('report.invoiceLabel')"
          name="shipment_id"
          :rules="[{ required: true, message: t('report.invoicePlaceholder') }]"
        >
          <a-input
            v-model:value="createForm.shipment_id"
            :placeholder="t('report.invoiceLabel')"
            type="text"
          />
        </a-form-item>

        <!-- Issue Type -->
        <a-form-item
          :label="t('report.issueTypeLabel')"
          name="type"
        >
          <a-select
            v-model:value="createForm.type"
            :options="issueTypeOptions"
            :placeholder="t('report.issueTypePlaceholder')"
          />
        </a-form-item>

        <!-- Contact Number -->
        <a-form-item
          :label="t('report.contactPhoneLabel')"
          name="contact_number"
          :rules="[{ required: true, message: t('report.contactPhonePlaceholder') }]"
        >
          <a-input
            v-model:value="createForm.contact_number"
            :placeholder="t('report.contactPhonePlaceholder')"
          />
        </a-form-item>

        <!-- Description -->
        <a-form-item
          :label="t('report.descriptionLabel')"
          name="description"
          :rules="[{ required: true, message: t('report.descriptionRequired') }]"
        >
          <a-textarea
            v-model:value="createForm.description"
            :placeholder="t('report.descriptionPlaceholder')"
            :rows="4"
          />
        </a-form-item>

        <!-- Image Upload -->
        <a-form-item :label="t('report.imageLabel')">
          <a-upload
            list-type="picture-card"
            :file-list="createForm.images"
            @change="handleImageUpload"
            :before-upload="() => false"
            multiple
            accept="image/*"
          >
            <div>
              <PlusOutlined />
              <div class="mt-2">{{ t('report.uploadImage') }}</div>
            </div>
          </a-upload>
        </a-form-item>

        <!-- Submit Buttons -->
        <div class="flex justify-end gap-2 mt-6">
          <a-button @click="closeDrawer">
            {{ t('common.cancel') }}
          </a-button>
          <a-button
            type="primary"
            html-type="submit"
            :loading="formLoading"
            class="!bg-red-500 hover:!bg-red-600"
          >
            {{ t('report.submit') }}
          </a-button>
        </div>
      </a-form>
    </a-drawer>

    <!-- Issue Detail Modal -->
    <a-modal
      v-model:open="isDetailModalOpen"
      :title="t('report.detailTitle')"
      :width="900"
      @cancel="closeDetailModal"
      :footer="null"
    >
      <div v-if="selectedIssue" class="space-y-4">
        <!-- Issue ID -->
        <div class="border-b pb-3">
          <h3 class="text-lg font-semibold text-gray-700">{{ t('report.basicInfo') }}</h3>
        </div>

        <!-- Basic Info Grid -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-medium text-gray-600">{{ t('report.invoiceLabel') }}:</label>
            <p class="text-base font-semibold">{{ selectedIssue.shipment?.shipment_number || 'N/A' }}</p>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-600">{{ t('report.issueTypeLabel') }}:</label>
            <p class="text-base">
              <a-tag color="blue">{{ selectedIssue?.type_name }}</a-tag>
            </p>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-600">{{ t('report.statusLabel') }}:</label>
            <p class="text-base">
              <a-tag :color="selectedIssue.status === 4 ? 'green' : selectedIssue.status === 1 ? 'orange' : 'red'">
                {{ selectedIssue.status_name }}
              </a-tag>
            </p>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-600">{{ t('report.contactPhoneLabel') }}:</label>
            <p class="text-base">{{ selectedIssue.contact_number }}</p>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-600">{{ t('report.amountValue') }}:</label>
            <p class="text-base font-semibold text-green-600">{{ selectedIssue.amount?.toLocaleString() || '0' }} {{ t('report.kip') }}</p>
          </div>
        </div>

        <!-- Customer Info -->
        <div v-if="selectedIssue.customer" class="border-t pt-4">
          <h4 class="text-md font-semibold text-gray-700 mb-2">{{ t('report.senderInfo') }}</h4>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-gray-600">{{ t('common.name') }}:</label>
              <p class="text-base">{{ selectedIssue.customer.name }} {{ selectedIssue.customer.surname }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ t('common.phone') }}:</label>
              <p class="text-base">{{ selectedIssue.customer.tel }}</p>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="border-t pt-4">
          <h4 class="text-md font-semibold text-gray-700 mb-2">{{ t('report.descriptionLabel') }}</h4>
          <div class="bg-gray-50 p-4 rounded-lg">
            <p class="text-base text-gray-700">{{ selectedIssue.description || t('report.noDetails') }}</p>
          </div>
        </div>

        <!-- Dates -->
        <div class="border-t pt-4">
          <h4 class="text-md font-semibold text-gray-700 mb-2">{{ t('cod.columnPaidDate') }}</h4>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-gray-600">{{ t('report.createdAt') }}:</label>
              <p class="text-base">{{ formatDate(selectedIssue.created_at) }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">{{ t('report.updatedAt') }}:</label>
              <p class="text-base">{{ formatDate(selectedIssue.updated_at) }}</p>
            </div>
          </div>
        </div>

        <!-- Images if any -->
        <div v-if="selectedIssue.images && selectedIssue.images.length > 0" class="border-t pt-4">
          <h4 class="text-md font-semibold text-gray-700 mb-2">{{ t('report.imageLabel') }}</h4>
          <div class="grid grid-cols-3 gap-2">
            <img 
              v-for="(image, index) in selectedIssue.images" 
              :key="image.id"
              :src="image.image_url"
              :alt="`Image ${index + 1}`"
              class="w-full h-100 object-cover rounded-lg border"
            />
          </div>
        </div>
      </div>

      <template #footer>
        <a-button @click="closeDetailModal">
          {{ t('report.close') }}
        </a-button>
      </template>
    </a-modal>

  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { DeleteOutlined, PlusOutlined, EyeOutlined, SearchOutlined, ClearOutlined } from "@ant-design/icons-vue";
import { api } from '@/plugins/axios';
import Pagination from "@/components/Pagination.vue";
import { debounce } from "lodash";
import dayjs, { Dayjs } from "dayjs";
import { formatDate } from "@/utils/format";
import { message } from "ant-design-vue";

const { t } = useI18n();



// Reactive state
const startDate = ref<Dayjs>(dayjs().subtract(1, "day"));
const endDate = ref<Dayjs>(dayjs());
const status = ref(""); // Empty string for "all"
const searchQuery = ref("");
const loading = ref(false);

// Form state for creating issue parcel
const isDrawerOpen = ref(false);
const formLoading = ref(false);
const createForm = ref({
  shipment_id: "",
  type: 1,
  contact_number: "",
  description: "",
  images: [] as File[]
});

// Detail modal state
const isDetailModalOpen = ref(false);
const detailLoading = ref(false);
const selectedIssue = ref<IssueParcel | null>(null);

// Issue type options (computed so labels react to locale)
const issueTypeOptions = computed(() => [
  { label: t('report.issueDamaged'), value: 1 },
  { label: t('report.issueLost'), value: 2 },
  { label: t('report.issueOther'), value: 3 }
]);

// Issue parcels data
const issueParcels = ref<IssueParcel[]>([]);
const pagination = ref({
  per_page: 20,
  next_cursor: null as string | null,
  prev_cursor: null as string | null,
  next_page_url: null as string | null,
  prev_page_url: null as string | null,
  total_items: 0
});

// Current language (you might want to get this from a store or composable)
const currentLang = ref('lo');

// Issue Parcel API Types
interface IssueParcel {
  id: number;
  amount: number;
  contact_number: string;
  created_at: string;
  updated_at: string;
  description: string;
  status: number;
  status_name: string;
  type: number;
  type_name: string;
  images?: Array<{
    id: number;
    injured_parcel_id: number;
    name: string;
    image_url: string;
  }>;
  shipment: {
    id: number;
    shipment_number: string;
  };
  customer: {
    id: number;
    name: string;
    surname: string;
    tel: string;
  };
}

interface IssueParcelResponse {
  data: {
    data: IssueParcel[];
    path: string;
    per_page: number;
    next_cursor: string | null;
    next_page_url: string | null;
    prev_cursor: string | null;
    prev_page_url: string | null;
  };
}

// Issue Parcel API Functions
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

// Create Issue Parcel API Function
const createIssueParcel = async (
  langCode: string,
  formData: {
    shipment_id: string;
    type: number;
    contact_number: string;
    description: string;
    images: File[];
  }
): Promise<boolean> => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const form = new FormData();
    form.append('shipment_id', formData.shipment_id);
    form.append('type', formData.type.toString());
    form.append('contact_number', formData.contact_number);
    form.append('description', formData.description);
    
    // Add images
    formData.images.forEach((image) => {
      form.append('images[]', image);
    });

    const response = await api.post('/injured-parcel', form, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Locale': langCode,
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000,
    });

    if (response.data) {
      message.success(t('report.submitSuccess'));
      return true;
    }
    
    return false;
    
  } catch (error: any) {
    console.error('Error creating issue parcel:', error);
    
    if (error.response?.status === 401) {
      message.error('Unauthorized - please login again');
    } else if (error.response?.status === 422) {
      message.error(t('report.invalidData'));
    } else {
      message.error(t('report.submitError'));
    }
    return false;
  }
};

// Delete Issue Parcel API Function
const deleteIssueParcel = async (
  langCode: string,
  id: number
): Promise<boolean> => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await api.delete(`/injured-parcel/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Locale': langCode,
      },
      timeout: 60000,
    });

    if (response.status === 200 || response.status === 204) {
      message.success(t('report.deleteSuccess'));
      return true;
    }
    
    return false;
    
  } catch (error: any) {
    console.error('Error deleting issue parcel:', error);
    
    if (error.response?.status === 401) {
      message.error('Unauthorized - please login again');
    } else if (error.response?.status === 404) {
      message.error(t('report.deleteNotFound'));
    } else if (error.response?.status === 403) {
      message.error(t('report.deleteForbidden'));
    } else {
      message.error(t('report.deleteError'));
    }
    
    return false;
  }
};

// Get Issue Parcel by ID API Function
const getMyIssueParcelByID = async (
  langCode: string,
  id: number
): Promise<IssueParcel | null> => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await api.get(`/injured-parcel/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Locale': langCode,
      },
      timeout: 60000,
    });

    if (response.data) {
      return response.data.data.data || response.data.data || response.data;
    }
    
    return null;
    
  } catch (error: any) {
    console.error('Error fetching issue parcel details:', error);
    
    if (error.response?.status === 401) {
      message.error('Unauthorized - please login again');
    } else if (error.response?.status === 404) {
      message.error(t('report.notFound'));
    } else {
      message.error(t('report.submitError'));
    }
    
    return null;
  }
};

const columns = computed(() => [
  { title: t('common.sequence'), key: "index", width: 80 },
  { title: t('report.columnIssueType'), dataIndex: "type_name", key: "type_name", width: 150 },
  { title: t('report.statusLabel'), key: "status_name", width: 120 },
  { title: t('report.columnCustomerName'), key: "customer_name", width: 150 },
  { title: t('common.phone'), dataIndex: "contact_number", key: "contact_number", width: 120 },
  { title: t('report.columnAmount'), key: "amount", width: 120 },
  { title: t('report.columnDate'), key: "created_at", width: 120 },
  { title: t('report.columnDescription'), dataIndex: "description", key: "description" },
  {
    title: t('common.actions'),
    key: "action",
    align: "center" as const,
    width: 120,
  },
]);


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
    if (status.value) {
      filter += `&status=${status.value}`;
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
      issueParcels.value = response.data.data || [];
      pagination.value = {
        per_page: response.data.per_page,
        next_cursor: response.data.next_cursor,
        prev_cursor: response.data.prev_cursor,
        next_page_url: response.data.next_page_url,
        prev_page_url: response.data.prev_page_url,
        total_items: response.data.data.length
      };
    }
  } catch (error) {
    console.error('Error fetching issue parcels:', error);
    message.error(t('report.submitError'));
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
  // For cursor-based pagination, we would need to modify this
  // For now, keeping it simple and just fetching first page
  await fetchIssueParcels(1);
};

const handleSearch = async () => {
  await fetchIssueParcels(1);
};

const clearSearch = async () => {
  startDate.value = dayjs().subtract(3, "month");
  endDate.value = dayjs();
  status.value = ""; // Reset to empty string for "all"
  searchQuery.value = "";
  await fetchIssueParcels(1);
};

const openAddModal = () => {
  isDrawerOpen.value = true;
};

const closeDrawer = () => {
  isDrawerOpen.value = false;
  resetCreateForm();
};

const resetCreateForm = () => {
  createForm.value = {
    shipment_id: "",
    type: 1,
    contact_number: "",
    description: "",
    images: []
  };
};

const handleImageUpload = (info: any) => {
  const { fileList } = info;
  createForm.value.images = fileList.map((file: any) => file.originFileObj).filter(Boolean);
};

const submitCreateForm = async () => {
  formLoading.value = true;
  try {
    // Validate required fields
    if (!createForm.value.shipment_id) {
      message.error(t('report.invoicePlaceholder'));
      return;
    }
    if (!createForm.value.contact_number) {
      message.error(t('report.contactPhonePlaceholder'));
      return;
    }
    if (!createForm.value.description) {
      message.error(t('report.descriptionRequired'));
      return;
    }

    const success = await createIssueParcel(currentLang.value, {
      shipment_id: createForm.value.shipment_id,
      type: createForm.value.type,
      contact_number: createForm.value.contact_number,
      description: createForm.value.description,
      images: createForm.value.images
    });

    if (success) {
      closeDrawer();
      await fetchIssueParcels(1); // Refresh the list
    }
  } catch (error) {
    console.error('Error submitting form:', error);
  } finally {
    formLoading.value = false;
  }
};


const viewIssueDetail = async (id: number) => {
  detailLoading.value = true;
  try {
    const issueDetail = await getMyIssueParcelByID(currentLang.value, id);
    if (issueDetail) {
      selectedIssue.value = issueDetail;
      isDetailModalOpen.value = true;
    }
  } catch (error) {
    console.error("Error loading issue parcel details:", error);
  } finally {
    detailLoading.value = false;
  }
};

const closeDetailModal = () => {
  isDetailModalOpen.value = false;
  selectedIssue.value = null;
};

const deleteIssue = async (id: number) => {
  try {
    const success = await deleteIssueParcel(currentLang.value, id);
    if (success) {
      await fetchIssueParcels(1); // Refresh the list
    }
  } catch (error) {
    console.error("Error deleting issue parcel:", error);
  }
};


// Initialize data
onMounted(async () => {
  await fetchIssueParcels();
});
</script>

<style scoped>
</style>
