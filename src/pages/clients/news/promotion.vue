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
        <div v-for="promotion in displayedPromotions" :key="promotion.id" class="rounded-lg py-2">
          <div class="flex items-center shadow !h-52 cursor-pointer transition-shadow hover:shadow-lg" @click="showEventDetail(promotion.id)">
            <div class="w-[30%] h-full rounded-lg flex items-center justify-center mr-4 overflow-hidden">
              <div class="h-full w-full flex items-center justify-center">
                <img :src="promotion.image || DEFAULT_NEWS_IMAGE" :alt="promotion.title" class="w-full h-full object-cover rounded-lg hover:scale-105 transition-transform duration-300" />
              </div>
            </div>
            <div class="w-[70%] p-4">
              <p class="text-gray-600 leading-relaxed">{{ new Date(promotion.created_at).toLocaleDateString('lo-LA') }}</p>
              <h2 class="text-2xl font-bold text-gray-900 line-clamp-2">{{ promotion.title }}</h2>
              <p class="text-gray-600 leading-relaxed line-clamp-2">{{ promotion.description }}</p>
              <a-button v-if="safeUrl(promotion.url)" :href="safeUrl(promotion.url)" target="_blank" rel="noopener noreferrer" class="!text-red-600 !mt-2 !border-none" @click.stop>ອ່ານເພີ່ມເຕີມ</a-button>
            </div>
          </div>
        </div>
        
        <div v-if="hasMorePromotions" class="text-center pt-6">
          <a-button @click="loadMore" class="!h-8">
            ສະແດງເພີ່ມເຕີມ
          </a-button>
        </div>
      </div>

      <!-- Event Detail Modal -->
      <a-modal
        v-model:visible="isModalVisible"
        :footer="null"
        :width="700"
        @cancel="handleModalClose"
      >
        <template #title>
          <h3 class="text-xl font-semibold">{{ selectedEvent?.title }}</h3>
        </template>
        <a-spin :spinning="loadingDetail">
          <div v-if="selectedEvent" class="event-detail">
            <img 
              :src="selectedEvent.image || DEFAULT_NEWS_IMAGE" 
              :alt="selectedEvent.title"
              class="w-full h-[300px] object-cover rounded-lg mb-6" 
            />
            <p class="text-gray-600 mb-8">{{ selectedEvent.description }}</p>
            <div class="flex justify-between items-center text-sm text-gray-500 mb-4">
              <span>ວັນທີ: {{ new Date(selectedEvent.created_at).toLocaleDateString('lo-LA') }}</span>
              <a-button v-if="safeUrl(selectedEvent.url)" :href="safeUrl(selectedEvent.url)" target="_blank" rel="noopener noreferrer" type="primary" danger>
                ອ່ານເພີ່ມເຕີມ
              </a-button>
            </div>
          </div>
        </a-spin>
      </a-modal>

    </div>
  </div>
</template>

<script setup lang="ts">
import Breadcrumb from "@/components/breadcrumb.vue";
import { ref, computed, onMounted } from 'vue';
import { api } from '@/plugins/axios';
import { safeUrl } from '@/utils/safeUrl';

const DEFAULT_NEWS_IMAGE = "/src/assets/images/news-default.jpeg";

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
const selectedEvent = ref<PromotionItem | null>(null);
const isModalVisible = ref(false);
const loadingDetail = ref(false);

const showEventDetail = async (id: number) => {
  loadingDetail.value = true;
  isModalVisible.value = true;
  try {
    const response = await api.get(`/event_page/${id}`);
    console.log('Event detail response:', response); // Add logging to check response
    // Find the event in our existing data first
    const event = allPromotions.value.find(p => p.id === id);
    if (response.data && response.data.data) {
      selectedEvent.value = response.data.data;
    } else if (event) {
      // Fallback to using the event from our list if API doesn't return detail
      selectedEvent.value = event;
    }
  } catch (error) {
    console.error('Error fetching event details:', error);
    // Fallback to showing the event from our list on error
    const event = allPromotions.value.find(p => p.id === id);
    if (event) {
      selectedEvent.value = event;
    }
  } finally {
    loadingDetail.value = false;
  }
};

const handleModalClose = () => {
  isModalVisible.value = false;
  selectedEvent.value = null;
};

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