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
          <div v-for="news in displayedNews" :key="news.id" class="bg-white rounded-lg text-left shadow">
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
              <a-button v-if="news.url" :href="news.url" target="_blank" class="!text-red-600 !my-2 !border-none">ອ່ານເພີ່ມເຕີມ</a-button>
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

    </div>
  </div>
</template>

<script setup lang="ts">
import Breadcrumb from "@/components/breadcrumb.vue";
import { ref, computed, onMounted } from 'vue';
import { api } from '@/plugins/axios';

const DEFAULT_NEWS_IMAGE = '/icons/news-placeholder.png'; // Using a placeholder image from your public folder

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
</script>

<style scoped>
/* Additional styling if needed */
</style>