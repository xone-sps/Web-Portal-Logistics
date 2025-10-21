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
        <div class="grid md:grid-cols-3 gap-8">
          <div v-for="(news, index) in displayedNews" :key="index" class="bg-white rounded-lg text-left shadow">
            <div class="bg-[#FFFDF6] h-52 flex items-center justify-center mx-auto !mb-2">
              <svg class="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/>
              </svg>
            </div>
            <div class="p-6">
              <h3 class="text-xl font-semibold text-gray-900 !mb-3">{{ news.title }}</h3>
              <p class="text-gray-600">{{ news.description }}</p>
              <p class="text-gray-600 py-2">{{ news.date }}</p>
              <a-button class="!text-red-600 !my-2 !border-none">ອ່ານເພີ່ມເຕີມ</a-button>
            </div>
          </div>
        </div>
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
import { ref, computed } from 'vue';

interface NewsItem {
  title: string;
  description: string;
  date: string;
}

const allNewsData: NewsItem[] = [
  {
    title: "COD ສະໝັກເອງໄດ້ແລ້ວຜ່ານ HAL Super App",
    description: "ບໍລິການຂົນສົ່ງສິນຄ້າທົ່ວທຸກແຂວງໃນປະເທດລາວ ດ້ວຍຄວາມປອດໄພ ແລະ ທັນເວລາ",
    date: "12 ຕຸລາ 2024"
  },
  {
    title: "ບໍລິການໃໝ່ HAL Express",
    description: "ສົ່ງສິນຄ້າໄວ ພາຍໃນ 24 ຊົ່ວໂມງ ໃນເຂດນະຄອນຫຼວງວຽງຈັນ",
    date: "15 ຕຸລາ 2024"
  },
  {
    title: "ໂປຣໂມຊັ່ນພິເສດ ລົດໃຫຍ່",
    description: "ຂົນສົ່ງສິນຄ້າຂະໜາດໃຫຍ່ ລາຄາພິເສດ ປີໃໝ່ 2025",
    date: "18 ຕຸລາ 2024"
  },
  {
    title: "ອັບເດດລະບົບຕິດຕາມສິນຄ້າ",
    description: "ຕິດຕາມສິນຄ້າແບບ Real-time ຜ່ານແອັບ HAL",
    date: "20 ຕຸລາ 2024"
  },
  {
    title: "ຂະຫຍາຍບໍລິການໄປຈັງຫວັດ",
    description: "ເພີ່ມເສັ້ນທາງໃໝ່ ຈັງຫວັດສະຫວັນນະເຂດ ແລະ ຈຳປາສັກ",
    date: "22 ຕຸລາ 2024"
  },
  {
    title: "HAL Care - ປະກັນສິນຄ້າ",
    description: "ບໍລິການປະກັນສິນຄ້າເພື່ອຄວາມໝັ້ນໃຈໃນການຂົນສົ່ງ",
    date: "25 ຕຸລາ 2024"
  },
  {
    title: "ລະບົບ Payment ໃໝ່",
    description: "ຮອງຮັບການຈ່າຍເງິນຜ່ານ QR Code ແລະ Mobile Banking",
    date: "28 ຕຸລາ 2024"
  },
  {
    title: "ຂະຫຍາຍຊົ່ວໂມງການບໍລິການ",
    description: "ບໍລິການ 24/7 ສຳລັບການຮັບສິນຄ້າໃນເມືອງຫຼວງ",
    date: "30 ຕຸລາ 2024"
  },
  {
    title: "ບໍລິການລູກຄ້າ VIP",
    description: "ຊ່ອງທາງພິເສດສຳລັບລູກຄ້າທີ່ຂົນສົ່ງເປັນປະຈຳ",
    date: "2 ພະຈິກ 2024"
  },
  {
    title: "ອັບເດດ Mobile App",
    description: "ຟີເຈີໃໝ່ ການຄິດໄລ່ລາຄາແບບອັດຕະໂນມັດ",
    date: "5 ພະຈິກ 2024"
  },
  {
    title: "ໂປຣໂມຊັ່ນປີໃໝ່",
    description: "ຫຼຸດລາຄາພິເສດ 20% ສຳລັບການສົ່ງສິນຄ້າຂ້າມແຂວງ",
    date: "8 ພະຈິກ 2024"
  },
  {
    title: "ຂະຫຍາຍພື້ນທີ່ບໍລິການ",
    description: "ເພີ່ມເສັ້ນທາງໄປຈັງຫວັດໄຊຍະບູລີ ແລະ ຫຼວງພະບາງ",
    date: "10 ພະຈິກ 2024"
  }
];

const currentPage = ref(1);
const itemsPerPage = 5;

const displayedNews = computed(() => {
  return allNewsData.slice(0, currentPage.value * itemsPerPage);
});

const hasMoreItems = computed(() => {
  return currentPage.value * itemsPerPage < allNewsData.length;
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