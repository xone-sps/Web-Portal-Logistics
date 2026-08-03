import { createI18n } from 'vue-i18n'
import enUS from 'ant-design-vue/es/locale/en_US'
import zhCN from 'ant-design-vue/es/locale/zh_CN'

import lo from './lo'
import en from './en'
import zh from './zh'
import antdLo from './antd-lo'

export type AppLocale = 'lo' | 'en' | 'zh'

export const SUPPORTED_LOCALES: AppLocale[] = ['lo', 'en', 'zh']
export const DEFAULT_LOCALE: AppLocale = 'lo'
export const STORAGE_KEY = 'hal_locale'

export const i18n = createI18n<false>({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: 'en',
  messages: { lo, en, zh },
  globalInjection: true,
})

export const antdLocaleMap: Record<AppLocale, typeof enUS> = {
  lo: antdLo,
  en: enUS,
  zh: zhCN,
}

/**
 * Maps the app's UI locale to the language code the backend expects on the
 * `Locale` HTTP header. Kept in one place so backend/UI codes can differ if
 * they ever need to. The backend uses `lo` for Lao (same as the UI).
 */
export const BACKEND_LOCALE_MAP: Record<AppLocale, string> = {
  lo: 'lo',
  en: 'en',
  zh: 'zh',
}

/** Backend-facing locale code for the given app locale (defaults to Lao). */
export function toBackendLocale(locale: unknown): string {
  return BACKEND_LOCALE_MAP[isSupportedLocale(locale) ? locale : DEFAULT_LOCALE]
}

export function isSupportedLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as string[]).includes(value)
}
