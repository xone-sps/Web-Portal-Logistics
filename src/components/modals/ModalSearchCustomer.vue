<script setup>
import debounce from "lodash/debounce";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { api } from "@/plugins/axios.js";
import { SearchOutlined } from "@ant-design/icons-vue";
import { computed, nextTick, ref, watch } from "vue";
import {
  CopyOutlined,
} from "@ant-design/icons-vue";

const manageOrderStore = useManageOrderStore();

const props = defineProps([
  "isModalOpen",
  "excelSearch",
  "selectedReceiverPhoneNumber",
  "selectedReceiverAddress",
]);

const emit = defineEmits(["close", "selectReceiver"]);
const phoneQuery = ref("");
const searchedPhone = ref("");
const isLoading = ref(false);
const customerData = ref({});
const phoneError = ref("");

watch(phoneQuery, (newVal, oldVal) => {
  if (newVal && newVal !== oldVal) {
    phoneError.value = "";
  }
});

const debouncedSearch = debounce(() => {
  onPhoneSearch();
}, 500);

function onInputChange() {
  debouncedSearch();
}

function doSearchPhone(phoneNumber) {
  phoneQuery.value = `${phoneNumber}`;
  onPhoneSearch();
}

async function onPhoneSearch() {
  const trimmedPhone = phoneQuery.value.trim();
  const isDigits = /^\d+$/.test(trimmedPhone);
  console.log(trimmedPhone);

  if (!isDigits || trimmedPhone.length < 6 || trimmedPhone.length > 14) {
    phoneError.value = "ເບີຕ້ອງ 6-14 ຕົວເລກ.";
    customerData.value = {};
    return;
  }

  phoneError.value = "";
  isLoading.value = true;

  try {
    const query = {
      phone_number: trimmedPhone,
      is_active: true,
    };

    const res = await manageOrderStore.searchReceiverByPhone(trimmedPhone);
    if (res) {
      customerData.value = res;
      searchedPhone.value = trimmedPhone;
    } else {
      phoneError.value = "ບໍ່ພົບຂໍ້ມູນ.";
      customerData.value = {};
      searchedPhone.value = "";
    }
  } catch (e) {
    phoneError.value =
      e?.response?.data?.errors?.phone_number?.[0] ||
      "An unexpected error occurred. Please try again.";
    customerData.value = {};
    searchedPhone.value = "";
  } finally {
    isLoading.value = false;
  }
}

const copyToClipboard = (item) => {
  const formattedText = `${item.name} ${item.detail}`;
  navigator.clipboard
    .writeText(formattedText)
    .then(() => {
      // Optional notification
      console.log("Copied:", formattedText);
    })
    .catch((err) => {
      console.error("Copy failed", err);
    });
};

const selectReceiver = (branch) => {
  // Emit the selected receiver data back to parent
  emit("selectReceiver", {
    receiverName: customerData.value.name || "",
    receiverSurname: customerData.value.surname || "",
    receiverPhone: customerData.value.tel || "",
    customerId: customerData.value.customer_id || "",
    receiverAddress: `${branch.village_name}, ${branch.district_name}, ${branch.province_name}`,
    destinationBranchId: branch.branch_id || null,
    branchName: branch.branch_name || "",
    branchPrefix: branch.branch_prefix || "",
    provincePrefix: branch.province_prefix || "",
    isCurrent: branch.is_current || 0,
  });
  // Close the modal
  setModalClose(false);
};

// Expose the ref and methods to parent components
defineExpose({
  doSearchPhone,
});

const searchPage = ref(null);

function setModalClose(isModalOpen) {
  emit("close", isModalOpen);
}

function setNewBranch(value) {
  emit("setNewBranch", value);
}

watch(
  () => props.isModalOpen,
  (newVal) => {
    if (newVal && props.selectedReceiverPhoneNumber) {
      nextTick(() => {
        doSearchPhone(props.selectedReceiverPhoneNumber);
      });
    }
  }
);

const dialogVisible = computed({
  get() {
    return props.isModalOpen;
  },
  set(value) {
    setModalClose(value);
  },
});
</script>

