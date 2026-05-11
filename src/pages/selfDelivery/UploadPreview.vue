<template>
  <div class="py-2">
      <div>
                <span style="border-radius: 2px;" class="!px-2 !py-1 !mb-2 font-bold rounded-full bg-blue-600 text-white text-md">
            {{
                    Intl.NumberFormat().format(validFormCount)
                  }}/{{ Intl.NumberFormat().format(importExcelStore.groupedRows?.length) }}
          </span>
        <span class="!ml-2">{{ t('cod.listLabel') }}</span>
      </div>

    <!-- Bulk Action Buttons -->
    <div v-if="importExcelStore.selectedRows?.size > 0" class="!mt-2 !ml-2 flex items-center gap-2 p-3 bg-blue-50 rounded border border-blue-200">
      <span class="text-blue-700 font-medium">{{ t('selfDelivery.itemsSelected', { count: importExcelStore.selectedRows?.size || 0 }) }}</span>
      <a-button
        type="primary"
        danger
        size="small"
        @click="confirmBulkDelete"
        class="ml-auto"
      >
        <DeleteOutlined />
        {{ t('selfDelivery.deleteSelected') }}
      </a-button>
      <a-button
        size="small"
        @click="clearSelection"
      >
        {{ t('selfDelivery.deselectAll') }}
      </a-button>
    </div>

    <div class="!mt-1 !ml-2 w-full overflow-x-auto scrollbar-thin rounded shadow">
      <table class="border-collapse border min-w-[2020px]" :loading="importExcelStore.isImportLoading">
        <colgroup>
          <col style="width: 50px" />
          <col style="width: 90px" />
          <col style="width: 160px" />
          <col style="width: 360px" />
          <col style="width: 230px" />
          <col style="width: 120px" />
          <col style="width: 600px" />
          <col style="width: 140px" />
          <col style="width: 180px" />
          <col style="width: 100px" />
          <col style="width: 100px" />
          <col style="width: 150px" />
          <col style="width: 150px" />
          <col style="width: 180px" />
          <col style="width: 80px" />
        </colgroup>

        <thead>
        <tr>
          <th>
            <a-checkbox 
              v-model:checked="importExcelStore.isSelectAll"
              @change="toggleSelectAll"
              :indeterminate="(importExcelStore.selectedRows?.size || 0) > 0 && !importExcelStore.isSelectAll"
            />
          </th>
          <th>{{ t('common.sequence') }}</th>
          <th>{{ t('parcel.columnVendorTracking') }}</th>
          <th>{{ t('uploadPreview.colReceiverName') }}*</th>
          <th>{{ t('uploadPreview.colReceiverPhone') }}*</th>
          <th>{{ t('uploadPreview.colReceiverAddress') }}</th>
          <th>{{ t('uploadPreview.colDestBranch') }}*</th>
          <th>{{ t('uploadPreview.colParcelType') }}*</th>
          <th>{{ t('uploadPreview.colParcelName') }}*</th>
          <th>{{ t('uploadPreview.colSize') }}*</th>
          <th>{{ t('uploadPreview.colWeight') }}*</th>
          <th>{{ t('uploadPreview.colExtraServices') }}</th>
          <th>{{ t('uploadPreview.colCodPrice') }}</th>
          <th>{{ t('uploadPreview.colRemark') }}</th>
          <th>{{ t('uploadPreview.colAction') }}</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="(groupItem, idx) in importExcelStore.groupedRows" :key="idx">
          <td class="text-center">
            <a-checkbox 
              :checked="importExcelStore.selectedRows?.has(groupItem.rowIndex) || false"
              @change="() => toggleRowSelection(groupItem.rowIndex)"
            />
          </td>
          <td class="font-bold">
            <div class="flex align-items-center">
              <span>{{ groupItem.data[0] }}</span>
              <CheckOutlined v-if="groupItem.isValid" class="!text-green-600 pl-2" />
            </div>
          </td>
          <td>
            <a-input v-model:value="groupItem.data[1]" class="h-1rem"/>
            <div v-if="groupItem.colErrors[1]" class="text-red-600" style="font-size: 11px;">
              {{ groupItem.colErrors[1] }}
            </div>
          </td>
          <td>
            <a-input v-model:value="groupItem.data[2]" class="h-1rem w-full w-8rem"/>
            <div v-if="groupItem.colErrors[2]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[2] }}
            </div>
          </td>
          <td>
            <div class="flex items-center">
              <a-input v-model:value="groupItem.data[3]" class="h-1rem w-full w-8rem"/>
              <div class="flex align-items-center" style="cursor: pointer">
                <CopyOutlined class="!text-blue-500 !ml-2" v-if="groupItem.data[3]" @click.stop="copyToClipboard(groupItem.data[3])"/>
              </div>
            </div>
            <div v-if="groupItem.colErrors[3]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[3] }}
            </div>
          </td>
          <td style="min-width: 150px; max-width: 200px;">
            {{ groupItem.data[4] }}
            <div v-if="groupItem.colErrors[4]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[4] }}
            </div>
          </td>
          <td class="relative">
            <div class="flex items-center flex-column">
              <div class="max-width-td" v-if="groupItem.data[5]">
                <span>
                  {{ groupItem.data[5] }}
                            <CloseOutlined class="!text-red-600"
                                           @click="clearDestinationBranch(groupItem.rowIndex, $event)"
                                           style="font-size: 18px; color: #f44336; margin-top: 0px; margin-left: 8px; cursor: pointer"/>
                </span>
              </div>
              <div class="flex align-items-center">
                <div v-if="groupItem.colErrors[5]" class="text-red-600 text-xs">
                  {{ groupItem.colErrors[5] }}
                </div>
                <div @click="openModalSelectedBranchWithPhoneAndName(groupItem.data, groupItem.rowIndex)">
                  <FileSearchOutlined
                      :style="{
                      'font-size': '18px',
                      'color': groupItem.data[5] ? 'dodgerblue' : '#f44336',
                      'margin-top': '0px',
                      'margin-left': '8px',
                      'cursor': 'pointer',
                  }"/>
                </div>
              </div>
            </div>
          </td>
          <td>
            <a-select
                v-model:value="groupItem.data[6]"
                :field-names="{ label: 'name', value: 'code' }"
                class="w-full w-7rem custom-select"
                :options="documentTypeOptions"
                :placeholder="t('selfDelivery.selectPlaceholder')"
            />
            <div v-if="groupItem.colErrors[6]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[6] }}
            </div>
          </td>
          <td>
            <a-select
                v-model:value="groupItem.data[7]"
                :field-names="{ label: 'name', value: 'code' }"
                class="w-full custom-select"
                :options="parcelCategoryOptions"
                :placeholder="t('selfDelivery.selectCategory')"
                show-search
                :filter-option="(input, option) => option.name.toLowerCase().includes(input.toLowerCase())"
            />
            <div v-if="groupItem.colErrors[7]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[7] }}
            </div>
          </td>
          <td>
            <a-input v-model:value="groupItem.data[8]" class="h-1rem w-full w-4rem"/>
            <div v-if="groupItem.colErrors[8]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[8] }}
            </div>
          </td>
          <td>
            <a-input v-model:value="groupItem.data[9]" class="h-1rem w-full w-4rem"/>
            <div v-if="groupItem.colErrors[9]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[9] }}
            </div>
          </td>
          <td>
            <a-select
                v-model:value="groupItem.data[10]"
                class="w-full w-9rem custom-select"
                :options="paymentTypeOptions"
                :field-names="{ label: 'name', value: 'code' }"
                :placeholder="t('selfDelivery.selectPlaceholder')"
            />
            <div v-if="groupItem.colErrors[10]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[10] }}
            </div>
          </td>
          <td>
            <a-input v-model:value="groupItem.data[11]" class="h-1rem"/>
            <div v-if="groupItem.colErrors[11]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[11] }}
            </div>
          </td>
          <td>
            <a-input v-model:value="groupItem.data[12]" class="h-1rem"/>
            <div v-if="groupItem.colErrors[12]" class="text-red-600 text-xs">
              {{ groupItem.colErrors[12] }}
            </div>
          </td>
          <td class="text-center">
            <div class="w-4rem">
