<template>
  <div class="px-3">
    <!-- Receiver Address Table -->
    <a-card>
      <div class="flex justify-between items-center !mb-4">
       <div class="">
         <p class="text-gray-500">ສະແດງ ລາຍການ {{ receiverStore.pagination.totalItems }} ລາຍການ</p>
       </div>

        <!-- Pagination & Search -->
        <div class="flex items-center gap-4">
          <!-- Pagination -->
          <Pagination
            :pagination="receiverStore.pagination"
            @paginate="onPaginate"
          />
          <!-- Search Input -->
          <div class="relative w-80">
            <a-input-search
                v-model:value="searchQuery"
                placeholder="ຄົ້ນຫາຜູ້ຮັບ..."
                class="!w-full !pl-10 text-left"
                @search="onSearch"
            />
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
        :data-source="receiverStore.receivers"
        :pagination="false"
        :loading="receiverStore.loading"
        :scroll="{ x: 1000 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <!-- Display customer phone with prefix -->
          <template v-if="column.key === 'phone'">
            {{ record.customer_phone }}
          </template>
          
          <!-- Display full address -->
          <template v-if="column.key === 'address'">
            {{ record.customer_location }}
            <div class="text-xs text-gray-500" v-if="record.detail">
              {{ record.detail }}
            </div>
          </template>

          <!-- Display branch info -->
          <template v-if="column.key === 'branch'">
            {{ record.branch?.name || 'N/A' }}
          </template>

          <!-- Display address -->
          <template v-if="column.key === 'address'">
            <div>
              {{ record.branch?.village?.name || 'N/A' }}, 
              {{ record.branch?.village?.district?.name || 'N/A' }}, 
              {{ record.branch?.village?.district?.province?.name || 'N/A' }}
            </div>
          </template>

          <!-- Action buttons -->
          <template v-if="column.key === 'action'">
            <a-button type="link" @click="editReceiver(record)" :loading="receiverStore.loading">
              <EditOutlined class="text-[#16A34A] text-xl cursor-pointer" />
            </a-button>
            <a-popconfirm
              title="ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລົບ?"
              ok-text="ແມ່ນ"
              cancel-text="ບໍ່"
              @confirm="deleteReceiver(record.id)"
            >
              <a-button type="link" :loading="receiverStore.loading">
                <DeleteOutlined class="!text-red-500 text-xl cursor-pointer" />
              </a-button>
            </a-popconfirm>
          </template>
        </template>

      </a-table>
    </a-card>
    
    <!-- Add/Edit Modal -->
    <AddAddressModal
        v-model="isModalOpen"
        :title="editingReceiver ? 'ແກ້ໄຂທີ່ຢູ່ຜູ້ຮັບ' : 'ເພີ່ມທີ່ຢູ່ຜູ້ຮັບ'"
        :button="editingReceiver ? 'ແກ້ໄຂ' : 'ບັນທຶກ'"
        :editing-data="editingReceiver || undefined"
        @confirm="onConfirm"
        @close="closeModal"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons-vue";
import { useReceiverStore, type ReceiverAddress } from "@/stores/address/receiverStore";
import AddAddressModal from "@/components/modals/AddAddressReceiverModal.vue";
import Pagination from "@/components/Pagination.vue";
import { debounce } from "lodash";

const receiverStore = useReceiverStore();
const searchQuery = ref("");
const isModalOpen = ref(false);
const editingReceiver = ref<ReceiverAddress | null>(null);

const columns = [
  // { title: "ລໍາດັບ", dataIndex: "id", key: "id", width: 80 },
  { title: "User ID", dataIndex: "user_id", key: "user_id" },
  { title: "ເບີໂທ", dataIndex: "customer_phone", key: "phone" },
  { title: "ສາຂາຈັດສົ່ງ", dataIndex: "branch.name", key: "branch" },
    { title: "ທີ່ຢູ່", dataIndex: "address", key: "address" },
  {
    title: "ຈັດການຂໍ້ມູນ",
    key: "action",
    align: "center" as const,
    width: 150,
  },
];

// Debounced search function
const debouncedSearch = debounce(async (query: string) => {
  if (query.trim()) {
    await receiverStore.searchReceivers(query.trim());
  } else {
    await receiverStore.fetchReceivers();
  }
}, 500);

// Event handlers
const onSearch = (value: string) => {
  debouncedSearch(value);
};

const onPaginate = async (page: number) => {
  if (searchQuery.value.trim()) {
    await receiverStore.searchReceivers(searchQuery.value.trim(), page);
  } else {
    await receiverStore.goToPage(page);
  }
};

const openAddModal = () => {
  editingReceiver.value = null;
  isModalOpen.value = true;
};

const editReceiver = async (record: ReceiverAddress) => {
  try {
    // Fetch full receiver data for editing
    const fullData = await receiverStore.getReceiverById(record.id!);
    editingReceiver.value = fullData;
    isModalOpen.value = true;
  } catch (error) {
    console.error("Error loading receiver for edit:", error);
  }
};

const deleteReceiver = async (id: number) => {
  try {
    await receiverStore.deleteReceiver(id);
  } catch (error) {
    console.error("Error deleting receiver:", error);
  }
};

const onConfirm = async (formData: any) => {
  try {
    if (editingReceiver.value) {
      // Update existing receiver
      await receiverStore.updateReceiver(editingReceiver.value.id!, formData);
    } else {
      // Create new receiver
      await receiverStore.createReceiver(formData);
    }
    closeModal();
  } catch (error) {
    console.error("Error saving receiver:", error);
  }
};

const closeModal = () => {
  isModalOpen.value = false;
  editingReceiver.value = null;
};

// Initialize data
onMounted(async () => {
  await receiverStore.fetchReceivers();
});
</script>

<style scoped>
</style>
