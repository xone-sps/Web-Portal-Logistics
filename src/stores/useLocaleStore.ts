import { defineStore } from 'pinia'
import {
  DEFAULT_LOCALE,
  STORAGE_KEY,
  i18n,
  isSupportedLocale,
  toBackendLocale,
  type AppLocale,
} from '@/locales'

interface LocaleState {
  current: AppLocale
}

const LANG_CLASSES: AppLocale[] = ['lo', 'en', 'zh']

function applyLocaleSideEffects(locale: AppLocale) {
  i18n.global.locale.value = locale
  const html = document.documentElement
  html.setAttribute('lang', locale)
  LANG_CLASSES.forEach(code => html.classList.toggle(`lang-${code}`, code === locale))
}

export const useLocaleStore = defineStore('locale', {
  state: (): LocaleState => ({ current: DEFAULT_LOCALE }),
  actions: {
    setLocale(next: AppLocale) {
      this.current = next
      applyLocaleSideEffects(next)
      try {
        localStorage.setItem(STORAGE_KEY, next)
        // Keep the backend-facing code in sync so the `Locale` header and any
        // legacy readers (e.g. getLangCode) reflect the chosen language.
        localStorage.setItem('lang_code', toBackendLocale(next))
      } catch {
        // ignore storage failures (private mode, quota)
      }
    },
    hydrate() {
      let stored: string | null = null
      try {
        stored = localStorage.getItem(STORAGE_KEY)
      } catch {
        stored = null
      }
      const next: AppLocale = isSupportedLocale(stored) ? stored : DEFAULT_LOCALE
      if (!isSupportedLocale(stored)) {
        try {
          localStorage.setItem(STORAGE_KEY, next)
        } catch {
          // ignore
        }
      }
      this.setLocale(next)
    },
  },
})
