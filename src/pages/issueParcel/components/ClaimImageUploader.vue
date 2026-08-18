<template>
  <div>
    <div class="flex flex-wrap gap-3">
      <div
        v-for="(item, index) in previews"
        :key="item.url"
        class="relative h-28 w-28 overflow-hidden rounded-lg border border-gray-200"
      >
        <img :src="item.url" :alt="`photo-${index + 1}`" class="h-full w-full object-cover" />
        <button
          type="button"
          class="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gray-800 text-white shadow"
          @click="remove(index)"
        >
          <CloseOutlined class="text-xs" />
        </button>
      </div>

      <label
        class="flex h-28 w-28 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-gray-400 hover:border-red-400 hover:text-red-400"
      >
        <FileImageOutlined class="text-2xl" />
        <input
          type="file"
          :accept="acceptAttr"
          multiple
          class="hidden"
          @change="onPick"
        />
      </label>
    </div>

    <p class="mt-2 text-xs text-gray-400">
      {{ t('issue.uploadHint', { types: acceptedTypes.join(', ') }) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { CloseOutlined, FileImageOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { acceptAttribute, hasAcceptedExtension } from "@/utils/claim";

/**
 * Picks the evidence photos.
 *
 * Note what this does NOT do: reject a file for being too big. The server's ceiling is
 * nginx's body limit, and oversized photos are shrunk at submit time instead — telling
 * someone their damage photo is "too large" when it can simply be compressed is a
 * dead end. Only the file TYPE is enforced here, from `config.intake`.
 */
const props = defineProps<{ modelValue: File[] }>();
const emit = defineEmits<{ (e: "update:modelValue", files: File[]): void }>();

const { t } = useI18n();
const config = useClaimConfigStore();

const acceptedTypes = computed(() => config.acceptedImageTypes);
const acceptAttr = computed(() => acceptAttribute(acceptedTypes.value));

const files = ref<File[]>([...props.modelValue]);
const previews = ref<{ url: string }[]>([]);

/** Object URLs are revoked and rebuilt together so previews cannot outlive the list. */
function rebuildPreviews() {
  previews.value.forEach((item) => URL.revokeObjectURL(item.url));
  previews.value = files.value.map((file) => ({ url: URL.createObjectURL(file) }));
}

function commit() {
  rebuildPreviews();
  emit("update:modelValue", [...files.value]);
}

function onPick(event: Event) {
  const input = event.target as HTMLInputElement;
  const picked = Array.from(input.files ?? []);
  // Cleared immediately so re-picking the same file still fires `change`.
  input.value = "";
  if (!picked.length) return;

  const accepted = picked.filter((file) => {
    if (hasAcceptedExtension(file, acceptedTypes.value)) return true;
    message.error(t("issue.validate.imageType", { types: acceptedTypes.value.join(", ") }));
    return false;
  });
  if (!accepted.length) return;

  files.value = [...files.value, ...accepted];
  commit();
}

function remove(index: number) {
  files.value = files.value.filter((_, i) => i !== index);
  commit();
}

watch(
  () => props.modelValue,
  (next) => {
    if (next.length === files.value.length && next.every((f, i) => f === files.value[i])) return;
    files.value = [...next];
    rebuildPreviews();
  }
);

onBeforeUnmount(() => {
  previews.value.forEach((item) => URL.revokeObjectURL(item.url));
});

rebuildPreviews();
</script>
