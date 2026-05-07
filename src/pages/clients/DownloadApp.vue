<template>
  <!-- Tracking Parcel -->
  <section class="w-full py-10 bg-white my-2">
    <div class="text-center mb-6 mx-8">
      <h2 class="lg:text-lg md:text-xl sm:text-base">{{ t('home.download.title') }}</h2>
      <p class="leading-5">{{ t('home.download.subtitle') }}</p>
    </div>
   <div class="mx-auto">
         <div class="flex flex-col items-center">
        <img src="/icons/qr_app.png" :alt="t('home.download.title')" class=" h-100 mb-2" />
      </div>
    </div>

  </section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<style scoped></style>
