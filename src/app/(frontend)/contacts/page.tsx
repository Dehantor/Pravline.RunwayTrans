import type { Metadata } from 'next'
import type { LucideIcon } from 'lucide-react'

import { CallbackForm } from '@/components/CallbackForm'
import { CompanyDetails } from '@/components/CompanyDetails'
import { ContactMap } from '@/components/ContactMap'
import {
  companyEmail,
  mainPhone,
  officeAddresses,
  resolveOfficeAddress,
} from '@/i18n/companyContacts'
import { getCompanyDetails } from '@/i18n/companyDetails'
import { getRequestLocale } from '@/i18n/getRequestLocale'
import { getPageText, pageMessages } from '@/i18n/pageMessages'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import Link from 'next/link'

export const revalidate = 600

const contactIcons: Record<string, LucideIcon> = {
  address: MapPin,
  email: Mail,
  hours: Clock,
  message: MessageCircle,
  phone: Phone,
}

const defaultMapLocation = {
  latitude: 56.008209,
  longitude: 92.881071,
}

const requisitesDownloads = [
  { format: 'PDF', url: '/media/runway-trans-requisites.pdf' },
  { format: 'Excel', url: '/media/runway-trans-requisites.xlsx' },
] as const

function getMapLocation(value: string | null | undefined) {
  const decodedValue = value ? decodeURIComponent(value) : ''
  const markerMatch = decodedValue.match(/[?&]marker=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)

  return {
    latitude: markerMatch ? Number(markerMatch[1]) : defaultMapLocation.latitude,
    longitude: markerMatch ? Number(markerMatch[2]) : defaultMapLocation.longitude,
  }
}

export default async function ContactsPage() {
  const locale = await getRequestLocale()
  const t = pageMessages[locale].contacts
  const ru = pageMessages.ru.contacts
  const data = await getCachedGlobal('contactsPage', locale, 1, false)()

  const homeLinkLabel = getPageText(locale, data.homeLinkLabel, ru.homeLink, t.homeLink)
  const breadcrumbsTitle = getPageText(locale, data.breadcrumbsTitle, ru.title, t.title)
  const pageTitle = getPageText(locale, data.pageTitle, ru.title, t.title)
  const contactItems =
    data.id && data.contactItems?.length
      ? data.contactItems
      : [
          {
            id: null,
            icon: 'address',
            label: t.addressTitle,
            value: officeAddresses[locale],
          },
          {
            id: null,
            icon: 'phone',
            label: t.phoneTitle,
            value: mainPhone.label,
            href: mainPhone.href,
          },
          {
            id: null,
            icon: 'email',
            label: t.emailTitle,
            value: companyEmail.label,
            href: companyEmail.href,
          },
        ]
  const requisitesImage =
    typeof data.requisitesImage === 'object' && data.requisitesImage ? data.requisitesImage : null
  const requisitesImageUrl = getMediaUrl(requisitesImage?.url)
  const savedCaption = data.requisitesText?.trim()
  const requisitesCaption =
    savedCaption === ru.requisites || savedCaption === t.requisites ? undefined : savedCaption
  const mapLocation = getMapLocation(data.mapEmbedUrl)

  return (
    <main className="container py-12 md:py-16">
      <nav aria-label={t.breadcrumbsAria} className="mb-8 text-sm text-muted-foreground">
        <Link className="transition-colors hover:text-foreground" href="/">
          {homeLinkLabel}
        </Link>{' '}
        / <span className="text-foreground">{breadcrumbsTitle}</span>
      </nav>

      <section className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        <div className="space-y-8">
          <h1 className="text-3xl font-semibold tracking-tight">{pageTitle}</h1>

          <ul className="space-y-5">
            {contactItems.map((item, index) => {
              const Icon = contactIcons[item.icon] ?? MapPin
              const value =
                item.icon === 'address' ? resolveOfficeAddress(locale, item.value) : item.value

              return (
                <li className="flex items-start gap-3" key={item.id || `${item.label}-${index}`}>
                  <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                    <Icon className="size-5" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    {item.href ? (
                      <Link className="font-medium hover:underline" href={item.href}>
                        {value}
                      </Link>
                    ) : (
                      <p className="whitespace-pre-line font-medium">{value}</p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          <CompanyDetails
            caption={requisitesCaption}
            downloads={requisitesDownloads}
            image={
              requisitesImageUrl
                ? {
                    alt: requisitesImage?.alt ?? '',
                    url: requisitesImageUrl,
                    width: requisitesImage?.width ?? undefined,
                    height: requisitesImage?.height ?? undefined,
                  }
                : undefined
            }
            locale={locale}
            sections={getCompanyDetails(locale)}
          />

          <CallbackForm
            consent={getPageText(locale, data.consentLabel, ru.consent, t.consent)}
            errorMessage={getPageText(
              locale,
              data.errorMessage,
              'Произошла ошибка при отправке.',
              'Произошла ошибка при отправке.',
            )}
            phonePlaceholder={getPageText(
              locale,
              data.phonePlaceholder,
              ru.phonePlaceholder,
              t.phonePlaceholder,
            )}
            submit={getPageText(locale, data.submitLabel, ru.submit, t.submit)}
            submitting={getPageText(locale, data.submittingLabel, 'Отправка...', 'Отправка...')}
            successMessage={getPageText(
              locale,
              data.successMessage,
              'Заявка успешно отправлена.',
              'Заявка успешно отправлена.',
            )}
            title={getPageText(locale, data.callbackTitle, ru.callbackTitle, t.callbackTitle)}
          />
        </div>

        <div className="space-y-6">
          <div
            aria-label={getPageText(locale, data.mapTitle, ru.mapTitle, t.mapTitle)}
            className="h-[480px] overflow-hidden rounded-lg border border-border"
            role="img"
          >
            <ContactMap latitude={mapLocation.latitude} longitude={mapLocation.longitude} />
          </div>
        </div>
      </section>
    </main>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale()
  const t = pageMessages[locale].contacts
  const ru = pageMessages.ru.contacts
  const data = await getCachedGlobal('contactsPage', locale, 0, false)()

  return {
    title: getPageText(locale, data.meta?.title, ru.metadata.title, t.metadata.title),
    description: getPageText(
      locale,
      data.meta?.description,
      ru.metadata.description || '',
      t.metadata.description || '',
    ),
  }
}
