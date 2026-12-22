import { LoadError } from '@/components/sections/LoadError'
import { useState } from 'react'
import { PageHero } from '@/components/sections/PageHero'
import type { SiteReference } from '@/types/content'
import { Button, Heading, ImageLightbox, Section } from '@/components/ui'
import { Seo } from '@/components/layout/Seo'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'
import { getReferenceCompanies, getSiteReferences, ui } from '@/data'


/**
 * หน้าลูกค้าอ้างอิง — กล่องข้อมูลโครงการ แล้วตามด้วยกำแพงโลโก้ลูกค้า
 *
 * **ลำดับนี้ตอบคำถามของผู้อ่านตามลำดับที่เขาถามจริง** — คนที่เปิดหน้านี้อยากรู้ว่า
 * "เคยทำงานอะไรมาบ้าง" ก่อน แล้วค่อยดูว่า "ลูกค้าคือใคร" กำแพงโลโก้จึงอยู่ล่าง
 * ทำหน้าที่ยืนยันความน่าเชื่อถือ ไม่ใช่เนื้อหาหลักของหน้า
 *
 * **ข้อมูลมาจากตาราง `site_references` ซึ่งแยกจาก `projects`** ตามที่เจ้าของระบบ
 * กำหนด สองอย่างนี้เขียนถึงผู้อ่านคนละแบบ — หน้า /projects เป็นรายละเอียดเต็ม
 * มีภาพรวมและแนวทางวิศวกรรม ส่วนกล่องนี้เป็นบรรทัดสรุปสำหรับคนที่กำลังประเมิน
 * ว่าจะจ้างหรือไม่ การแยกตารางทำให้แก้อันหนึ่งโดยไม่กระทบอีกอันได้
 */
