<template>
  <a-layout-footer class="footer !px-7">
    <a-layout-content>
      <div class="flex flex-col md:flex-row pb-2">
        <img :src="logo" class="w-22 h-22 rounded-full object-contain" alt="Logo" />
        <div class="mt-2 text-left pl-2 pr-8">
          <h2 class="text-lg font-bold">HAL Logistics</h2>
          <p class="text-sm">ພວກເຮົາໃຫ້ຫຼາຍກ່ວາການຂົນສົ່ງ</p>
          <p class="text-sm">
            Kayson Phomvihan, Chommany Village, Saysettha District
          </p>
          <p class="text-sm">
            ສາຍດ່ວນ: <a class="!text-white" href="tel:+1419">1419</a>
          </p>
          <div class="py-2">
            <p>ຕິດຕາມພວກເຮົາ</p>
            <div class="flex space-x-2 pt-2">
              <div class="w-10 h-10 flex items-center justify-center rounded-full border-1 border-white">
                <FacebookFilled class="text-white text-xl cursor-pointer" />
              </div>
              <div class="w-10 h-10 flex items-center justify-center rounded-full border-1 border-white">
                <YoutubeFilled class="text-white text-xl cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
        <div class="py-2 text-left md:text-left">
          <h2 class="text-base">ບໍລິການ</h2>
          <div 
            v-for="service in services" 
            :key="service.label"
            @click="handleServiceClick(service)"
            class="text-sm py-1 block !text-white cursor-pointer hover:text-gray-200"
            :class="{ 'opacity-50': service.auth && !hasToken }"
          >
            {{ service.label }}
          </div>
        </div>
        <div class="py-2 text-center md:text-right justify-center md:justify-end items-center md:items-end flex-1">
          <div class="flex flex-col items-center">
            <div class="h-40 w-40 md:h-48 md:w-48 flex items-center justify-center">
              <img src="/icons/qr_app.png" alt="ກອກຂໍ້ມູນລ່ວງໜ້າ" class="w-full h-full object-cover"  />
            </div>
          </div>
        </div>
      </div>
    </a-layout-content>
  </a-layout-footer>
</template>
<script lang="ts" setup>
import { computed } from "vue";
import logo from "@/assets/images/logo_hal.png";
import { FacebookFilled, YoutubeFilled } from "@ant-design/icons-vue";

const services = [
    {
    icon: "/icons/cod.svg",
    label: "ບໍລິການເກັບປາຍທາງ COD",
    link: "/cod/summary",
    auth: true, // Requires authentication
  },
  {
    icon: "/icons/form.svg",
    label: "ບໍລິການປະກັນໄພສິນຄ້າ",
    link: "",
    auth: true, // Requires authentication
  },
  {
    icon: "/icons/feedback.svg",
    label: "ແຈ້ງເຄື່ອງເສຍຫາຍ",
    link: "",
    // No auth property = no authentication required (but no link either)
  },
  {
    icon: "/icons/call_delivery.svg",
    label: "ເອິ້ນຮັບເຄື່ອງ",
    link: "",
    // No auth property = no authentication required (but no link either)
  },

  {
    icon: "/icons/calculator.svg",
    label: "ຄຳນວນຄ່າຂົນສົ່ງ",
    link: "/calculate-freight",
    external: false,
    // No auth property = no authentication required (external link)
  },
];

// Check if user has token (authentication check)
const hasToken = computed(() => {
  return !!localStorage.getItem('token') || !!sessionStorage.getItem('token');
});

const handleServiceClick = (service: any) => {
  if (service.auth && !hasToken.value) {
    // Redirect to login if authentication required but user not logged in
    window.location.href = '/login';
    return;
  }
  
  if (service.link) {
    window.location.href = service.link;
  }
};
</script>
<style scoped>
#components-layout-demo-fixed .logo {
  width: 120px;
  height: 31px;
  background: rgba(255, 255, 255, 0.2);
  margin: 16px 24px 16px 0;
  float: left;
}

.site-layout .site-layout-background {
  background: #fff;
}

[data-theme="dark"] .site-layout .site-layout-background {
  background: #141414;
}

.footer {
  background-color: #e00c16;
  color: #fff;
  padding: 20px 0;
  text-align: center;
  font-size: 14px;
  position: relative !important;
}
</style>
