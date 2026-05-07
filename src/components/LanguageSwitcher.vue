<template>
  <a-dropdown :trigger="['click']" placement="bottomRight">
    <button
      type="button"
      :class="[
        'lang-trigger',
        variant === 'light' ? 'lang-trigger--light' : 'lang-trigger--dark',
      ]"
      :aria-label="t('language.label')"
    >
      <img :src="activeOption.flag" :alt="activeOption.label" class="lang-flag" />
      <span class="lang-code">{{ activeCode.toUpperCase() }}</span>
      <DownOutlined class="lang-caret" />
    </button>
    <template #overlay>
      <a-menu :selected-keys="[activeCode]" @click="onMenuClick">
        <a-menu-item v-for="option in locales" :key="option.code">
          <div class="lang-item">
            <img :src="option.flag" :alt="option.label" class="lang-flag" />
            <span>{{ option.label }}</span>
          </div>
        </a-menu-item>
      </a-menu>
    </template>
  </a-dropdown>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { DownOutlined } from '@ant-design/icons-vue'
import { useLocale } from '@/composables/useLocale'
import type { AppLocale } from '@/locales'

interface Props {
  variant?: 'light' | 'dark'
}
withDefaults(defineProps<Props>(), { variant: 'light' })

const { t } = useI18n()
const { current, locales, setLocale } = useLocale()
const activeCode = computed<AppLocale>(() => current.value)
const activeOption = computed(
  () => locales.find(l => l.code === activeCode.value) ?? locales[0],
)

function onMenuClick({ key }: { key: AppLocale | string }) {
  if (typeof key === 'string' && (key === 'lo' || key === 'en' || key === 'zh')) {
    setLocale(key)
  }
}
</script>

<style scoped>
.lang-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  /* Match the height + padding of an AntD default <a-button> so it sits
     visually aligned with the Logout button next to it. */
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  cursor: pointer;
  border: 1px solid transparent;
  background: transparent;
  font-size: 14px;
  line-height: 1;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.lang-trigger:focus-visible {
  outline: 2px solid #E00C16;
  outline-offset: 2px;
}

.lang-trigger--light {
  color: #1f1f1f;
  border-color: #e5e7eb;
  background: #ffffff;
}
.lang-trigger--light:hover {
  background: #f5f5f5;
}

.lang-trigger--dark {
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.4);
}
.lang-trigger--dark:hover {
  background: rgba(255, 255, 255, 0.12);
}

.lang-flag {
  width: 20px;
  height: 14px;
  object-fit: cover;
  border-radius: 2px;
  display: block;
}

.lang-code {
  font-weight: 600;
  letter-spacing: 0.02em;
}

.lang-caret {
  font-size: 10px;
  opacity: 0.7;
}

.lang-item {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
