<template>
  <div class="px-3">
    <!-- Receiver Address Table -->
    <a-card>
      <div class="flex justify-between items-center !mb-4">
       <div class="">
         <p class="text-gray-500">{{ t('address.showItemsCount', { count: receiverStore.pagination.totalItems }) }}</p>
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
                :placeholder="t('address.searchReceiver')"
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
        <template #bodyCell="{ column, record, index }">
          <!-- Display running number -->
          <template v-if="column.key === 'no'">
            {{ (receiverStore.pagination.currentPage - 1) * receiverStore.pagination.pageSize + index + 1 }}
          </template>

          <!-- Display receiver name -->
          <template v-if="column.key === 'name'">
            {{ record.name || 'N/A' }}
          </template>

          <!-- Display receiver phone -->
          <template v-if="column.key === 'phone'">
            {{ record.tel || 'N/A' }}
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
            <div class="text-xs text-gray-500" v-if="record.address_detail">
              {{ record.address_detail }}
            </div>
          </template>

          <!-- Action buttons -->
          <template v-if="column.key === 'action'">
            <a-button type="link" @click="editReceiver(record)" :loading="receiverStore.loading">
              <EditOutlined class="text-[#16A34A] text-xl cursor-pointer" />
            </a-button>
            <a-popconfirm
              :title="t('common.confirmDelete')"
              :ok-text="t('common.yes')"
              :cancel-text="t('common.no')"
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
        :title="editingReceiver ? t('address.editReceiverTitle') : t('address.addReceiverTitle')"
        :button="editingReceiver ? t('common.edit') : t('common.save')"
        :editing-data="editingReceiver || undefined"
        @confirm="onConfirm"
        @close="closeModal"
    />

  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons-vue";
import { useReceiverStore, type ReceiverAddress } from "@/stores/address/receiverStore";
import AddAddressModal from "@/components/modals/AddAddressReceiverModal.vue";
import Pagination from "@/components/Pagination.vue";
import { debounce } from "lodash";

const { t } = useI18n();
const receiverStore = useReceiverStore();
const searchQuery = ref("");
const isModalOpen = ref(false);
const editingReceiver = ref<ReceiverAddress | null>(null);

const columns = computed(() => [
  { title: "No", key: "no", width: 60 },
  { title: t("address.receiverName"), dataIndex: "name", key: "name" },
  { title: t("common.phone"), dataIndex: "tel", key: "phone" },
  { title: t("address.deliveryBranch"), dataIndex: "branch.name", key: "branch" },
  { title: t("common.address"), dataIndex: "address", key: "address" },
  {
    title: t("common.actions"),
    key: "action",
    align: "center" as const,
    width: 150,
  },
]);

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
