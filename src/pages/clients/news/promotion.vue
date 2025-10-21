<template>
  <div class="min-h-screen">
    <div class="max-w-7xl mx-auto py-2">
      <!-- Hero Section -->
      <div class="text-left">
         <p class="text-lg text-gray-600 mx-auto">
          ອັບເດດໂປຣໂມຊັ່ນ ແລະ ຂໍ້ມູນຂ່າວສານໃໝ່ຈາກພວກເຮົາໄດ້ທີ່ນີ້
        </p>
      </div>

      <!-- Promotions Section -->
      <div class="grid !mb-16 bg-white rounded-lg py-6">
        <div v-for="(promotion, index) in displayedPromotions" :key="index" class="rounded-lg py-2">
          <div class="flex items-center shadow !h-52">
            <div class="w-[30%] h-full rounded-lg flex items-center justify-center mr-4 overflow-hidden">
              <div class="h-full w-full flex items-center justify-center">
                <img :src="promotion.image" :alt="promotion.title" class="w-full h-full object-cover rounded-lg" />
              </div>
            </div>
            <div class="w-[70%]">
              <p class="text-gray-600 leading-relaxed">{{ new Date(promotion.created_at).toLocaleDateString('lo-LA') }}</p>
              <h2 class="text-2xl font-bold text-gray-900">{{ promotion.title }}</h2>
              <p class="text-gray-600 leading-relaxed">{{ truncateText(promotion.description, 100) }}</p>
            </div>
          </div>
        </div>
        
        <div v-if="hasMorePromotions" class="text-center pt-6">
          <a-button @click="loadMore" class="!h-8">
            ສະແດງເພີ່ມເຕີມ
          </a-button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import Breadcrumb from "@/components/breadcrumb.vue";
import { ref, computed, onMounted } from 'vue';
import { api } from '@/plugins/axios';

interface PromotionItem {
  id: number;
  title: string;
  description: string;
  created_at: string;
  image: string;
  status: string;
  type: string;
  url: string | null;
}

const allPromotions = ref<PromotionItem[]>([]);

const fetchPromotions = async () => {
  try {
    const response = await api.get('/event_page', {
      params: {
        type: 'event'
      }
    });
    // Access the data array from the response
    allPromotions.value = response.data.data;
  } catch (error) {
    console.error('Error fetching promotions:', error);
  }
};

const currentPage = ref(1);
const itemsPerPage = 5;

const displayedPromotions = computed(() => {
  return allPromotions.value.slice(0, currentPage.value * itemsPerPage);
});

const hasMorePromotions = computed(() => {
  return currentPage.value * itemsPerPage < allPromotions.value.length;
});

const loadMore = () => {
  if (hasMorePromotions.value) {
    currentPage.value++;
  }
};

const truncateText = (text: string, length: number = 100) => {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
};

onMounted(() => {
  fetchPromotions();
});

</script>

<style scoped>
/* Additional styling if needed */

/* Removed img-promotion class as we're using utility classes directly */
</style>