<!--              <ConfirmPopup></ConfirmPopup>-->
              <a-button
                  class=" p-button-rounded p-button-danger p-button-sm delete-button"
                  @click="confirmDelete(groupItem.rowIndex, $event)"
                  :aria-label="t('common.delete')"
                  :tooltip="t('selfDelivery.deleteData')"
              >
                <DeleteOutlined class="!text-red-600"/>
              </a-button>
            </div>
          </td>
        </tr>

        </tbody>
      </table>
    </div>

    <div class="flex justify-end border-top-1 surface-border !pt-1 !my-2">
      <a-button @click="importExcelStore.saveUploadedData(router)"
                :disabled="!isFormValid || importExcelStore.isLoading"
                :class="{'opacity-50 cursor-not-allowed': !isFormValid || importExcelStore.isLoading, '!bg-blue-500': isFormValid && !importExcelStore.isLoading}"
                class="base-height !bg-green-500 px-4 py-2 border-none rounded !text-white flex items-center">
        <template #default>
          <template v-if="importExcelStore.isLoading">
            <a-spin size="small" class="!mr-2" />
            <span>{{ importExcelStore.isInitialImportProgress ? t('selfDelivery.confirmFinal') : t('selfDelivery.saveDataLabel') }}...</span>
          </template>
          <span v-else>{{ t('selfDelivery.saveDataLabel') }}</span>
        </template>
      </a-button>
    </div>
  </div>


  <ModalSelectedBranchWithPhoneAndBranchName
      @setNewBranch="setNewBranch"
      @close="() => isVisibleSelectedBranchWithPhoneAndName = false"
      :selectedReceiverPhoneNumber="selectedReceiverPhoneNumber"
      :selectedReceiverAddress="selectedReceiverAddress"
      :isVisible="isVisibleSelectedBranchWithPhoneAndName"/>
