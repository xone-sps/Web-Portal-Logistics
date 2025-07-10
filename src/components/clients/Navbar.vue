<template>
  <a-layout-header class="nav-bg a-layout-header flex !px-7">
   <!-- Navbar -->
<div class="w-[30%] flex bg-[#E60012]">
  <div class="flex items-left justify-between py-2 px-4">
    <!-- Left: Logo and Company Name -->
    <div class="flex items-center space-x-3">
      <img :src="logo" alt="HAL Logistics" class="w-12 h-12 rounded-full bg-white p-1" />
      <div class="text-white font-bold text-lg leading-tight">
        HAL Logistics<br />
        <span class="text-xs font-normal">ຮຸ່ງອາລຸນ ສົ່ງດ່ວນ</span>
      </div>
    </div>
    <!-- Right: Language and Auth Buttons -->
  </div>
</div>

<!-- Menu Bar -->
<div class="w-[70%] flex justify-end items-center">
      <div class="flex space-x-6 py-2 px-4 rounded-full">
    <a href="services" class="text-base !text-white px-4 py-2 rounded-full hover:bg-[#fbeaec] !mr-2">ບໍລິການ</a>
    <a href="/aboutus" class="text-base !text-white py-2 rounded-full hover:bg-[#fbeaec] !mr-2">ກ່ຽວກັບພວກເຮົາ</a>
    <a href="/parcel" class="text-base font-medium text-gray-700 px-4 py-2 rounded-full hover:bg-[#fbeaec] !bg-white">ຕິດຕາມພັດສະດຸ</a>
  </div>
  <div class="flex items-center space-x-2 py-2 px-4">
      <!-- <button class="text-white text-sm px-2 py-1 rounded hover:bg-[#c2000f]">LA - Lao ▼</button>| -->
      <a class="!text-white text-sm px-2 py-1 rounded hover:bg-[#c2000f]" href="/login">ເຂົ້າລະບົບ</a>|
      <a class="!text-white text-sm px- py-1 rounded-full !ml-2" href="/register"> ລົງທະບຽນ</a>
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
import logo from "@/assets/images/logo.png";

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
  height: 94px;
  display: flex;
  align-items: center;
  color: #fff;
}
.nav-bg {
  background-color: #E00C16;
}
</style>
