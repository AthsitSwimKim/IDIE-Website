import { CountUp } from '@/components/ui/CountUp'
import { Link } from 'react-router-dom'
import { SignalWave } from '@/components/sections/SignalWave'
import { EngineeringHighlights } from '@/pages/home/EngineeringHighlights'
import { PageHero } from '@/components/sections/PageHero'
import { CompanyProfileText } from '@/components/ui/CompanyProfileText'
import {
  ArrowRight,
  Button,
  Heading,
  KeepPhrases,
  KeepWords,
  Section,
} from '@/components/ui'
import { Seo } from '@/components/layout/Seo'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'
import { contactPerson, getCompany, getIndustries, getServices, ui } from '@/data'
import { yearsOfExperience } from '@/config'

/**
 * About Us — Phase 4
 *
 * ประกอบจากข้อมูลที่บริษัทให้มาจริงทั้งหน้า — ข้อมูลบริษัท ขอบเขตงาน อุตสาหกรรม
 * และผู้ติดต่อ
 *
 * หมวดหนังสือแต่งตั้งจากผู้ผลิตถูกถอดออกตามที่เจ้าของเว็บสั่ง (ก.ย. 2026) —
 * ข้อมูลกับไฟล์ภาพเอกสารยังอยู่ครบใน src/data/company.ts และ public/images/
 * ถ้าจะเอากลับมาให้ดูที่ประวัติ git ของไฟล์นี้
 *
 * เคยมีสามช่องที่ประกาศว่า "รอข้อมูลจากบริษัท" (ประวัติ · วิสัยทัศน์และพันธกิจ · ทีมงาน)
 * ไว้ให้คนรีวิวเห็นว่าหน้านี้จะมีอะไรต่อ ถอดออกตามที่เจ้าของเว็บสั่ง (ก.ย. 2026) —
 * หน้าที่ประกาศว่าตัวเองยังไม่เสร็จให้ลูกค้าเห็น มีราคาแพงกว่าหน้าที่สั้นแต่ครบ
 * ถ้าวันหนึ่งได้ข้อมูลสามอย่างนั้นมา ให้เพิ่มเป็น section ที่มีเนื้อหาจริงไปเลย
 */
export default function About() {
  const { t } = useLocale()
  const { data: company } = useAsyncData(getCompany)
  const { data: services } = useAsyncData(getServices)
  const { data: industries } = useAsyncData(getIndustries)

  const years = yearsOfExperience()

  return (
    <>
      <Seo title={ui.about.title} description={ui.about.lead} />

      <PageHero scene="intercom">
        <Heading level={1}>
          {t(ui.about.title)}
        </Heading>
        <p className="text-white/85 mt-4 max-w-prose">
          <KeepPhrases>{t(ui.about.lead)}</KeepPhrases>
        </p>
      </PageHero>

      {company && (
        <Section className="about-profile">
          <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_1fr] lg:gap-16">
            <div className="min-w-0">
              <Heading level={2} eyebrow="COMPANY PROFILE">
                <KeepWords>{t(company.legalName)}</KeepWords>
              </Heading>
              <div className="text-ink-muted mt-6 space-y-4 leading-relaxed">
                <CompanyProfileText>{t(company.about)}</CompanyProfileText>
              </div>
            </div>
            <aside className="about-identity" aria-label={t(company.legalName)}>
              <div className="about-identity-photo">
                <SignalWave />
                <img src="/images/brand/idie-logo-360.webp" alt="" width={360} height={242}
                  className="w-20 rounded-lg shadow-lg sm:w-24" />
                <dl className="grid grid-cols-2 divide-x divide-white/40">
                  <div>
                    <dt>{t({ th: 'ก่อตั้ง', en: 'Established' })}</dt>
                    <dd>{company.foundedYear}</dd>
                  </div>
                  <div className="pl-5 sm:pl-8">
                    <dt>{t({ th: 'ประสบการณ์', en: 'Experience' })}</dt>
                    <dd><CountUp value={years} /> <span className="text-base">{t({ th: 'ปี', en: 'years' })}</span></dd>
                  </div>
                </dl>
              </div>
              <dl className="divide-line divide-y px-6 sm:px-8">
                <div className="py-5">
                  <dt className="text-primary-600 text-sm font-semibold">{t({ th: 'สำนักงาน', en: 'Office' })}</dt>
                  <dd className="mt-1 text-sm leading-relaxed">{t(company.address)}</dd>
                </div>
                <div className="py-5">
                  <dt className="text-primary-600 text-sm font-semibold">{t(ui.about.contactPersonHeading)}</dt>
                  <dd className="mt-1 text-sm">{contactPerson.name} <span className="text-ink-muted"> · {t(contactPerson.role)}</span></dd>
                </div>
              </dl>
            </aside>
          </div>
        </Section>
      )}

      <EngineeringHighlights />

      <Section tone="dark" className="service-index about-scope">
        <div className="grid items-start gap-9 lg:grid-cols-[30%_1fr] lg:gap-14">
          <div className="lg:sticky lg:top-32">
            <Heading level={2} eyebrow="SCOPE OF WORK">{t(ui.about.scopeHeading)}</Heading>
            <p className="mt-4 text-white/80"><KeepPhrases>{t(ui.about.scopeLead)}</KeepPhrases></p>
          </div>
          <ol className="divide-y divide-white/20 border-y border-white/20">
            {services?.map((service, index) => (
              <li key={service.slug}>
                <Link to={`/services/${service.slug}`} className="about-service group">
                  <span aria-hidden="true" className="stat-figure text-accent-glow text-sm font-semibold">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold leading-snug sm:text-xl">{t(service.name)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">
                      <KeepPhrases>{t(service.shortDescription)}</KeepPhrases>
                    </p>
                  </div>
                  <ArrowRight aria-hidden="true" className="size-5 -rotate-45 transition-transform motion-safe:group-hover:rotate-0" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section>
        <Heading level={2} eyebrow="INDUSTRIES">{t(ui.about.industriesHeading)}</Heading>
        <p className="text-ink-muted mt-4 max-w-2xl"><KeepPhrases>{t(ui.home.industriesLead)}</KeepPhrases></p>
        <ul className="mt-9 grid items-start gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {industries?.map((industry) => (
            <li key={industry.slug}>
              <details className="about-industry">
                <summary>{t(industry.name)}</summary>
                <p className="text-ink-muted pb-5 text-sm leading-relaxed">{t(industry.description)}</p>
              </details>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="dark" spacing="lg" className="blueprint-grid">
        <div className="max-w-2xl">
          <Heading level={2} eyebrow="NEXT STEP">
            {t(ui.home.contactCtaTitle)}
          </Heading>
          <p className="mt-4 text-white/70">{t(ui.home.contactCtaLead)}</p>
          <div className="mt-8">
            <Button to="/contact" variant="onDark" withArrow>
              {t(ui.actions.contactInquiry)}
            </Button>
          </div>
        </div>
      </Section>
    </>
  )
}
