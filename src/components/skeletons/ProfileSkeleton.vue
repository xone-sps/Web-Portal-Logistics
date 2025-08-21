<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Profile Header Skeleton -->
    <div class="flex items-center gap-6 bg-white rounded-lg p-6">
      <a-skeleton-avatar :size="80" />
      <div class="flex-1">
        <a-skeleton-input style="width: 200px; height: 24px;" class="!mb-2" />
        <a-skeleton-input style="width: 150px; height: 16px;" class="!mb-1" />
        <a-skeleton-input style="width: 120px; height: 16px;" />
      </div>
    </div>

    <!-- Form Skeleton -->
    <div class="!mx-3">
      <div class="bg-white rounded-lg p-6 !mt-2">
        <a-skeleton-input style="width: 120px; height: 20px;" class="!mb-4" />
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Left Column Skeleton -->
          <div class="space-y-6">
            <div>
              <a-skeleton-input style="width: 80px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
            <div>
              <a-skeleton-input style="width: 100px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
            <div>
              <a-skeleton-input style="width: 60px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
            <div>
              <a-skeleton-input style="width: 80px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
          </div>
          <!-- Right Column Skeleton -->
          <div class="space-y-6">
            <div>
              <a-skeleton-input style="width: 90px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
            <div>
              <a-skeleton-input style="width: 70px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
            <div>
              <a-skeleton-input style="width: 60px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
            <div>
              <a-skeleton-input style="width: 40px; height: 14px;" class="!mb-2" />
              <a-skeleton-input style="width: 100%; height: 32px;" />
            </div>
          </div>
        </div>
        <div class="flex justify-end !mt-6">
          <a-skeleton-button style="width: 120px; height: 32px;" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// No props needed for now, but can be added later for customization
</script>

<style scoped>
</style>