import type { AppLocale } from './locales'

export const officeAddresses: Record<AppLocale, string> = {
  ru: 'Красноярск, ул. Парижской Коммуны, 3',
  en: '3 Parizhskoy Kommuny St., Krasnoyarsk',
  fr: '3, rue Parizhskoy Kommuny, Krasnoïarsk',
  kk: 'Красноярск, Париж Коммунасы көшесі, 3',
  zh: '克拉斯诺亚尔斯克，巴黎公社街3号',
}

// Payload can return the shared default or an older saved address in a different language.
const standardOfficeAddresses = new Set([
  ...Object.values(officeAddresses),
  'Красноярск, ул. Парижской Коммуны, 1',
  '1 Parizhskoy Kommuny St., Krasnoyarsk',
  '1, rue Parizhskoy Kommuny, Krasnoïarsk',
  'Красноярск, Париж Коммунасы көшесі, 1',
  '克拉斯诺亚尔斯克，巴黎公社街1号',
  'Красноярск, ул. Красной Армии, 10',
])

export function resolveOfficeAddress(locale: AppLocale, value: string): string {
  const normalized = value
    .trim()
    .replace(/\s+/gu, ' ')
    .replace(/^г\.\s*/u, '')
    .replace(/,\s*д\.\s*(?=\d+$)/u, ', ')
  return standardOfficeAddresses.has(normalized) ? officeAddresses[locale] : value
}

export const mainPhone = { href: 'tel:+79130303030', label: '8-913-030-30-30' }

export const companyEmail = { href: 'mailto:info@rwt.ru', label: 'info@rwt.ru' }
