<template>
  <section
    class="w-full flex flex-col items-center justify-center bg-gradient-to-b from-[#fff0f0] to-white px-4 sm:px-6 md:px-8 lg:px-4 lg:py-4 sm:py-4 md:py-6 lg:py-4 lg:pt-28 md:pt-24 sm:pt-16 pt-20 lg:min-h-[calc(40vh-3rem)]"
  >
    <div class="text-center mb-6 mt-2">
      <h2 class="lg:text-3xl md:text-2xl sm:text-xl font-bold text-[#E60012] mb-2">
        {{ t('home.hero.title') }}
      </h2>
      <p class="lg:text-lg md:text-2xl sm:text-xl text-gray-700 py-2">{{ t('home.hero.subtitle') }}</p>
    </div>
    <div class="w-full max-w-xl relative">
      <input
        v-model="trackingNumber"
        type="text"
        :placeholder="t('home.search.placeholder')"
        class="w-full h-14 px-6 pr-36 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E60012] text-base bg-white shadow"
        @keyup.enter="onSearch"
      />
      <button
        @click="onSearch"
        :disabled="loading"
        class="absolute top-2 right-3 h-10 px-6 rounded-xl bg-[#E60012] !text-white font-semibold text-base shadow hover:bg-[#c2000f] transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span v-if="loading" class="flex items-center">
          <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ t('home.search.loading') }}
        </span>
        <span v-else>{{ t('home.search.button') }}</span>
      </button>
    </div>
  </section>
</template>
 
<script setup lang="ts">
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useTracking } from "@/composables/useTracking";
import { debounce } from "lodash";
import Breadcrumb from "@/components/breadcrumb.vue";

const { t } = useI18n();
const router = useRouter();
const trackingNumber = ref("");

// Use the tracking composable
const { loading, fetchTracking } = useTracking();

async function onSearch() {
  try {
    const result = await fetchTracking(trackingNumber.value);

    if (result) {
      // Navigate to Parcel page with tracking data and search query
      router.push({
        name: 'parcel', // Make sure this matches your route name
        query: {
          search: trackingNumber.value.trim(),
        }
      });
    }
  } catch (error) {
    // Error is already handled in useTracking composable
  }
}

// Debounced auto-search function (500ms delay)
const debouncedSearch = debounce(async () => {
  // Skip if already loading to prevent duplicate requests
  if (loading.value) return;

  if (trackingNumber.value.trim().length >= 8) {
    await onSearch();
  }
}, 500);

// Watch trackingNumber for auto-search (triggers when 8+ characters)
watch(trackingNumber, (newVal) => {
  const trimmed = newVal.trim();

  // Cancel pending search if input is cleared or too short
  if (trimmed.length < 8) {
    debouncedSearch.cancel();
    return;
  }

  // Skip if already loading
  if (loading.value) return;

  debouncedSearch();
});
</script>

<style scoped></style>
