<template>
  <a-layout-header class="!bg-white flex items-center justify-between !px-7">
    <!-- Title aligned to start -->
    <a-typography-title :level="4" class="mb-0 text-black">
      <span class="text-xl">{{pageTitle}}</span>
      <p class="text-sub-title">{{pageDescription}}</p>
    </a-typography-title>
    <!-- Avatar aligned to end -->
    <div class="flex items-center">
          <img :src="logo" class="w-22 h-22 rounded-full object-contain px-2" alt="Logo" href="/" target="_blank">
         <span class="!mr-12">ຮຸ່ງອາລຸນ ຂົນສົ່ງດ່ວນ</span>
         <div class="!ml-8">
                <a-button class="cursor-pointer !bg-red-500 !text-white" @click="Logout">
                            ອອກຈາກລະບົບ
        <LogoutOutlined class="!ml-2"/>
      </a-button>
         </div>
    </div>
  </a-layout-header>

</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { LogoutOutlined } from "@ant-design/icons-vue";
import router from "@/router";
import {useUserStore} from "@/stores/useUserStore";
import logo from "@/assets/images/logo_hal.png";

const route = useRoute();
const userStore = useUserStore();
// Dynamically update the title from meta
const pageTitle = computed(() => route.meta.title || "HAL Logistics");
// Get page description from meta
const pageDescription = computed(() => route.meta.description || "");
const Logout = () =>{
  userStore.logout();
  router.push({
    name: "login",
  });
}
</script>

<style scoped>
/* Ensure the navbar does not shrink */
.a-layout-header {
  width: 100%;
  height: 64px;
  display: flex;
  align-items: center;
}
.bg-white {
  background-color: white;
}
.shadow {
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