export default function Reference() {
  const { t } = useLocale()
  const { data: references, loading, error } = useAsyncData(getSiteReferences)
  const { data: companies } = useAsyncData(() => getReferenceCompanies())

  const [query, setQuery] = useState('')
  const [photo, setPhoto] = useState<SiteReference['image']>(null)
  const term = query.trim().toLowerCase()
  const matches = references?.filter(item =>
    [item.name, item.customer, item.location].some(field =>
      [field.th, field.en].some(value => value?.toLowerCase().includes(term))) ||
      String(item.year ?? '').includes(term))

  return (
    <>
      <Seo
        title={{ th: 'ลูกค้าอ้างอิง', en: 'Reference' }}
        description={{
          th: 'องค์กรและโรงงานอุตสาหกรรมชั้นนำที่เคยร่วมงานกับ IDIE',
          en: 'Leading companies and industrial partners that have worked with IDIE.',
        }}
      />

      <PageHero scene="reference">
        <Heading level={1}>
          {t(ui.pages.referenceTitle)}
        </Heading>
        <p className="text-white/85 mt-4 max-w-prose">{t(ui.pages.referenceLead)}</p>
      </PageHero>

      <Section spacing="sm" className="[&>div]:max-w-[62rem]!">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <Heading level={2}>{t(ui.pages.referenceProjectsHeading)}</Heading>
          {!!references?.length && (
            <label className="bg-white border-line focus-within:ring-3 focus-within:ring-primary-100 focus-within:border-primary-600 flex w-full items-center gap-3 rounded-md border px-4 sm:max-w-sm">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="text-primary-600 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
              </svg>
              <input type="search" className="h-12 min-w-0 flex-1 text-sm outline-none"
                value={query} onChange={e => setQuery(e.target.value)}
                aria-label={t(ui.labels.search)}
                placeholder={t({ th: 'ค้นหาโครงการ ลูกค้า สถานที่ หรือปี', en: 'Project, client, location or year' })} />
            </label>
          )}
        </div>

        {loading && !references && (
          <p className="text-ink-muted mt-8 text-sm">{t(ui.states.loading)}</p>
        )}

        {/*
          โหลดไม่สำเร็จกับยังไม่มีผลงาน เป็นคนละเรื่องและต้องพูดคนละอย่าง —
          การบอกว่า "ยังไม่มีผลงาน" ตอน API ล่มคือการบอกข้อมูลที่ผิดกับผู้เข้าชม
        */}
        {error && (
          <LoadError title={t({ th: 'ไม่สามารถแสดงรายชื่อโครงการที่ผ่านมาได้', en: 'Past projects are unavailable' })} />
        )}

        {!error && matches && (matches.length ? (
          <ul className="border-line divide-line mt-8 divide-y border-y border-t-primary-600">
            {matches.map(item => (
              <li key={item.id}>
                <ReferenceRow item={item} onExpand={() => setPhoto(item.image)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <output>{t(ui.states.empty)}</output>
            {query && <Button variant="outline" onClick={() => setQuery('')}>{t(ui.actions.clearFilters)}</Button>}
          </div>
        ))}
        <ImageLightbox image={photo} onClose={() => setPhoto(null)} />
      </Section>

      <Section tone="alt" spacing="md" id="client-logos">
        <Heading level={2}>{t(ui.pages.referenceLogosHeading)}</Heading>

        {companies && companies.length === 0 ? (
          <p className="text-ink-muted mt-8">{t(ui.states.empty)}</p>
        ) : (
          <ul className="mt-8 grid auto-rows-[6.5rem] grid-cols-2 gap-3 sm:auto-rows-[8.5rem] sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:auto-rows-[9rem]">
            {companies?.map((item) => (
              <li
                key={item.id}
                className="client-mark group border-line hover:border-primary-200 grid min-h-0 min-w-0 place-items-center overflow-hidden rounded-xl border bg-white shadow-sm transition-[border-color,box-shadow] hover:shadow-md"
              >
                <img
                  src={item.logo.src}
                  srcSet={item.logo.srcSet}
                  alt={t(item.logo.alt)}
                  width={item.logo.width}
                  height={item.logo.height}
                  loading="lazy"
                  decoding="async"
                  className="h-20 w-4/5 object-contain transition-transform duration-300 motion-safe:group-hover:scale-105 sm:h-28"
                />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  )
}

/**
 * รายการอ้างอิงหน้างานหนึ่งแถว — ภาพซ้าย รายละเอียดขวา คั่นด้วยเส้นบนพื้นขาว
 *
 * ใช้เส้นคั่นแทนการ์ดพื้นสีตามแบบที่เจ้าของระบบเลือกมา รายการแบบนี้กวาดสายตาลงมา
 * ได้ต่อเนื่องกว่าเพราะไม่ต้องข้ามขอบกล่องทีละใบ
 *
 * **สถานที่ยังอยู่ใต้ชื่อลูกค้า ไม่ได้ชิดขวาตามแบบอ้างอิง** — แบบนั้นทำได้เมื่อไม่มี
 * คอลัมน์ภาพเท่านั้น พอหักความกว้างภาพออกแล้ว คอลัมน์ชื่อโครงการเหลือน้อยจนชื่อยาว ๆ
 * ถูกบีบขึ้นบรรทัดทีละคำ (ลองแล้วหน้าล้นแนวนอนด้วย)
 *
 * ใช้ `<dl>` ไม่ใช่ย่อหน้าธรรมดา เพราะเนื้อหาเป็นคู่ "หัวข้อ–ค่า" จริง ๆ
 * โปรแกรมอ่านหน้าจอจะประกาศว่าอะไรคือชื่อโครงการ อะไรคือชื่อลูกค้า
 * แทนที่จะอ่านรวดเป็นข้อความก้อนเดียวจนแยกไม่ออก
 */
function ReferenceRow({ item, onExpand }: { item: SiteReference; onExpand: () => void }) {
  const { t } = useLocale()
  return (
    <article className="mx-auto grid max-w-3xl items-center gap-5 py-7 sm:grid-cols-[32%_1fr] sm:gap-8 lg:grid-cols-[18rem_1fr] lg:gap-10">
      {item.image && (
        <button type="button" onClick={onExpand}
          aria-label={t({ th: 'ขยายภาพ', en: 'Enlarge image' }) + ' ' + t(item.name)}
          className="group bg-surface-alt rounded-card relative aspect-[16/9] w-full cursor-zoom-in overflow-hidden focus-visible:outline-offset-[-4px] sm:aspect-[4/3]">
          <img src={item.image.src} srcSet={item.image.srcSet} alt={t(item.image.alt)}
            loading="lazy" decoding="async"
            className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        </button>
      )}
      <dl className="min-w-0 space-y-2 [overflow-wrap:anywhere] sm:col-start-2">
        <div className="flex items-baseline gap-x-4">
          <dt className="text-primary-600 w-24 shrink-0 text-sm font-medium">{t(ui.labels.projectName)}</dt>
          <dd className="text-navy-900 min-w-0 flex-1 text-[1.125rem] font-medium text-pretty">{t(item.name)}</dd>
        </div>
        <div className="flex items-baseline gap-x-4">
          <dt className="text-ink-muted w-24 shrink-0">{t(ui.labels.customer)}</dt>
          <dd className="min-w-0 flex-1">{t(item.customer)}</dd>
        </div>
        <div className="flex items-baseline gap-x-4">
          <dt className="text-ink-muted w-24 shrink-0">{t(ui.labels.location)}</dt>
          <dd className="min-w-0 flex-1">{t(item.location)}</dd>
        </div>
        {item.year != null && (
          <div className="flex gap-x-4">
            <dt className="text-ink-muted w-24 shrink-0">{t(ui.labels.year)}</dt>
            <dd>{item.year}</dd>
          </div>
        )}
      </dl>
    </article>
  )
}
