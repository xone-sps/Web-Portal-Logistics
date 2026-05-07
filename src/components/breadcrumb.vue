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
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const { t } = useI18n();
const route = useRoute();

// Track current path from window.location for masked URLs
const currentPath = ref(window.location.pathname);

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

interface BreadcrumbMapEntry {
  key: string;       // i18n key for the label
  redirect?: string;
  /** When true the breadcrumb item is rendered as plain text (not a link). */
  notClickable?: boolean;
}

// ✅ Static breadcrumb map keyed by full path -> i18n key
const breadcrumbMap: Record<string, BreadcrumbMapEntry> = {
  "/cod": { key: "sidebar.cod" },
  "/cod/summary": { key: "cod.summaryTab" },
  "/cod/pending": { key: "cod.pendingTab" },
  "/cod/completed": { key: "cod.completedTab" },
  "/parcel/outbound": { key: "route.outboundTitle" },
  "/parcel/inbound": { key: "route.inboundTitle" },
  "/parcel/outbound/detail": { key: "parcel.breadcrumbOutboundDetail", notClickable: true },
  "/parcel/inbound/detail": { key: "parcel.breadcrumbInboundDetail", notClickable: true },
  "/parcel": { key: "parcel.breadcrumbParcel", notClickable: true },
  "/calculate-freight": { key: "route.calculateFreightTitle" },
  "/about-us": { key: "nav.about" },
  "/branch": { key: "route.branchTitle" },
  "/news/list-news": { key: "parcel.breadcrumbNewsList" },
  "/news/promotion": { key: "parcel.breadcrumbPromotion" },
  "/news": { key: "parcel.breadcrumbNews", redirect: "/news/promotion" },
};

const breadcrumbs = computed(() => {
  const pathToUse = currentPath.value.startsWith('/parcel/') ? currentPath.value : route.path;
  const paths = pathToUse.split("/").filter(Boolean);
  let fullPath = "";
  const breadcrumbList: Array<{
    label: string;
    path: string | null;
    redirect?: string;
    clickable: boolean;
  }> = [];

  // Always add Home as first item for non-root pages
  if (pathToUse !== "/") {
    breadcrumbList.push({
      label: t("parcel.breadcrumbHome"),
      path: "/",
      clickable: true,
    });
  }

  const pathItems = paths
    .map((segment, index) => {
      fullPath += `/${segment}`;

      // Skip the dynamic trackingId/trackingNumber for non-last segments
      if (segment === route.params.trackingId) return null;

      // For parcel detail page, the last segment is the tracking number — display it but don't skip
      const isParcelDetail = fullPath.startsWith('/parcel/') && index === paths.length - 1 && paths.length > 1;

      const mapItem = breadcrumbMap[fullPath];
      const label = isParcelDetail
        ? segment
        : mapItem
          ? t(mapItem.key)
          : segment;
      const redirect = mapItem?.redirect;
      const clickable = !mapItem?.notClickable && !isParcelDetail;

      return {
        label,
        path: clickable ? fullPath : null,
        redirect,
        clickable,
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  breadcrumbList.push(...pathItems);

  // Add trackingId at the end (if present)
  if (route.params.trackingId) {
    breadcrumbList.push({
      label: route.params.trackingId as string,
      path: null,
      clickable: false,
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
