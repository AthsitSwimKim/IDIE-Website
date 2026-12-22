import { Link } from 'react-router-dom'
import { ArrowRight, Button, CoverImage, Heading, KeepPhrases, Reveal, Section } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'
import { getServices, ui } from '@/data'

/**
 * Our Services — Home section 4
 *
 * ใช้แถวใหญ่มีเลขกำกับแทน card grid โดยตั้งใจ — หน้านี้มี grid อยู่หลายที่แล้ว
 * (Brand Partners, Products, References) ถ้าบริการเป็น grid อีกจะกลายเป็นสี่ block
 * หน้าตาเดียวกันเรียงกันลงมา ซึ่งเป็นอาการหลักของเว็บที่ดูเหมือน template
 *
 * แถวใหญ่ยังได้เปรียบเชิงเนื้อหา: ชื่อบริการของ IDIE ยาว (เช่น "โทรศัพท์อุตสาหกรรม
 * และอุปกรณ์ส่งสัญญาณชนิดกันระเบิด") ซึ่งอ่านลำบากในการ์ดแคบ ๆ
 */
export function HomeServices() {
  const { t } = useLocale()
  const { data: services } = useAsyncData(getServices)

  if (!services?.length) return null

  return (
    <Section tone="dark" className="service-index">
      <div className="grid items-start gap-9 lg:grid-cols-[30%_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-32">
          <Heading level={2} eyebrow="OUR SERVICES">
            {t(ui.home.servicesTitle).replace('{count}', String(services.length))}
          </Heading>
          <p className="text-white/75 mt-4">{t(ui.home.servicesLead)}</p>
          <Button to="/services" variant="onDark" withArrow className="mt-7">
            {t(ui.nav.services)}
          </Button>
        </div>

        <ol className="divide-y divide-white/20 border-y border-white/20">
          {services.map((service, index) => (
            <li key={service.slug}>
              <Reveal delay={index * 35}>
                <Link to={`/services/${service.slug}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-white/5 sm:grid-cols-[auto_26%_1fr_auto] sm:gap-6 sm:py-6">
                  <span aria-hidden="true" className="stat-figure text-accent-glow text-sm font-semibold">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="col-span-3 row-start-1 aspect-[2.4] overflow-hidden rounded-md sm:col-span-1 sm:col-start-2 sm:aspect-[1.45]">
                    <CoverImage image={service.cover} label={t(service.name)}
                      className="h-full! rounded-none! border-0! transition-transform duration-500 motion-safe:group-hover:scale-105" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold leading-snug text-white sm:text-xl">{t(service.name)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">
                      <KeepPhrases>{t(service.shortDescription)}</KeepPhrases>
                    </p>
                  </div>
                  <span className="grid size-9 place-items-center rounded-full border border-white/30 transition-colors group-hover:bg-white group-hover:text-primary-600">
                    <ArrowRight aria-hidden="true" className="size-4 -rotate-45 transition-transform motion-safe:group-hover:rotate-0" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
