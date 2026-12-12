import { companyEmail, mainPhone, officeAddresses } from './companyContacts'
import type { AppLocale } from './locales'

type Translation = Record<AppLocale, string>
type DetailRow = { label: Translation; value: string }
type DetailSection = { title: Translation; rows: readonly DetailRow[] }

const registeredAddress = `660049, Российская Федерация, г. ${officeAddresses.ru}`

const companyDetails: readonly DetailSection[] = [
  {
    title: { ru: 'Компания', en: 'Company', fr: 'Entreprise', kk: 'Компания', zh: '公司' },
    rows: [
      {
        label: {
          ru: 'Фирменное наименование',
          en: 'Company name',
          fr: 'Nom commercial',
          kk: 'Фирмалық атауы',
          zh: '公司名称',
        },
        value: 'Ранвей Транс',
      },
      {
        label: {
          ru: 'Позиционирование и наименование',
          en: 'Business description and name',
          fr: 'Activité et dénomination',
          kk: 'Қызмет бағыты және атауы',
          zh: '业务定位及名称',
        },
        value: 'Автомобильная, вездеходная и специализированная техника "Ранвей Транс"',
      },
      {
        label: {
          ru: 'Наименование на латинице',
          en: 'Name in Latin script',
          fr: 'Nom en caractères latins',
          kk: 'Латын қарпіндегі атауы',
          zh: '拉丁字母名称',
        },
        value: 'Runway Trans',
      },
      {
        label: { ru: 'Сайт', en: 'Website', fr: 'Site web', kk: 'Сайт', zh: '网站' },
        value: 'rwt.ru',
      },
    ],
  },
  {
    title: {
      ru: 'Юридическое лицо',
      en: 'Legal entity',
      fr: 'Personne morale',
      kk: 'Заңды тұлға',
      zh: '法人实体',
    },
    rows: [
      {
        label: {
          ru: 'Полное наименование',
          en: 'Full legal name',
          fr: 'Dénomination sociale complète',
          kk: 'Толық атауы',
          zh: '法定全称',
        },
        value: 'Общество с ограниченной ответственностью "Ранвей Транс"',
      },
      {
        label: {
          ru: 'Сокращенное наименование',
          en: 'Short legal name',
          fr: 'Dénomination sociale abrégée',
          kk: 'Қысқартылған атауы',
          zh: '法定简称',
        },
        value: 'ООО "Ранвей Транс"',
      },
      {
        label: {
          ru: 'Юридический адрес',
          en: 'Registered address',
          fr: 'Adresse du siège social',
          kk: 'Заңды мекенжайы',
          zh: '注册地址',
        },
        value: registeredAddress,
      },
      {
        label: {
          ru: 'Фактический адрес',
          en: 'Physical address',
          fr: 'Adresse des locaux',
          kk: 'Нақты мекенжайы',
          zh: '实际地址',
        },
        value: registeredAddress,
      },
      {
        label: {
          ru: 'Почтовый адрес',
          en: 'Mailing address',
          fr: 'Adresse postale',
          kk: 'Пошта мекенжайы',
          zh: '邮寄地址',
        },
        value: registeredAddress,
      },
      {
        label: {
          ru: 'ИНН',
          en: 'Taxpayer ID (INN)',
          fr: 'Identifiant fiscal (INN)',
          kk: 'Салық төлеушінің нөмірі (ИНН)',
          zh: '纳税人识别号（INN）',
        },
        value: '2470001824',
      },
      {
        label: {
          ru: 'ОГРН',
          en: 'State registration number (OGRN)',
          fr: 'Numéro d’immatriculation (OGRN)',
          kk: 'Мемлекеттік тіркеу нөмірі (ОГРН)',
          zh: '国家注册号（OGRN）',
        },
        value: '1202400017852',
      },
      {
        label: {
          ru: 'Код ОКАТО',
          en: 'Territorial classification code (OKATO)',
          fr: 'Code territorial (OKATO)',
          kk: 'Аумақтық жіктеу коды (ОКАТО)',
          zh: '行政区划代码（OKATO）',
        },
        value: '04401377000',
      },
      {
        label: {
          ru: 'Код по ОКПО',
          en: 'Enterprise classification code (OKPO)',
          fr: 'Code de classification des entreprises (OKPO)',
          kk: 'Кәсіпорынның жіктеу коды (ОКПО)',
          zh: '企业分类代码（OKPO）',
        },
        value: '91603224',
      },
      {
        label: {
          ru: 'КПП',
          en: 'Tax registration reason code (KPP)',
          fr: 'Code du motif d’immatriculation fiscale (KPP)',
          kk: 'Салықтық тіркеу себебінің коды (КПП)',
          zh: '税务登记原因代码（KPP）',
        },
        value: '247001001',
      },
      {
        label: {
          ru: 'Код отрасли по ОКВЭД',
          en: 'Economic activity code (OKVED)',
          fr: 'Code d’activité économique (OKVED)',
          kk: 'Экономикалық қызмет коды (ОКВЭД)',
          zh: '经济活动分类代码（OKVED）',
        },
        value: '60.24 - Деятельность автомобильного грузового транспорта',
      },
    ],
  },
  {
    title: { ru: 'Контакты', en: 'Contacts', fr: 'Coordonnées', kk: 'Байланыс', zh: '联系方式' },
    rows: [
      {
        label: { ru: 'Телефон', en: 'Phone', fr: 'Téléphone', kk: 'Телефон', zh: '电话' },
        value: mainPhone.label,
      },
      {
        label: {
          ru: 'Электронный адрес',
          en: 'Email address',
          fr: 'Adresse e-mail',
          kk: 'Электрондық пошта мекенжайы',
          zh: '电子邮箱',
        },
        value: companyEmail.label,
      },
    ],
  },
  {
    title: {
      ru: 'Банковские реквизиты',
      en: 'Bank details',
      fr: 'Coordonnées bancaires',
      kk: 'Банк деректемелері',
      zh: '银行账户信息',
    },
    rows: [
      {
        label: {
          ru: 'Наименование и город банка',
          en: 'Bank name and city',
          fr: 'Nom et ville de la banque',
          kk: 'Банктің атауы және қаласы',
          zh: '银行名称及所在城市',
        },
        value: 'Красноярское отделение №8646 ПАО Сбербанк г. Красноярск',
      },
      {
        label: {
          ru: 'Расчётный счет',
          en: 'Settlement account',
          fr: 'Compte de règlement',
          kk: 'Есеп айырысу шоты',
          zh: '结算账号',
        },
        value: '40702810931000006930',
      },
      {
        label: {
          ru: 'Корреспондентский счет',
          en: 'Correspondent account',
          fr: 'Compte de correspondant',
          kk: 'Корреспонденттік шот',
          zh: '代理行账号',
        },
        value: '30101810800000000627',
      },
      {
        label: {
          ru: 'БИК',
          en: 'Bank identification code (BIK)',
          fr: 'Code d’identification bancaire (BIK)',
          kk: 'Банктің сәйкестендіру коды (БИК)',
          zh: '银行识别码（BIK）',
        },
        value: '040407627',
      },
    ],
  },
  {
    title: { ru: 'Руководитель', en: 'Director', fr: 'Direction', kk: 'Басшы', zh: '负责人' },
    rows: [
      {
        label: {
          ru: 'ФИО руководителя',
          en: 'Director’s full name',
          fr: 'Nom complet du dirigeant',
          kk: 'Басшының аты-жөні',
          zh: '负责人姓名',
        },
        value: 'Владислав Николаевич Пимонов',
      },
    ],
  },
]

export function getCompanyDetails(locale: AppLocale) {
  return companyDetails.map(({ title, rows }) => ({
    title: title[locale],
    rows: rows.map(({ label, value }) => ({ label: label[locale], value })),
  }))
}
