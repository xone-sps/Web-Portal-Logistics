<template>
  <a-drawer :open="open" :width="640" placement="right" :closable="false" @close="close">
    <template #title>
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold">{{ t('international.address.title') }}</h3>
        <CloseOutlined class="cursor-pointer" @click="close" />
      </div>
    </template>

    <p class="!mb-4 text-sm text-gray-500">{{ t('international.address.hint') }}</p>

    <a-radio-group
      v-if="addresses.length"
      :value="selectedId"
      class="!w-full"
      @change="(e: any) => emit('select', e.target.value)"
    >
      <div
        v-for="address in addresses"
        :key="address.id"
        class="!mb-3 rounded-lg border border-gray-200 !px-4 !py-3"
        :class="address.id === selectedId ? '!border-red-400 bg-red-50' : ''"
      >
        <div class="flex items-start justify-between gap-3">
          <a-radio :value="address.id" class="flex-1">
            <div class="!ml-1">
              <p class="font-semibold">
                {{ address.receiver_name || customerName || t('international.address.noContact') }}
                <span class="!ml-2 font-normal text-gray-500">
                  {{ address.receiver_tel || customerTel || '-' }}
                </span>
              </p>
              <p class="text-sm text-gray-500">{{ address.branch_name || '-' }}</p>
              <p v-if="address.address_detail" class="text-xs text-gray-400">
                {{ address.address_detail }}
              </p>
            </div>
          </a-radio>
          <a-button type="link" class="!px-0" @click="startEdit(address)">
            <EditOutlined class="text-[#16A34A]" />
          </a-button>
        </div>
      </div>
    </a-radio-group>

    <a-empty v-else :description="t('international.address.empty')" />

    <!-- Add / edit form. A branch already saved cannot be added twice: one address
         per branch per customer is a server-side unique rule (§2.5), so an existing
         branch is edited instead. -->
    <div class="!mt-4 rounded-lg border border-dashed border-gray-300 !p-4">
      <div class="!mb-3 flex items-center justify-between">
        <p class="font-semibold">
          {{ editingId ? t('international.address.editTitle') : t('international.address.addTitle') }}
        </p>
        <a-button v-if="editingId" type="link" class="!px-0" @click="resetForm">
          {{ t('common.cancel') }}
        </a-button>
      </div>

      <a-form layout="vertical" :model="form">
        <a-form-item :label="t('international.address.branch')" required>
          <a-select
            v-model:value="form.branchId"
            :placeholder="t('international.address.branchPlaceholder')"
            show-search
            :disabled="!!editingId"
            :filter-option="filterBranch"
            :options="branchOptions"
          />
        </a-form-item>

        <div class="grid grid-cols-2 gap-4">
          <a-form-item :label="t('international.address.name')">
            <a-input
              v-model:value="form.name"
              :maxlength="255"
              :placeholder="t('international.address.namePlaceholder')"
            />
          </a-form-item>

          <a-form-item :label="t('international.address.tel')">
            <a-input-group compact>
              <a-select v-model:value="form.phonePrefix" style="width: 84px">
                <a-select-option value="020">020</a-select-option>
                <a-select-option value="030">030</a-select-option>
              </a-select>
              <a-input
                v-model:value="form.tel"
                style="width: calc(100% - 84px)"
                inputmode="numeric"
                :maxlength="8"
                :placeholder="t('international.address.telPlaceholder')"
              />
            </a-input-group>
          </a-form-item>
        </div>

        <p class="!mb-3 text-xs text-gray-400">{{ t('international.address.contactOptional') }}</p>

        <a-button
          type="primary"
          block
          class="!bg-red-500"
          :loading="saving"
          :disabled="!form.branchId"
          @click="save"
        >
          {{ editingId ? t('common.edit') : t('common.save') }}
        </a-button>
      </a-form>
    </div>

    <template #footer>
      <div class="flex justify-end gap-3">
        <a-button class="w-full" @click="close">{{ t('common.close') }}</a-button>
      </div>
    </template>
  </a-drawer>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { CloseOutlined, EditOutlined } from "@ant-design/icons-vue";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import type { PickUpBranchOption, PickUpBranchPayload } from "@/types/internationalShipment";

const props = defineProps<{
  open: boolean;
  addresses: PickUpBranchOption[];
  selectedId: number | null;
  customerName?: string | null;
  customerTel?: string | null;
  saving?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "select", id: number): void;
  (e: "create", payload: PickUpBranchPayload): void;
  (e: "update", value: { id: number; payload: Partial<PickUpBranchPayload> }): void;
}>();

const { t } = useI18n();
const manageOrderStore = useManageOrderStore();

const editingId = ref<number | null>(null);
const form = ref({ branchId: undefined as string | undefined, name: "", phonePrefix: "020", tel: "" });

/** Branches already saved are dropped from the picker — adding one again is a 422. */
const branchOptions = computed(() => {
  const taken = new Set(
    props.addresses
      .filter((row) => row.id !== editingId.value)
      .map((row) => String(row.branch_id))
  );
  return manageOrderStore.originBranches
    .filter((branch: any) => !taken.has(String(branch.value)))
    .map((branch: any) => ({
      value: String(branch.value),
      label: branch.code ? `${branch.code} - ${branch.label}` : branch.label,
    }));
});

const filterBranch = (input: string, option: any) =>
  String(option?.label || "").toLowerCase().includes(input.toLowerCase());

// Digits only, capped at 8. A watcher (not @input) so paste and IME are covered too.
watch(
  () => form.value.tel,
  (value) => {
    const sanitized = (value || "").replace(/\D/g, "").slice(0, 8);
    if (sanitized !== value) form.value.tel = sanitized;
  }
);

function resetForm() {
  editingId.value = null;
  form.value = { branchId: undefined, name: "", phonePrefix: "020", tel: "" };
}

function startEdit(address: PickUpBranchOption) {
  editingId.value = address.id;
  // `tel` comes back as the bare local number (§2.5); the prefix select is display
  // only, and the server re-normalises whatever we send.
  form.value = {
    branchId: String(address.branch_id),
    name: address.receiver_name || "",
    phonePrefix: "020",
    tel: (address.receiver_tel || "").replace(/\D/g, "").slice(-8),
  };
}

function save() {
  if (!form.value.branchId) return;
  const payload: PickUpBranchPayload = {
    branch_id: Number(form.value.branchId),
    // Empty means "clear it": an explicit null is how §2.5 removes a contact,
    // whereas omitting the key would keep the old one on a PUT.
    name: form.value.name.trim() || null,
    tel: form.value.tel ? `${form.value.phonePrefix}${form.value.tel}` : null,
  };
  if (editingId.value) emit("update", { id: editingId.value, payload });
  else emit("create", payload);
  resetForm();
}

function close() {
  resetForm();
  emit("update:open", false);
}

onMounted(() => {
  if (!manageOrderStore.originBranches.length) {
    manageOrderStore.fetchOriginBranch().catch(() => {
      /* the picker just stays empty; the drawer still selects saved addresses */
    });
  }
});
</script>
