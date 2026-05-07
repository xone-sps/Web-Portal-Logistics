<template>
  <!-- Tracking Parcel -->
  <section class="w-full py-10 bg-white my-2">
    <div class="text-center mb-6 mx-8">
      <h2 class="lg:text-2xl md:text-xl sm:text-base">{{ t('home.services.title') }}</h2>
    </div>
   <div class="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-6 px-4">
       <component
        v-for="service in services"
        :key="service.icon"
        :is="getComponentType(service)"
        :to="getRoutePath(service)"
        :href="getHrefPath(service)"
        @click="handleServiceClick(service, $event)"
        class="flex flex-col items-center cursor-pointer hover:scale-105 transition"
        :target="service.external ? '_blank' : undefined"
        :rel="service.external ? 'noopener' : undefined"
      >
        <img :src="service.icon" :alt="service.label" class="w-12 h-12 mb-2" />
        <span class="text-sm text-gray-700 text-center">{{ service.label }}</span>
      </component>
    </div>
    <AlertModal
      v-model="showAlert"
      :title="t('modal.unavailableTitle')"
      :message="t('home.services.alertMessage')"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useUserStore } from "@/stores/useUserStore";
import AlertModal from "@/components/modals/AlertModal.vue";

const { t } = useI18n();
const router = useRouter();
const userStore = useUserStore();
const showAlert = ref(false);

// Helper functions to determine component type and paths
const getComponentType = (service: any) => {
  if (!service.link || service.link === "") {
    return "div"; // Use div for services without links
  }
  return service.external ? "a" : "router-link";
};

const getRoutePath = (service: any) => {
  if (!service.external && service.link && service.link !== "") {
    return service.link;
  }
  return undefined;
};

const getHrefPath = (service: any) => {
  if (service.external && service.link && service.link !== "") {
    return service.link;
  }
  return undefined;
};

// Check if route requires authentication
const requiresAuth = (service: any) => {
  return service.auth === true;
};

// Handle service click
const handleServiceClick = (service: any, event: Event) => {
  // If no link or empty link, prevent default and show alert
  if (!service.link || service.link === "") {
    event.preventDefault();
    showAlert.value = true;
    return;
  }
  
  // For external links, let the default behavior handle it
  if (service.external) {
    return;
  }
  
  // For internal routes, check authentication if required
  if (requiresAuth(service)) {
    event.preventDefault(); // Prevent default router-link behavior
    
    // Check if user is logged in
    if (!userStore.isAuthenticated) {
      // Redirect to login with return URL
      router.push({
        path: '/login',
        query: { redirect: service.link }
      });
      return;
    }
    
    // User is authenticated, navigate to the route
    router.push(service.link);
    return;
  }
  
  // For non-protected internal routes, let router-link handle it
  // No additional action needed as router-link will handle navigation
};

const services = computed(() => [
  {
    icon: "/icons/form.svg",
    label: t("home.services.preFillForm"),
    link: "/self-service/one-parcel",
    auth: true,
  },
  {
    icon: "/icons/parcel.svg",
    label: t("home.services.parcelStatus"),
    link: "/parcel/outbound",
    auth: true,
  },
  {
    icon: "/icons/cod.svg",
    label: t("home.services.cod"),
    link: "/cod/summary",
    auth: true,
  },
  {
    icon: "/icons/location.svg",
    label: t("home.services.servicePoints"),
    link: "/branch",
  },
  {
    icon: "/icons/call_delivery.svg",
    label: t("home.services.callPickup"),
    link: "",
  },
  {
    icon: "/icons/feedback.svg",
    label: t("home.services.reportDamage"),
    link: "/report/parcel",
    auth: true,
  },
  {
    icon: "/icons/calculator.svg",
    label: t("home.services.calcFreight"),
    link: "/calculate-freight",
    external: false,
  },
]);
</script>

<style scoped>

</style>
