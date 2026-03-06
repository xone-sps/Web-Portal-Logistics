<template>
  <a-breadcrumb separator=">" class="!mb-2">
    <a-breadcrumb-item
        v-for="(breadcrumb, index) in breadcrumbs"
        :key="index"
    >
      <router-link
          v-if="breadcrumb.path && breadcrumb.clickable"
          :to="breadcrumb.redirect || breadcrumb.path"
          class="!text-black"
      >
        {{ breadcrumb.label }}
      </router-link>
      <span v-else>{{ breadcrumb.label }}</span>
    </a-breadcrumb-item>
  </a-breadcrumb>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

// Track current path from window.location for masked URLs
const currentPath = ref(window.location.pathname);

// Update path when URL is masked
const handleUrlChange = () => {
  currentPath.value = window.location.pathname;
};

onMounted(() => {
  window.addEventListener("popstate", handleUrlChange);
  window.addEventListener("urlmasked", handleUrlChange);
});

onUnmounted(() => {
  window.removeEventListener("popstate", handleUrlChange);
  window.removeEventListener("urlmasked", handleUrlChange);
});

interface BreadcrumbItem {
  label: string;
  redirect?: string;
}

// ✅ Static breadcrumb map for named routes
const breadcrumbMap: Record<string, string | BreadcrumbItem> = {
  "/cod": "ລາຍການ COD",
  "/cod/summary": "ສະຫຼຸບຍອດ COD",
  "/cod/pending": "ລໍຖ້າການໂອນ",
  "/cod/completed": "ໂອນສຳເລັດ",
  "user/parcel": "ພັດສະດຸ",
  "/parcel/outbound": "ພັດສະດຸ ຂາອອກ",
  "/parcel/inbound": "ພັດສະດຸ ຂາເຂົ້າ",
  "/parcel/outbound/detail": "ລາຍລະອຽດ ພັດສະດຸຂາອອກ",
  "/parcel/inbound/detail": "ລາຍລະອຽດ ພັດສະດຸຂາເຂົ້າ",
 "/": "ໜ້າຫຼັກ",
  "/parcel": "ພັດສະດຸ ",
  "/calculate-freight": "ຄິດໄລ່ຄ່າຂົນສົ່ງ",
  "/about-us": "ກ່ຽວກັບພວກເຮົາ",
  "/branch": "ຈຸດບໍລິການ",
     "/news/list-news": "ລາຍການຂ່າວສານ",
     "/news/promotion": "ໂປຣໂມຊັນ",
     "/news": {
       label: "ຂ່າວສານ",
       redirect: "/news/promotion"
     },
};

// ✅ Generate breadcrumbs dynamically
const breadcrumbs = computed(() => {
  // Use currentPath for parcel detail pages (to show masked URL), otherwise use route.path
  const pathToUse = currentPath.value.startsWith('/parcel/') ? currentPath.value : route.path;
  const paths = pathToUse.split("/").filter(Boolean);
  let fullPath = "";
  const breadcrumbList = [];

  // ✅ Always add home as first item for non-root pages
  if (pathToUse !== "/") {
    breadcrumbList.push({
      label: "ໜ້າຫຼັກ",
      path: "/",
      clickable: true,
    });
  }

  const pathItems = paths
      .map((segment, index) => {
        fullPath += `/${segment}`;

        // ✅ Skip the dynamic trackingId/trackingNumber from path for non-last segments
        if (segment === route.params.trackingId) return null;

        // For parcel detail page, the last segment is the tracking number - display it but don't skip
        const isParcelDetail = fullPath.startsWith('/parcel/') && index === paths.length - 1 && paths.length > 1;

        const mapItem = breadcrumbMap[fullPath];
        const label = isParcelDetail ? segment : (typeof mapItem === 'string' ? mapItem : mapItem?.label || segment);
        const redirect = typeof mapItem === 'object' ? mapItem?.redirect : undefined;

        return {
          label,
          path:
              label !== "ພັດສະດຸ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາເຂົ້າ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາອອກ" &&
              !isParcelDetail
                  ? fullPath
                  : null,
          redirect,
          clickable:
              label !== "ພັດສະດຸ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາເຂົ້າ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາອອກ" &&
              !isParcelDetail,
        };
      })
      .filter(Boolean); // ✅ Remove skipped values

  breadcrumbList.push(...pathItems);

  // ✅ Add trackingId at the end (if present)
  if (route.params.trackingId) {
    breadcrumbList.push({
      label: route.params.trackingId as string,
      path: null,
      clickable: false, // ✅ Not clickable since it's a reference value
    });
  }

  return breadcrumbList;
});
</script>

<style scoped>
a {
  transition: color 0.2s ease-in-out;
}

a:hover {
  color: #e00c16;
}
</style>
