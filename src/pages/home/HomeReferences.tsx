import { Button, Heading, Section } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'
import { getReferenceCompanies, ui } from '@/data'

export function HomeReferences() {
  const { t } = useLocale()
  const { data: companies } = useAsyncData(() => getReferenceCompanies())

  if (!companies?.length) return null

  return (
    <Section className="client-wall" tone="alt">
      {/* items-start กัน flex-col ยืดปุ่มให้เต็มความกว้างบนจอแคบ */}
      <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <Heading level={2} eyebrow="OUR REFERENCES">
            {t(ui.home.referencesTitle)}
          </Heading>
          <p className="text-ink-muted mt-4">{t(ui.home.referencesLead)}</p>
        </div>
        <Button to="/reference" variant="outline" withArrow className="shrink-0">
          {t(ui.actions.viewAllReferences)}
        </Button>
      </div>

      <div className="client-reel mt-10">
        {[0, 1].map(row => {
          const marks = companies.filter((_, index) => index % 2 === row)
          if (!marks.length) return null
          return (
            <div className="client-lane" key={row} style={{ animationDuration: `${marks.length * 8}s` }}>
              {[0, 1].map(copy => (
                <ul key={copy} aria-hidden={copy === 1}>
                  {marks.map(({ id, logo }) => (
                    <li key={id}>
                      <img src={logo.src} srcSet={logo.srcSet} alt={t(logo.alt)}
                        width={logo.width} height={logo.height} decoding="async" />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
