import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import en from './locales/en.json'
import pt from './locales/pt-BR.json'

const key = 'cwmystats.language'
let language = 'en'
try {
  if (localStorage.getItem(key) === 'pt-BR') language = 'pt-BR'
} catch { /* Storage may be disabled. */ }

i18n.on('languageChanged', code => {
  document.documentElement.lang = code
  try {
    localStorage.setItem(key, code)
  } catch { /* Keep the selection for this session. */ }
})

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, 'pt-BR': { translation: pt } },
  lng: language,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')

// PostgreSQL returns MON-YYYY or DD-MON-YYYY. Keep these keys locale-independent.
export function dateKey(periodo: string) {
  const [year, month, day = '01'] = periodo.split('-').reverse()
  return [year, String(months.indexOf(month) + 1).padStart(2, '0'), day].join('-')
}

export function useChart() {
  const { t, i18n } = useTranslation()
  const locale = i18n.language
  const number = new Intl.NumberFormat(locale)
  const month = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' })
  return {
    t,
    locale,
    count: (value: unknown) => number.format(Number(value)),
    decimal: (value: number, digits = 1) => value.toLocaleString(locale, {
      minimumFractionDigits: digits, maximumFractionDigits: digits,
    }),
    period: (value: unknown) => typeof value === 'string' && value
      ? month.format(new Date(dateKey(value) + 'T12:00:00'))
      : t('undated'),
  }
}