</template>

<script setup>
import {computed, onBeforeUnmount, onMounted, onUnmounted, ref, watch} from "vue";
import {useI18n} from 'vue-i18n';
import {useImportExcelStore} from "@/stores/parcel/useImportExcelStore";
import {useManageOrderStore} from "@/stores/parcel/manageOrderStore";
import {Modal, notification, message} from 'ant-design-vue';
import {CloseOutlined, FileSearchOutlined, DeleteOutlined,CopyOutlined,CheckOutlined} from "@ant-design/icons-vue";
import ModalSelectedBranchWithPhoneAndBranchName
  from "@/components/modals/ModalSelectedBranchWithPhoneAndBranchName.vue"

import {useRouter,useRoute} from 'vue-router';

const {t} = useI18n();

const importExcelStore = useImportExcelStore();
const manageOrderStore = useManageOrderStore();
const router = useRouter();
const route = useRoute();
const computedGroupedRows = computed(() => importExcelStore.groupedRows);

const emit = defineEmits(["change", 'success']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
});

const selectedRowIndexForBranch = ref(null);
const selectedReceiverPhoneNumber = ref('');
const selectedReceiverAddress = ref('');

const isVisibleSelectedBranchWithPhoneAndName = ref(false)
const modalImportExcel = ref(false);


// Document type options — `code` is the value sent to backend (kept in Lao for
// API compatibility); `name` is the localized display label.
const documentTypeOptions = computed(() => [
  {name: t('selfDelivery.parcelGeneral'), code: 'ພັດສະດຸທົ່ວໄປ'},
  {name: t('selfDelivery.parcelDocument'), code: 'ເອກະສານ'},
]);

// Payment type options — same convention as above.
const paymentTypeOptions = computed(() => [
  {name: t('selfDelivery.none'), code: 'ບໍ່ມີ'},
  {name: 'CDC', code: 'CDC'},
  {name: 'COD', code: 'COD'},
  {name: 'CDC-COD', code: 'CDC-COD'},
  {name: t('selfDelivery.insurance'), code: 'ປະກັນໄພ'},
  {name: `COD-${t('selfDelivery.insurance')}`, code: 'COD-ປະກັນໄພ'},
]);

// Get all parcel categories from API
const parcelCategoryOptions = computed(() => {
  return manageOrderStore.parcelCategories.map(category => ({
    name: `${category.label} | ${category.value}`, // Display name with ID
    code: category.value  // Use ID as the value
  }));
});

// Create a Map to store unwatch functions for each row keyed by a unique row identifier (e.g., rowIndex)

function handleBeforeUnload(event) {
  if (!importExcelStore.isDirty) {
    return;
  }
  event.preventDefault();
  event.returnValue = t('uploadPreview.confirmLeave');
}

// Using navigation guards
const unregisterGuard = router.beforeEach((_, from, next) => {
  if (from.path === '/self-service/import-excel/upload-preview' && importExcelStore.isDirty) {
    // Handle navigation away from this route
    const confirmNavigation = confirm(t('uploadPreview.confirmLeave'));
    if (confirmNavigation) {
      next();
    } else {
      next(false);
    }
  } else {
    next();
  }
});

