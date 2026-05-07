import { storeToRefs } from 'pinia'
import { useLocaleStore } from '@/stores/useLocaleStore'
import type { AppLocale } from '@/locales'

import flagLo from '@/assets/images/flags/lo.svg'
import flagEn from '@/assets/images/flags/en.svg'
import flagZh from '@/assets/images/flags/zh.svg'

export interface LocaleOption {
  code: AppLocale
  label: string
  flag: string
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'lo', label: 'ລາວ', flag: flagLo },
  { code: 'en', label: 'English', flag: flagEn },
  { code: 'zh', label: '中文', flag: flagZh },
]

export function useLocale() {
  const store = useLocaleStore()
  const { current } = storeToRefs(store)

  return {
    current,
    locales: LOCALE_OPTIONS,
    setLocale: (next: AppLocale) => store.setLocale(next),
  }
}
