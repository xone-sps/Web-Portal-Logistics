<template>
  <!-- Tracking Parcel -->
  <section class="w-full py-10 bg-white my-2">
    <div class="text-center mb-6 mx-8">
      <h2 class="text-2xl">ບໍລິການຂອງພວກເຮົາ</h2>
    </div>
   <div class="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-6 px-4">
       <component
        v-for="service in services"
        :key="service.label"
        :is="service.external ? 'a' : 'router-link'"
        :to="!service.external ? service.link : undefined"
        :href="service.external ? service.link : undefined"
        class="flex flex-col items-center cursor-pointer hover:scale-105 transition"
        target="_blank"
        rel="noopener"
      >
        <img :src="service.icon" :alt="service.label" class="w-12 h-12 mb-2" />
        <span class="text-sm text-gray-700 text-center">{{ service.label }}</span>
      </component>
    </div>

  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
const services = [
  {
    icon: "/icons/form.svg",
    label: "ກອກຂໍ້ມູນລ່ວງໜ້າ",
    link: "/form", // internal route
  },
  {
    icon: "/icons/parcel.svg",
    label: "ສະຖານະພັດສະດຸ",
    link: "/parcel-status",
  },
  {
    icon: "/icons/cod.svg",
    label: "COD",
    link: "/cod",
  },
  {
    icon: "/icons/location.svg",
    label: "ຈຸດບໍລິການ",
    link: "/locations",
  },
  {
    icon: "/icons/call_delivery.svg",
    label: "ເອິ້ນຮັບເຄື່ອງ",
    link: "/call-delivery",
  },
  {
    icon: "/icons/feedback.svg",
    label: "ແຈ້ງເຄື່ອງເສຍຫາຍ",
    link: "/login",
  },
  {
    icon: "/icons/calculator.svg",
    label: "ຄິດໄລ່ຄ່າຂົນສົ່ງ",
    link: "/calculate", // example external link
    external: true,
  },
];
</script>

<style scoped></style>