// function confirmExcelModalClose() {
//   // Ask for confirmation before closing
//   if (importExcelStore.isDirty && confirm('ທ່ານຍັງບໍ່ໄດ້ບັນທຶກການປ່ຽນແປງ. ທ່ານແນ່ໃຈບໍທີ່ຈະອອກຈາກໜ້ານີ້?')) {
//     showErrorDialog.value = false;
//   }
// }

function openModalSelectedBranchWithPhoneAndName(data, rowIndex) {
  selectedRowIndexForBranch.value = rowIndex;
  isVisibleSelectedBranchWithPhoneAndName.value = true;
  selectedReceiverPhoneNumber.value = data[3];
  selectedReceiverAddress.value = data[4];
}

const copyToClipboard = (ms) => {
  if (ms) {
    navigator.clipboard.writeText(ms)
        .then(() => {
          message.success(t('branch.copySuccess'))
        })
        .catch((err) => {
          console.error('Failed to copy text: ', err)
        })
  }
}

function setNewBranch(branch) {
  updateData(selectedRowIndexForBranch.value, 5, branch?.name ?? branch);
  isVisibleSelectedBranchWithPhoneAndName.value = false;
  selectedRowIndexForBranch.value = null;
  selectedReceiverPhoneNumber.value = '';
  selectedReceiverAddress.value = '';
}

const clearDestinationBranch = (rowIndex) => {
  Modal.confirm({
    title: t('uploadPreview.confirmDeleteTitle'),
    content: t('uploadPreview.confirmDeleteGeneric'),
    okText: t('uploadPreview.confirm'),
    cancelText: t('common.cancel'),
    okType: 'danger',
    onOk() {
      updateData(rowIndex, 5, '');
    },
  });
};

// Initialize groupedRows State
// importExcelStore.groupedRows = importExcelStore.computedGroupedRows;

// Function to confirm deletion of a row
const confirmDelete = (rowIndex) => {
  Modal.confirm({
    title: t('uploadPreview.confirmDeleteTitle'),
    content: t('uploadPreview.confirmDeleteRow'),
    okText: t('uploadPreview.confirm'),
    cancelText: t('common.cancel'),
    okType: 'danger',
    onOk() {
      deleteRow(rowIndex);
    },
  });
};


const deleteRow = (rowIndex) => {
  // Find the index of the row to delete
  const indexToRemove = importExcelStore.groupedRows.findIndex(row =>
      row.rowIndex === rowIndex
  );

  // Remove the item using splice if found (maintains reactivity better than filter)
  if (indexToRemove !== -1) {
    importExcelStore.groupedRows.splice(indexToRemove, 1);
    notification.success({
      message: t('common.success'),
      description: t('uploadPreview.deleteRowSuccess', { row: rowIndex + 1 }),
      placement: "topRight",
      duration: 3,
    });
  }
};

// Wrapper methods for checkbox interactions
const toggleRowSelection = (rowIndex) => {
  // Manually implement the toggle logic here as a workaround
  if (!importExcelStore.selectedRows) {
    importExcelStore.selectedRows = new Set();
  }
  
  if (importExcelStore.selectedRows.has(rowIndex)) {
    importExcelStore.selectedRows.delete(rowIndex);
  } else {
    importExcelStore.selectedRows.add(rowIndex);
  }
  
  // Update select all state
  const totalRows = importExcelStore.groupedRows.length;
  const selectedCount = importExcelStore.selectedRows.size;
  importExcelStore.isSelectAll = selectedCount === totalRows && totalRows > 0;
};

const toggleSelectAll = () => {
  // Manually implement the toggle all logic here as a workaround
  if (!importExcelStore.selectedRows) {
    importExcelStore.selectedRows = new Set();
  }
  
  if (importExcelStore.isSelectAll) {
    importExcelStore.selectedRows.clear();
    importExcelStore.isSelectAll = false;
  } else {
    importExcelStore.selectedRows.clear();
    importExcelStore.groupedRows.forEach(row => {
      importExcelStore.selectedRows.add(row.rowIndex);
    });
    importExcelStore.isSelectAll = true;
  }
};

const clearSelection = () => {
  if (!importExcelStore.selectedRows) {
    importExcelStore.selectedRows = new Set();
  }
  importExcelStore.selectedRows.clear();
  importExcelStore.isSelectAll = false;
};

