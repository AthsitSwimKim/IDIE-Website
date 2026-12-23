import { CountUp } from '@/components/ui/CountUp'
import { useState } from 'react'
import { CompanyProfileText } from '@/components/ui/CompanyProfileText'
import { Button, Heading, ImageLightbox, Reveal, Section } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'
import { getCompany, ui } from '@/data'
import { yearsOfExperience } from '@/config'

/**
 * Company Profile — Home section 2
 *
 * Split 2 คอลัมน์: ข้อความซ้าย ภาพขวา เป็น pattern แรกหลัง hero ที่ต่างจาก hero โดยสิ้นเชิง
 * ข้อความมาจาก company.about ซึ่งเป็นคำแปลของย่อหน้า business activities บนเว็บบริษัทจริง
 */
export function CompanyProfile() {
  const { t } = useLocale()
  const { data: company } = useAsyncData(getCompany)
  const [expanded, setExpanded] = useState(false)
  const years = yearsOfExperience()

  if (!company) return null

  return (
    <Section className="profile-spread">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
        <Reveal>
          <Heading level={2} eyebrow="COMPANY PROFILE">
            {t(ui.home.companyTitle)}
          </Heading>
          {/* ข้อความชุดเดียวกับหน้าเกี่ยวกับเรา — คั่นย่อหน้าด้วยบรรทัดว่างในข้อมูล */}
          <div className="text-ink-muted mt-6 max-w-prose space-y-4 [&>p:lang(th)]:text-balance">
            <CompanyProfileText homeIntro>{t(company.about)}</CompanyProfileText>
          </div>

          <dl className="profile-facts">
            <div>
              <dt className="text-eyebrow text-ink-muted uppercase">
                {t({ th: 'ก่อตั้ง', en: 'Established' })}
              </dt>
              <dd className="stat-figure text-h3 mt-1 font-semibold text-primary-600">{company.foundedYear}</dd>
            </div>
            <div>
              <dt className="text-eyebrow text-ink-muted uppercase">
                {t({ th: 'ประสบการณ์', en: 'Experience' })}
              </dt>
              <dd className="stat-figure text-h3 mt-1 font-semibold text-primary-600">
                <CountUp value={years} />
                <span className="text-ink-muted ml-1 text-base font-medium">
                  {t({ th: 'ปี', en: 'years' })}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-eyebrow text-ink-muted uppercase">
                {t({ th: 'ที่ตั้ง', en: 'Based in' })}
              </dt>
              <dd className="text-h3 mt-1 font-semibold text-primary-600">{t({ th: 'ระยอง', en: 'Rayong' })}</dd>
            </div>
          </dl>

          <div className="mt-9">
            <Button to="/about" withArrow>
              {t(ui.home.companyCta)}
            </Button>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <button className="diagram-viewer" type="button" onClick={() => setExpanded(true)}
            aria-haspopup="dialog" aria-label={t({ th: 'ขยายแผนผัง INTRON-X', en: 'Enlarge INTRON-X diagram' })}>
            <img
              src="/images/home/intron-x-system.webp"
              srcSet="/images/home/intron-x-system-800.webp 800w, /images/home/intron-x-system.webp 1600w"
              sizes="(min-width: 64rem) 45vw, 92vw"
              alt={t(ui.home.companyImageAlt)}
              width={1600} height={990} loading="lazy" decoding="async"
              className="system-diagram w-full p-4 sm:p-7"
            />
            <span className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
              <strong>INTRON-X</strong>
            </span>
          </button>
          <ImageLightbox
            image={expanded ? { src: '/images/home/intron-x-system.webp', width: 1600, height: 990, alt: ui.home.companyImageAlt } : null}
            onClose={() => setExpanded(false)}
          />
        </Reveal>
      </div>
    </Section>
  )
}
