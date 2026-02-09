<template>
  <div class="flex items-center gap-3">
    <!-- Per Page Selector -->
    <div class="flex items-center gap-2">
      <span class="text-gray-600 text-sm">ສະແດງ:</span>
      <a-select
        v-model:value="localPageSize"
        style="width: 80px"
        size="middle"
        @change="handlePageSizeChange"
      >
        <a-select-option :value="30">30</a-select-option>
        <a-select-option :value="50">50</a-select-option>
        <a-select-option :value="100">100</a-select-option>
        <a-select-option :value="150">150</a-select-option>
        <a-select-option :value="200">200</a-select-option>
      </a-select>
    </div>

    <!-- Page Info -->
    <span class="text-gray-600 text-sm">
      ໜ້າ {{ currentPage }}
    </span>

    <!-- Previous Button -->
    <a-button
      :disabled="!pagination.prevPageUrl"
      class="!flex !items-center !justify-center"
      @click="changePage(pagination.prevPageUrl, 'prev')"
    >
      <LeftOutlined class="!m-0" />
    </a-button>

    <!-- Next Button -->
    <a-button
      :disabled="!pagination.nextPageUrl"
      class="!flex !items-center !justify-center"
      @click="changePage(pagination.nextPageUrl, 'next')"
    >
      <RightOutlined class="!m-0" />
    </a-button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { LeftOutlined, RightOutlined } from "@ant-design/icons-vue";

// Define props
const props = defineProps({
  pagination: {
    type: Object,
    required: true,
  },
});

// Define emits
const emit = defineEmits(["paginate", "pageSizeChange"]);

// Local state for page size - initialize from props or default to 50
const localPageSize = ref(50);

// Initialize on mount
onMounted(() => {
  if (props.pagination.pageSize) {
    localPageSize.value = props.pagination.pageSize;
  }
});

// Computed current page
const currentPage = computed(() => props.pagination.currentPage || 1);

// Watch for external pageSize changes from store
watch(() => props.pagination.pageSize, (newSize) => {
  if (newSize && newSize !== localPageSize.value) {
    localPageSize.value = newSize;
  }
}, { immediate: true });

// Handle page size change
function handlePageSizeChange(newSize: number) {
  localPageSize.value = newSize;
  emit("pageSizeChange", newSize);
}

// Change page function
function changePage(page: string | null, direction: 'next' | 'prev') {
  if (page) {
    const pattern = "cursor=";
    const cursorIndex = page.indexOf(pattern);
    const cursor = cursorIndex !== -1
      ? page.slice(cursorIndex + pattern.length)
      : "";
    emit("paginate", cursor, direction);
  }
}
</script>
