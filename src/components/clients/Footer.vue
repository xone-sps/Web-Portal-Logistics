<template>
  <a-layout-footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-grid">
        <!-- Brand + contact + social -->
        <div class="footer-brand">
          <div class="brand-head">
            <img :src="logo" alt="HAL Logistics" class="brand-logo" />
            <div>
              <h2 class="brand-name">{{ t('common.brand') }}</h2>
              <p class="brand-sub">{{ t('common.brandTagline') }}</p>
            </div>
          </div>
          <p class="brand-tagline">{{ t('footer.tagline') }}</p>

          <ul class="contact-list">
            <li>
              <EnvironmentOutlined class="contact-icon" />
              <span>{{ t('footer.address') }}</span>
            </li>
            <li>
              <PhoneOutlined class="contact-icon" />
              <a href="tel:1419" class="contact-link">{{ t('nav.hotline') }}: 1419</a>
            </li>
            <li>
              <MailOutlined class="contact-icon" />
              <a href="mailto:info@halexpress.la" class="contact-link">info@halexpress.la</a>
            </li>
          </ul>

          <div class="social-block">
            <p class="follow-label">{{ t('footer.followUs') }}</p>
            <div class="social-row">
              <a href="#" class="social-btn" aria-label="Facebook">
                <FacebookFilled />
              </a>
              <a href="#" class="social-btn" aria-label="YouTube">
                <YoutubeFilled />
              </a>
            </div>
          </div>
        </div>

        <!-- Services links -->
        <div class="footer-col">
          <h3 class="col-title">{{ t('footer.servicesTitle') }}</h3>
          <ul class="link-list">
            <li
              v-for="link in serviceLinks"
              :key="link.labelKey"
            >
              <a
                :href="link.href || '#'"
                @click.prevent="handleLinkClick(link)"
                class="footer-link"
                :class="{ 'is-disabled': link.auth && !hasToken }"
              >
                {{ t(link.labelKey) }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Company links -->
        <div class="footer-col">
          <h3 class="col-title">{{ t('footer.companyTitle') }}</h3>
          <ul class="link-list">
            <li
              v-for="link in companyLinks"
              :key="link.labelKey"
            >
              <router-link :to="link.to" class="footer-link">
                {{ t(link.labelKey) }}
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Get the app -->
        <div class="footer-col footer-app">
          <h3 class="col-title">{{ t('footer.getAppTitle') }}</h3>
          <div class="app-qr">
            <img src="/icons/qr_app.png" alt="HAL Super App QR" />
          </div>
          <p class="app-hint">{{ t('footer.scanToDownload') }}</p>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="footer-bottom">
        <p class="copyright">
          © {{ year }} {{ t('common.brand') }}. {{ t('footer.allRightsReserved') }}.
        </p>
        <div class="legal-links">
          <a href="/hal-pay/privacy-policy.html" target="_blank" rel="noopener">
            {{ t('footer.privacyPolicy') }}
          </a>
        </div>
      </div>
    </div>
  </a-layout-footer>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import logo from "@/assets/images/logo_hal.png";
import {
  FacebookFilled,
  YoutubeFilled,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
} from "@ant-design/icons-vue";

const { t } = useI18n();
const router = useRouter();

const year = new Date().getFullYear();

const hasToken = computed(() => {
  return !!localStorage.getItem("token") || !!sessionStorage.getItem("token");
});

interface ServiceLink {
  labelKey: string;
  href: string;
  auth?: boolean;
}

const serviceLinks: ServiceLink[] = [
  { labelKey: "home.services.cod", href: "/cod/summary", auth: true },
  { labelKey: "footer.parcelInsurance", href: "", auth: true },
  { labelKey: "home.services.reportDamage", href: "/report/parcel", auth: true },
  { labelKey: "home.services.callPickup", href: "" },
  { labelKey: "home.services.calcFreight", href: "/calculate-freight" },
];

const companyLinks = [
  { labelKey: "nav.about", to: "/about-us" },
  { labelKey: "footer.branches", to: "/branch" },
  { labelKey: "nav.tracking", to: "/parcel" },
  { labelKey: "nav.promotion", to: "/news/promotion" },
];

const handleLinkClick = (link: ServiceLink) => {
  if (!link.href) {
    return;
  }
  if (link.auth && !hasToken.value) {
    router.push({ path: "/login", query: { redirect: link.href } });
    return;
  }
  router.push(link.href);
};
</script>

<style scoped>
.site-footer {
  background: linear-gradient(180deg, #c2000f 0%, #8b0009 100%);
  color: #fff;
  padding: 56px 24px 24px;
  position: relative !important;
}

.footer-inner {
  max-width: 1240px;
  margin: 0 auto;
}

/* === Grid === */
.footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 36px;
}
@media (min-width: 640px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 1024px) {
  .footer-grid {
    grid-template-columns: 1.6fr 1fr 1fr 1fr;
    gap: 48px;
  }
}

/* === Brand === */
.brand-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.brand-logo {
  width: 56px;
  height: 56px;
  border-radius: 999px;
  background: #fff;
  padding: 6px;
  object-fit: contain;
  flex-shrink: 0;
}
.brand-name {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #fff;
}
.brand-sub {
  font-size: 13px;
  opacity: 0.85;
  margin: 0;
}
.brand-tagline {
  font-size: 14px;
  opacity: 0.9;
  margin: 0 0 18px;
  line-height: 1.5;
}

/* === Contact list === */
.contact-list {
  list-style: none;
  padding: 0;
  margin: 0 0 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.contact-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.5;
  opacity: 0.92;
}
.contact-icon {
  flex-shrink: 0;
  margin-top: 3px;
  opacity: 0.9;
}
.contact-link {
  color: #fff;
  text-decoration: none;
  transition: opacity 0.2s ease;
}
.contact-link:hover {
  opacity: 0.75;
}

/* === Social === */
.social-block {
  margin-top: 18px;
}
.follow-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.8;
  margin: 0 0 8px;
}
.social-row {
  display: flex;
  gap: 8px;
}
.social-btn {
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 18px;
  transition: background 0.2s ease, transform 0.15s ease;
}
.social-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  transform: translateY(-1px);
}

/* === Columns === */
.col-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 0 0 16px;
  color: #fff;
  opacity: 0.95;
}
.link-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.footer-link {
  color: #fff;
  font-size: 14px;
  text-decoration: none;
  opacity: 0.85;
  transition: opacity 0.2s ease, transform 0.15s ease;
  display: inline-block;
}
.footer-link:hover {
  opacity: 1;
  transform: translateX(2px);
}
.footer-link.is-disabled {
  opacity: 0.55;
  cursor: pointer;
}

/* === Get-the-app column === */
.footer-app .app-qr {
  width: 140px;
  height: 140px;
  background: #fff;
  border-radius: 12px;
  padding: 8px;
  margin-bottom: 12px;
}
.footer-app .app-qr img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.app-hint {
  font-size: 13px;
  opacity: 0.85;
  margin: 0;
  max-width: 200px;
  line-height: 1.45;
}

/* === Bottom bar === */
.footer-bottom {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  opacity: 0.85;
}
@media (min-width: 768px) {
  .footer-bottom {
    flex-direction: row;
  }
}
.copyright {
  margin: 0;
}
.legal-links {
  display: flex;
  gap: 18px;
}
.legal-links a {
  color: #fff;
  text-decoration: none;
  transition: opacity 0.2s ease;
}
.legal-links a:hover {
  opacity: 0.75;
}
</style>
