<template>
  <a-layout class="h-screen">
    <!-- Sidebar: Controlled with CSS -->
    <!-- Main Content -->
    <a-layout class="transition-all duration-300 flex flex-col min-h-screen">
      <Navbar :collapsed="collapsed" />
      <a-layout-content class="flex-1 bg-gray-100 overflow-auto">
        <div class="flex flex-col">
          <div>
            <router-view />
          </div>
          <Footer :collapsed="collapsed" @update:collapsed="collapsed = $event" />
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Footer from "@/components/clients/Footer.vue";
import Navbar from "@/components/clients/Navbar.vue";

const collapsed = ref(false);
</script>

<style scoped>
/* Ensure smooth transition when sidebar collapses */
.a-layout {
  transition: margin-left 0.3s ease-in-out;
}
</style>
