<template>
  <!-- Tracking Parcel -->
  <section
    class="w-full flex flex-col items-center justify-center py-10 bg-gradient-to-b from-[#fff0f0] to-white px-4 sm:px-6 md:px-8 lg:px-4 py-2 sm:py-2 md:py-6 lg:py-4"
  >
    <div class="text-center mb-6">
      <h2 class="text-3xl font-bold text-[#E60012] mb-2">
        ພວກເຮົາຈະ <span class="text-[#E60012]">ຂົນສົ່ງ</span>
      </h2>
      <p class="text-lg text-gray-700">ພັດສະດຸຂອງທ່ານ ທົ່ວປະເທດ ແລະ ພູມິພາກ</p>
    </div>
    <div class="w-full max-w-xl relative">
      <input
        v-model="trackingNumber"
        type="text"
        placeholder="ປ້ອນເລກພັດສະດຸ, ເບີໂທ"
        class="w-full h-14 px-6 pr-36 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E60012] text-base bg-white shadow"
      />
      <button
        @click="onSearch"
        class="absolute top-2 right-3 h-10 px-6 rounded-xl bg-[#E60012] !text-white font-semibold text-base shadow hover:bg-[#c2000f] transition"
      >
        ຄົ້ນຫາພັດສະດຸ
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";

const trackingNumber = ref("");

function onSearch() {
  // Implement your search logic here
  alert(`Searching for: ${trackingNumber.value}`);
}
</script>

<style scoped></style>
