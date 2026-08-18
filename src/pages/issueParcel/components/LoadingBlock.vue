<template>
  <div
    class="flex w-full items-center justify-center"
    :style="{ minHeight: `${minHeight}px` }"
  >
    <a-spin :size="size" />
  </div>
</template>

<script setup lang="ts">
/**
 * A centred loading state with a reserved height.
 *
 * Two reasons this exists instead of `<a-spin>` used directly:
 *
 *  1. Positioning classes must go on a WRAPPER, never on `<a-spin>` itself.
 *     ant-design-vue v4 injects its CSS at runtime, so `.ant-spin-spinning`
 *     (`position: static; display: inline-block`) lands after the Tailwind sheet and
 *     wins — any `absolute`/`flex` utility put on the component is silently dropped.
 *
 *  2. `<a-spin>` wrapped AROUND content centres the indicator against that content's
 *     box. While the content is still null the box has no height, so the spinner ends
 *     up squashed against the top edge. Reserving a height keeps it in the middle of
 *     the space the content will occupy.
 */
withDefaults(defineProps<{ minHeight?: number; size?: "small" | "default" | "large" }>(), {
  minHeight: 240,
  size: "large",
});
</script>
