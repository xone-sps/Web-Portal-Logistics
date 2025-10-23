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
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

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
  const paths = route.path.split("/").filter(Boolean);
  let fullPath = "";
  const breadcrumbList = [];
  
  // ✅ Always add home as first item for non-root pages
  if (route.path !== "/") {
    breadcrumbList.push({
      label: "ໜ້າຫຼັກ",
      path: "/",
      clickable: true,
    });
  }
  
  const pathItems = paths
      .map((segment, index) => {
        fullPath += `/${segment}`;

        // ✅ Skip the dynamic trackingId from path
        if (segment === route.params.trackingId) return null;

        const mapItem = breadcrumbMap[fullPath];
        const label = typeof mapItem === 'string' ? mapItem : mapItem?.label || segment;
        const redirect = typeof mapItem === 'object' ? mapItem?.redirect : undefined;

        return {
          label,
          path:
              label !== "ພັດສະດຸ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາເຂົ້າ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາອອກ"
                  ? fullPath
                  : null,
          redirect,
          clickable:
              label !== "ພັດສະດຸ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາເຂົ້າ" &&
              label !== "ລາຍລະອຽດ ພັດສະດຸຂາອອກ",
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
