<template>
  <div
    class="relative h-32 w-32 overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
  >
    <!-- The wrapper does the centring: utilities put on <a-spin> itself are
         overridden by ant's runtime-injected `.ant-spin-spinning` rule. -->
    <div v-if="loading" class="absolute inset-0 flex items-center justify-center">
      <a-spin />
    </div>

    <a-image
      v-else-if="objectUrl && isImage"
      :src="objectUrl"
      :width="128"
      :height="128"
      class="!object-cover"
    />

    <!-- Receipts are often scanned as PDF; there is nothing to preview, so offer the
         file instead of rendering a broken image. -->
    <a
      v-else-if="objectUrl"
      :href="objectUrl"
      target="_blank"
      rel="noopener"
      class="flex h-full w-full flex-col items-center justify-center gap-1 text-gray-500"
    >
      <FileOutlined class="text-2xl" />
      <span class="px-2 text-center text-xs">{{ attachment.name }}</span>
    </a>

    <div
      v-else
      class="flex h-full w-full items-center justify-center px-2 text-center text-xs text-gray-400"
    >
      {{ t('issue.imageUnavailable') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { FileOutlined } from "@ant-design/icons-vue";
import { claimApi } from "@/api/modules/claim.api";
import type { ClaimAttachment } from "@/types/claim";

/**
 * Loads one attachment.
 *
 * The endpoint returns raw bytes behind the bearer token — there is no public or
 * signed URL, on purpose, because the evidence is photos of damaged goods and
 * receipts carrying names and prices. That means `<img src>` cannot be used: the file
 * is fetched, turned into an object URL, and revoked on unmount.
 *
 * A file that fails to load leaves a gap in the gallery rather than breaking the page.
 */
const props = defineProps<{ claimId: number | string; attachment: ClaimAttachment }>();

const { t } = useI18n();

const objectUrl = ref("");
const isImage = ref(true);
const loading = ref(true);

onMounted(async () => {
  try {
    const blob = await claimApi.attachment(props.claimId, props.attachment.id);
    isImage.value = blob.type.startsWith("image/");
    objectUrl.value = URL.createObjectURL(blob);
  } catch {
    objectUrl.value = "";
  } finally {
    loading.value = false;
  }
});

onBeforeUnmount(() => {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value);
});
</script>
