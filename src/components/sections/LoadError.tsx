import { AlertCircleIcon } from '@/components/ui/icons'
import { useLocale } from '@/hooks/useLocale'
import { ui } from '@/data'

export function LoadError({ title }: { title: string }) {
  const { t } = useLocale()
  return (
    <div role="alert" className="border-line bg-surface-alt rounded-card mt-6 flex flex-col items-center justify-center border px-6 py-9 text-center sm:py-12">
      <AlertCircleIcon aria-hidden="true" className="text-primary-600 size-10" strokeWidth={1.5} />
      <h2 className="text-navy-900 mt-4 text-lg font-semibold text-balance">{title}</h2>
      <p className="text-ink-muted mt-2 text-sm text-pretty">{t(ui.states.loadFailedBody)}</p>
    </div>
  )
}
