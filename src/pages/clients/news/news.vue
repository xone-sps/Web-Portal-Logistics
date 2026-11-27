<template>
  <div class="min-h-screen bg-white">
    <div class="max-w-7xl mx-auto">
      <!-- Hero Section -->
      <div class="text-left">
        <p class="text-lg text-gray-600 mx-auto">
          ອັບເດດໂປຣໂມຊັ່ນ ແລະ ຂໍ້ມູນຂ່າວສານໃໝ່ຈາກພວກເຮົາໄດ້ທີ່ນີ້
        </p>
      </div>

      <!-- News Section -->
      <div class="mb-16 py-6">
        <a-spin :spinning="loading">
          <div class="grid md:grid-cols-3 gap-8">
          <div v-for="news in displayedNews" :key="news.id" 
            class="bg-white rounded-lg text-left shadow cursor-pointer transition-shadow hover:shadow-lg"
            @click="showEventDetail(news.id)">
            <div class="h-54 w-full overflow-hidden">
              <img 
                :src="news.image || DEFAULT_NEWS_IMAGE" 
                :alt="news.title" 
                class="w-full h-full object-cover hover:scale-110 transition-transform duration-300" 
              />
            </div>
            <div class="p-6">
              <h3 class="text-xl font-semibold text-gray-900 !mb-3 line-clamp-2">{{ news.title }}</h3>
              <p class="text-gray-600 line-clamp-3">{{ news.description }}</p>
              <p class="text-gray-600 py-2">{{ new Date(news.created_at).toLocaleDateString('lo-LA') }}</p>
              <a-button v-if="safeUrl(news.url)" :href="safeUrl(news.url)" target="_blank" rel="noopener noreferrer" class="!text-red-600 !my-2 !border-none" @click.stop>ອ່ານເພີ່ມເຕີມ</a-button>
            </div>
          </div>
        </div>
        </a-spin>
        <div v-if="hasMoreItems" class="text-center pt-6">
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


const DEFAULT_NEWS_IMAGE = '/icons/news-placeholder.png'; // Using a placeholder image from your public folder

const isModalVisible = ref(false);
const loadingDetail = ref(false);
const selectedEvent = ref<NewsItem | null>(null);

interface NewsItem {
  id: number;
  title: string;
  description: string;
  priority: number;
  status: string;
  type: string;
  image: string | null;
  url: string | null;
  created_at: string;
  updated_at: string;
}

const allNewsData = ref<NewsItem[]>([]);
const loading = ref(false);
const currentPage = ref(1);
const itemsPerPage = 6;

const fetchNews = async () => {
  try {
    loading.value = true;
    const response = await api.get('/event_page', {
      params: {
        type: 'event'
      }
    });
    allNewsData.value = response.data.data;
  } catch (error) {
    console.error('Error fetching news:', error);
  } finally {
    loading.value = false;
  }
};

// Fetch news when component mounts
onMounted(() => {
  fetchNews();
});

const displayedNews = computed(() => {
  return allNewsData.value.slice(0, currentPage.value * itemsPerPage);
});

const hasMoreItems = computed(() => {
  return currentPage.value * itemsPerPage < allNewsData.value.length;
});

const loadMore = () => {
  if (hasMoreItems.value) {
    currentPage.value++;
  }
};

const showEventDetail = async (id: number) => {
  try {
    loadingDetail.value = true;
    isModalVisible.value = true;
    const response = await api.get(`/event_page/${id}`);
    selectedEvent.value = response.data;
  } catch (error) {
    console.error('Error fetching event detail:', error);
  } finally {
    loadingDetail.value = false;
  }
};

const handleModalClose = () => {
  isModalVisible.value = false;
  selectedEvent.value = null;
};
</script>

<style scoped>
/* Additional styling if needed */
</style>