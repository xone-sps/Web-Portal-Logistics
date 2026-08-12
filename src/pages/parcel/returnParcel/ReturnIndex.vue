<template>
  <!--
    The pending / returned tabs were replaced by the status filter inside the list
    (ທັງໝົດ / ກຳລັງດຳເນີນການຕີກັບ / ຕີກັບສຳເລັດ), so this is now just a host.
  -->
  <div>
    <router-view :key="route.fullPath" />
  </div>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";

const route = useRoute();
</script>
