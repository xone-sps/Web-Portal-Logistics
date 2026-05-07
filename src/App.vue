<script setup lang="ts">
import { computed } from 'vue'
import { RouterView } from 'vue-router'
import ViewModal from '@/components/modals/ViewModal.vue'
import { useLocaleStore } from '@/stores/useLocaleStore'
import { antdLocaleMap } from '@/locales'

const localeStore = useLocaleStore()
const antdLocale = computed(() => antdLocaleMap[localeStore.current])
</script>

<template>
  <a-config-provider :locale="antdLocale">
    <div>
      <ViewModal />
      <RouterView />
    </div>
  </a-config-provider>
</template>

<style scoped></style>