<template>
  <div>
    <a-modal
      :base-z-index="1003"
      v-model:open="dialogVisible"
      @hide="setModalClose(false)"
      width="720px"
      class="custom-dialog-shadow w-full"
    >
      <div class="phone-search">
        <h2 class="text-xl !mb-2">ຄົ້ນຫາຂໍ້ມູນຜູ້ຮັບດ້ວຍເບີໂທລະສັບ</h2>
        <div class="input-group">
          <a-input
            style="width: 400px"
            v-model:value="phoneQuery"
            placeholder="ປ້ອນເບີໂທລະສັບ"
            class="p-inputtext p-component"
            type="number"
            @input="onInputChange"
            @keyup.enter="onPhoneSearch"
          />
          <a-button
            label="ຄົ້ນຫາ"
            class="p-button-success ml-2 !bg-green-600"
            type=""
            @click="onPhoneSearch"
          >
            <SearchOutlined class="!text-white" />
          </a-button>
        </div>
        <div
          v-if="selectedReceiverPhoneNumber"
          class="customer-info-display flex align-items-start justify-content-center gap-2 p-1 mb-1"
        >
          <div class="flex align-items-center" style="margin-left: -10px">
            <i class="pi pi-phone mr-2 text-blue-500"></i>
            <span class="text-sm font-bold">ຜົນການຄົ້ນຫາຈາກເບີ: </span>
            <span class="text-sm font-semibold ml-1" style="max-width: 200px">
              {{ selectedReceiverPhoneNumber || "ບໍ່ມີຂໍ້ມູນ" }}</span
            >
          </div>
        </div>
        <div v-if="phoneError" class="error-message">
          {{ phoneError }}
        </div>
        <div v-if="isLoading" class="loading">ກຳລັງຄົ້ນຫາ...</div>
        <div
          v-if="
            !isLoading &&
            searchedPhone &&
            customerData &&
            customerData.pick_up &&
            customerData.pick_up.length > 0
          "
          class="w-full px-6"
        >
          <div
            v-if="!selectedReceiverPhoneNumber"
            class="searched-phone text-xl font-bold text-center"
          >
            ຜົນການຄົ້ນຫາຈາກເບີ: {{ searchedPhone }}
          </div>
          <!-- Customer Info -->
          <div class="customer-info mb-4 p-3 bg-gray-50 rounded">
            <div class="flex items-center gap-2">
              <span class="bg-blue-500 px-3 py-1 text-white rounded-full font-bold">
                {{ customerData.name || "N/A" }} {{ customerData.surname || "" }}
              </span>
              <span class="ml-2">ເບີໂທ: {{ customerData.tel || "N/A" }}</span>
            </div>
          </div>
          <!-- Pick-up Branches -->
          <div class="overflow-y-auto" style="width: 100%; height: 400px; min-width: 650px;">
            <div>ຂໍ້ມູນສາຂາທີ່ຝາກ</div>
            <ul class="p-0 pl-1 text-base">
              <li
                v-for="(branch, index) in customerData.pick_up"
                :key="index"
                class="cursor-pointer border-b py-3 flex justify-between"
                style="list-style: none; font-size: 14px"
                :style="{
                  maxHeight: props.excelSearch ? '650px' : '',
                }"
              >
                <div @click.stop="selectReceiver(branch)">
                  <span class="ml-2">{{ branch.branch_prefix || "N/A" }}</span>
                  <span
                    class="bg-green-500 px-3 mx-2 text-white rounded font-bold"
                  >
                    {{ branch.branch_name || "N/A" }}
                  </span>
                  <span class="text-gray-600">
                    ທີ່ຢູ່: {{ branch.village_name }}, {{ branch.district_name }}, {{ branch.province_name }}
                  </span>
                </div>
                <CopyOutlined class="ml-3 text-xl text-blue-500 cursor-pointer" @click.stop="selectReceiver(branch)"/>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
/* Add any custom styles here */

.phone-search {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.input-group {
  display: flex;
  align-items: center;
  margin-bottom: 0.5rem;
}

.ml-2 {
  margin-left: 0.5rem;
}

.error-message {
  color: red;
  margin-top: 0.25rem;
}

.searched-phone {
  margin: 0.5rem 0;
  font-size: 1rem;
  color: #333;
}

.loading {
  margin-top: 1rem;
  font-weight: bold;
}

.no-results {
  padding: 1rem;
  text-align: center;
  color: #555;
}
</style>
