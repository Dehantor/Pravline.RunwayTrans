'use client'

import { Button } from '@/components/ui/button'
import { footerMessages } from '@/i18n/footerMessages'
import type { AppLocale } from '@/i18n/locales'
import { Check, Copy, Download, FileText, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type CompanyDetailsProps = {
  caption?: string
  downloads: readonly { format: 'PDF' | 'Excel'; url: string }[]
  image?: { alt: string; url: string; width?: number; height?: number }
  locale: AppLocale
  sections: readonly { title: string; rows: readonly { label: string; value: string }[] }[]
}

const messages = {
  ru: {
    close: 'Закрыть',
    copy: 'Копировать строку',
    copied: 'Строка скопирована',
    error: 'Не удалось скопировать строку',
    download: 'Скачать',
  },
  en: {
    close: 'Close',
    copy: 'Copy row',
    copied: 'Row copied',
    error: 'Could not copy the row',
    download: 'Download',
  },
  fr: {
    close: 'Fermer',
    copy: 'Copier la ligne',
    copied: 'Ligne copiée',
    error: 'Impossible de copier la ligne',
    download: 'Télécharger',
  },
  kk: {
    close: 'Жабу',
    copy: 'Жолды көшіру',
    copied: 'Жол көшірілді',
    error: 'Жолды көшіру мүмкін болмады',
    download: 'Жүктеп алу',
  },
  zh: {
    close: '关闭',
    copy: '复制此行',
    copied: '已复制此行',
    error: '无法复制此行',
    download: '下载',
  },
} satisfies Record<AppLocale, Record<'close' | 'copy' | 'copied' | 'error' | 'download', string>>

const anchor = 'company-details'

export function CompanyDetails({
  caption,
  downloads,
  image,
  locale,
  sections,
}: CompanyDetailsProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const copyRequest = useRef(0)
  const [copyResult, setCopyResult] = useState<{ rowId: string; copied: boolean } | null>(null)
  const t = messages[locale]
  const title = footerMessages[locale].requisites

  useEffect(() => {
    function openFromHash() {
      const element = dialog.current
      if (window.location.hash === `#${anchor}` && element && !element.open) element.showModal()
    }

    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [])

  async function copyRow(rowId: string, row: { label: string; value: string }) {
    const request = ++copyRequest.current
    let copied = false
    try {
      await navigator.clipboard.writeText(`${row.label}: ${row.value}`)
      copied = true
    } catch {
      /* Report clipboard failures in the dialog. */
    }

    if (request === copyRequest.current && dialog.current?.open) setCopyResult({ rowId, copied })
  }

  function closeDetails() {
    ++copyRequest.current
    setCopyResult(null)
    if (window.location.hash === `#${anchor}`) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      )
    }
    if (document.activeElement === document.body) opener.current?.focus({ preventScroll: true })
  }

  return (
    <div className="scroll-mt-24" id={anchor}>
      <Button
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        ref={opener}
        className="min-h-11 gap-3 px-0 text-start text-base whitespace-normal text-foreground"
        size="clear"
        type="button"
        variant="link"
      >
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        {title}
      </Button>

      <dialog
        aria-labelledby="company-details-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl overscroll-contain rounded-lg border border-border bg-card text-card-foreground shadow-xl backdrop:bg-black/65"
        data-company-details-dialog
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onClose={closeDetails}
        ref={dialog}
      >
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold sm:text-2xl" id="company-details-title">
              {title}
            </h2>
            <Button
              aria-label={t.close}
              className="size-11 shrink-0"
              onClick={() => dialog.current?.close()}
              size="icon"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {downloads.map(({ format, url }) => (
              <Button asChild key={format} variant="outline">
                <a download href={url}>
                  <Download aria-hidden="true" />
                  {t.download} {format}
                </a>
              </Button>
            ))}
          </div>

          {sections.map((section) => (
            <section key={section.title}>
              <h3 className="mb-1.5 text-sm font-semibold">{section.title}</h3>
              <dl className="divide-y divide-border rounded-md border border-border">
                {section.rows.map((row) => {
                  const rowId = `${section.title}/${row.label}`
                  const result = copyResult?.rowId === rowId ? copyResult : null

                  return (
                    <div
                      className="grid cursor-copy grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-3 py-1 hover:bg-muted/50 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]"
                      key={rowId}
                      onDoubleClick={() => void copyRow(rowId, row)}
                    >
                      <dt className="wrap-anywhere text-sm text-muted-foreground">{row.label}</dt>
                      <dd className="col-start-1 row-start-2 text-sm font-medium wrap-anywhere whitespace-pre-line sm:col-start-2 sm:row-start-1">
                        {row.value}
                      </dd>
                      <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">
                        <Button
                          aria-label={`${t.copy}: ${row.label}`}
                          className="size-11"
                          onClick={(event) => {
                            if (event.detail <= 1) void copyRow(rowId, row)
                          }}
                          onDoubleClick={(event) => event.stopPropagation()}
                          size="icon"
                          title={t.copy}
                          type="button"
                          variant="ghost"
                        >
                          {result?.copied ? (
                            <Check aria-hidden="true" />
                          ) : (
                            <Copy aria-hidden="true" />
                          )}
                        </Button>
                      </dd>
                      {result && !result.copied ? (
                        <dd className="col-span-full pb-1 text-sm text-destructive">{t.error}</dd>
                      ) : null}
                    </div>
                  )
                })}
              </dl>
            </section>
          ))}

          <p className="sr-only" role="status">
            {copyResult ? (copyResult.copied ? t.copied : t.error) : ''}
          </p>

          {image ? (
            <img
              alt={image.alt || title}
              className="mx-auto max-h-96 max-w-full rounded-md object-contain"
              height={image.height}
              loading="lazy"
              src={image.url}
              width={image.width}
            />
          ) : null}
          {caption ? (
            <p className="text-sm whitespace-pre-line text-muted-foreground">{caption}</p>
          ) : null}
        </div>
      </dialog>
    </div>
  )
}