// Function to confirm bulk deletion
const confirmBulkDelete = () => {
  const selectedCount = importExcelStore.selectedRows?.size || 0;
  if (selectedCount === 0) return;
  Modal.confirm({
    title: t('uploadPreview.confirmDeleteTitle'),
    content: t('uploadPreview.confirmDeleteMany', { count: selectedCount }),
    okText: t('uploadPreview.confirm'),
    cancelText: t('common.cancel'),
    okType: 'danger',
    onOk() {
      if (!importExcelStore.selectedRows || importExcelStore.selectedRows.size === 0) return;

      const rowIndicesToDelete = Array.from(importExcelStore.selectedRows).sort((a, b) => b - a);
      let deletedCount = 0;

      rowIndicesToDelete.forEach(rowIndex => {
        const indexToRemove = importExcelStore.groupedRows.findIndex(row => row.rowIndex === rowIndex);
        if (indexToRemove !== -1) {
          importExcelStore.groupedRows.splice(indexToRemove, 1);
          deletedCount++;
        }
      });

      importExcelStore.selectedRows.clear();
      importExcelStore.isSelectAll = false;

      notification.success({
        message: t('common.success'),
        description: t('uploadPreview.deleteManySuccess', { count: deletedCount }),
        placement: "topRight",
        duration: 3,
      });
    },
  });
};


// 3. Create a method to update the data for a specific row and index
function updateData(rowIndex, columnIndex, value) {
  const row = importExcelStore.groupedRows.find(row => row.rowIndex === rowIndex);
  if (row) {
    // Create a new array to ensure Vue detects the change
    const newData = [...row.data];
    newData[columnIndex] = value;
    row.data = newData;
  }
}

// Computed property to check if the entire form is valid
const isFormValid = computed(() => {
  const rows = importExcelStore.groupedRows || [];
  if (rows.length === 0) return false;
  const validStates = rows.map(row => importExcelStore.isRowValid(row));
  return validStates.every(valid => valid);
});

const validFormCount = computed(() => {
  if (importExcelStore.groupedRows.length === 0) return false;
  const validStates = importExcelStore.groupedRows.filter(row => row.isValid);
  return validStates.length;
});


// form validation function

watch(() => props.visible,
    (value) => {
      modalImportExcel.value = value;
      if (!value) {
        importExcelStore.cleanUp();
      }
    },
    {deep: true}
);

watch(() => importExcelStore.groupedRows, () => {
  importExcelStore.watchRowsData();
}, { deep: true });

watch(
    computedGroupedRows,
    (newGroupedRows) => {
      importExcelStore.groupedRows = newGroupedRows;
    },
    {deep: true}
);

onUnmounted(() => {
  importExcelStore.cleanUp()
})

onBeforeUnmount(() => {
  window.removeEventListener("beforeunload", handleBeforeUnload);
  unregisterGuard(); // Remove the navigation guard
});

onMounted(async () => {
  window.addEventListener("beforeunload", handleBeforeUnload);
  importExcelStore.watchRowsData();

  // Fetch all parcel categories from API
  await manageOrderStore.fetchParcelCategory();

  if (
      route.path === '/self-service/import-excel/upload-preview' &&
      importExcelStore.groupedRows.length === 0
  ) {
    router.replace('/self-service/import-excel'); // Redirect to upload page
  }
})

</script>

<style scoped lang="scss">

.p-button-sm.delete-button {
  font-size: 0.875rem;
  padding: 4px;
  height: 1.6rem !important;
  width: 1.6rem;
}

.input-excel {
  display: block;
  width: 100%;
  font-size: 0.875rem;
  color: #64748b;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  padding: 0.5rem;
}

.input-excel::file-selector-button {
  margin-right: 1rem;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  background-color: #eff6ff;
  color: #1d4ed8;
  cursor: pointer;
}

.input-excel::file-selector-button:hover {
  background-color: #dbeafe;
}

.input-excel:focus {
  outline: none;
  box-shadow: 0 0 0 2px #3b82f6;
  border-color: #3b82f6;
}

table {
  width: 100%;
  border-collapse: collapse;
  white-space: normal;
  border: 1px solid #dddddd;
  font-size: 12px;
}

th, td {
  border: 1px solid #dddddd;
  padding: 4px;
}

.bg-red-50 {
  background-color: #fef2f2;
}

.fullscreen-dialog .p-dialog {
  width: 100vw !important;
  height: 100vh !important;
  top: 0 !important;
  left: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  border-radius: 0 !important;
  z-index: 10000 !important; /* Ensure it's on top */
}

.fullscreen-dialog .p-dialog-content {
  height: 100% !important;
  overflow: auto;
}

.max-width-td {
  min-width: 360px;
  word-wrap: break-word;
  white-space: pre-wrap;
}

</style>