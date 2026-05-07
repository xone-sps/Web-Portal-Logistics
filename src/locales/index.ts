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

export function isSupportedLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as string[]).includes(value)
}
