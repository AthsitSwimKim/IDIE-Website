import { PageHero } from '@/components/sections/PageHero'
import { useEffect, useId, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, Heading, Lightbox, Section } from '@/components/ui'
import { Seo } from '@/components/layout/Seo'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'
import {
  companyFax,
  contactPerson,
  getCompany,
  getProductBySlug,
  getServices,
  submitInquiry,
  ui,
} from '@/data'
import { cn } from '@/utils/cn'

type Field = 'name' | 'company' | 'email' | 'phone' | 'subject' | 'message'
type Values = Record<Field, string>

const EMPTY: Values = { name: '', company: '', email: '', phone: '', subject: '', message: '' }
const REQUIRED: Field[] = ['name', 'email', 'subject', 'message']

/**
 * ลิงก์เบอร์โทรและอีเมลในบล็อกข้อมูลติดต่อ — พื้นที่กด 44px **เฉพาะอุปกรณ์สัมผัส**
 *
 * เหตุผลเดียวกับ `FOOTER_LINK` ใน Footer.tsx และเป็นสาเหตุที่บล็อกนี้ดูจังหวะเพี้ยน:
 * เมื่อบังคับ 44px ทุกอุปกรณ์ ลิงก์เบอร์โทรกลายเป็นกล่องสูง 44px ครอบตัวอักษรที่สูง
 * แค่ 28px เหลือที่ว่างเปล่าอันละ 16px แถวโทรศัพท์ซึ่งมีสองเบอร์จึงสูงถึง 177px
 * ขณะที่แถวที่อยู่สูง 86px — ต่างกันเท่าตัวทั้งที่เนื้อหาไม่ได้ต่างกันขนาดนั้น
 *
 * บนเมาส์เหลือ 32px ซึ่งยังเกินเกณฑ์ขั้นต่ำของ pointer ละเอียด (24×24)
 * ส่วนบนมือถือได้ 44px ครบตามเกณฑ์เหมือนเดิม
 */
const CONTACT_LINK =
  'text-primary-600 inline-flex min-h-8 items-center font-medium underline-offset-4 hover:underline pointer-coarse:min-h-11'

/**
 * Contact — Phase 4
 *
 * ฟอร์มส่งอีเมลถึงบริษัทจริงแล้ว (ส.ค. 2026) ผ่าน `POST /api/contact`
 *
 * ตรวจข้อมูลสองชั้นโดยตั้งใจ — ที่นี่เพื่อบอกผู้ใช้ทันทีโดยไม่ต้องรอเครือข่าย
 * และที่เซิร์ฟเวอร์อีกครั้งเพราะใครก็ยิง POST ตรงมาได้โดยไม่ผ่านฟอร์มนี้
 *
 * **ถ้าส่งไม่สำเร็จต้องบอกให้ชัด** ไม่แสดงหน้าขอบคุณ — ผู้ใช้ที่เดินจากไปโดยคิดว่า
 * บริษัทได้รับคำถามแล้วทั้งที่ไม่ได้รับ คือความเสียหายที่แก้ทีหลังไม่ได้
 * UI ที่ทำให้ผู้ใช้เข้าใจว่าส่งข้อความไปแล้วทั้งที่ไม่ได้ส่ง เป็นความเสียหายที่แก้ทีหลังไม่ได้
 *
 * รองรับ ?product= และ ?service= เพื่อเติมหัวข้อให้อัตโนมัติ — ผู้ใช้ที่กดมาจาก
 * หน้าสินค้าหรือหน้าบริการไม่ต้องพิมพ์ซ้ำว่ากำลังถามเรื่องอะไร
 */
export default function Contact() {
  const { t, locale } = useLocale()
  const [params] = useSearchParams()
  const formId = useId()

  const { data: company } = useAsyncData(getCompany)
  const { data: services } = useAsyncData(getServices)

  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  /**
   * ช่องล่อบอต — ซ่อนจากสายตาและจากโปรแกรมอ่านหน้าจอ ผู้ใช้จริงจึงไม่มีวันกรอก
   * ใช้ตำแหน่ง absolute ออกนอกจอแทน `display:none` เพราะบอตที่ฉลาดขึ้นจะข้าม
   * ช่องที่ถูกซ่อนด้วย CSS ตรง ๆ
   */
  const [honeypot, setHoneypot] = useState('')

  /** ป๊อปอัปแผนที่ขนาดใหญ่ — แยก state จากฟอร์มเพราะไม่เกี่ยวกัน */
  const [mapOpen, setMapOpen] = useState(false)

  const serviceSlug = params.get('service')
  const productSlug = params.get('product')

  const { data: product } = useAsyncData(
    () => (productSlug ? getProductBySlug(productSlug) : Promise.resolve(null)),
    [productSlug],
  )

  /*
    เติมหัวข้อจาก context ที่ผู้ใช้กดมา — ทำครั้งเดียวตอนเข้าหน้า ไม่ทับสิ่งที่ผู้ใช้พิมพ์เอง
    มาได้สองทาง: `?service=` จากหน้ารายละเอียดบริการ และ `?product=` จากหน้าสินค้า
    ชื่อสินค้าเป็นชื่อที่ผู้ผลิตตั้ง จึงเป็น string ไม่ต้องผ่าน t()
  */
  useEffect(() => {
    const service = services?.find((s) => s.slug === serviceSlug)
    const subject = service ? t(service.name) : product?.name
    if (!subject) return
    setValues((prev) => (prev.subject ? prev : { ...prev, subject }))
  }, [services, serviceSlug, product, t])

  function update(field: Field, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    const next: Partial<Record<Field, string>> = {}
    REQUIRED.forEach((field) => {
      if (!values[field].trim()) next[field] = t(ui.contact.required)
    })
    if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      next.email = t(ui.contact.invalidEmail)
    }
    setErrors(next)
    if (Object.keys(next).length > 0) {
      document.getElementById(`${formId}-${Object.keys(next)[0]}`)?.focus()
      return
    }

    setSending(true)
    setSendError(null)
    try {
      await submitInquiry({
        name: values.name.trim(),
        company: values.company.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        locale,
        website: honeypot,
      })
      setSubmitted(true)
      setValues(EMPTY)
    } catch (cause) {
      // ข้อความจากเซิร์ฟเวอร์อธิบายตรงกว่าเมื่อมี (ส่งถี่เกินไป / ระบบเมลยังไม่พร้อม)
      const detail = cause instanceof Error ? cause.message : ''
      setSendError(detail || t(ui.contact.sendFailed))
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <Seo title={ui.contact.title} description={ui.contact.lead} />

      <PageHero scene="engineer">
        <Heading level={1}>
          {t(ui.contact.title)}
        </Heading>
        <p className="text-white/85 mt-4 max-w-prose text-lg">{t(ui.contact.lead)}</p>
      </PageHero>

      <Section spacing="sm">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <Heading level={2}>{t(ui.contact.infoHeading)}</Heading>

            {company && (
              <dl className="spec-list border-line divide-line mt-6 divide-y border-t border-b">
                <div className="relative py-5 pl-12">
                  <svg aria-hidden="true" className="text-primary-600 absolute top-5 left-0 size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0ZM15 10a3 3 0 11-6 0 3 3 0 016 0Z" />
                  </svg>
                  <dt className="text-sm font-semibold text-navy-900">
                    {t(ui.contact.address)}
                  </dt>
                  <dd className="mt-2">{t(company.address)}</dd>
                </div>
                <div className="relative py-5 pl-12">
                  <svg aria-hidden="true" className="text-primary-600 absolute top-5 left-0 size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 3h4l2 6-3 2q2 4 6 6l2-3 6 2v4q0 2-3 2C10 21 3 14 2 6Q2 3 4 3Z" />
                  </svg>
                  <dt className="text-sm font-semibold text-navy-900">{t(ui.contact.phone)}</dt>
                  <dd className="mt-2 space-y-1">
                    {company.phone.map((number) => (
                      <p key={number}>
                        <a
                          href={`tel:${number.replace(/\s/g, '')}`}
                          className={CONTACT_LINK}
                        >
                          {number}
                        </a>
                      </p>
                    ))}
                    <p className="text-ink-muted text-sm">
                      {t(ui.footer.fax)} {companyFax}
                    </p>
                  </dd>
                </div>
                <div className="relative py-5 pl-12">
                  <svg aria-hidden="true" className="text-primary-600 absolute top-5 left-0 size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 5h18v14H3ZM3 6l9 7 9-7" />
                  </svg>
                  <dt className="text-sm font-semibold text-navy-900">{t(ui.contact.email)}</dt>
                  <dd className="mt-2">
                    {company.email.map((address) => (
                      <p key={address}>
                        <a
                          href={`mailto:${address}`}
                          className={`${CONTACT_LINK} break-all`}
                        >
                          {address}
                        </a>
                      </p>
                    ))}
                  </dd>
                </div>
                <div className="relative py-5 pl-12">
                  <svg aria-hidden="true" className="text-primary-600 absolute top-5 left-0 size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0ZM4 21a8 7 0 0116 0" />
                  </svg>
                  <dt className="text-sm font-semibold text-navy-900">
                    {t(ui.contact.contactPerson)}
                  </dt>
                  <dd className="mt-2">
                    {contactPerson.name}
                    <span className="text-ink-muted"> · {t(contactPerson.role)}</span>
                  </dd>
                </div>
              </dl>
            )}

            {company?.mapEmbedUrl && (
              <div className="mt-10">
                <Heading level={2}>{t(ui.contact.mapHeading)}</Heading>

                {/*
                  ครอบ iframe ด้วยกล่องอัตราส่วน 4:3 แทนการใส่ width/height ตายตัว 600×450
                  ตามที่ Google ให้มา — ค่าตายตัวจะล้นจอมือถือและไม่ยืดตามคอลัมน์บนเดสก์ท็อป

                  `title` จำเป็นจริง ไม่ใช่ของแถม: screen reader ประกาศ iframe ด้วยค่านี้
                  ถ้าไม่มีจะได้ยินแค่ "frame" ซึ่งไม่บอกอะไรเลย

                  `loading="lazy"` สำคัญกว่าปกติที่นี่ เพราะ embed ของ Google ดึงสคริปต์
                  และคุกกี้จาก third party — เลื่อนไปให้เกิดตอนผู้ใช้เลื่อนมาถึงจริงเท่านั้น
                */}
                <div className="rounded-card border-line mt-5 aspect-[4/3] overflow-hidden border shadow-card">
                  <iframe
                    src={company.mapEmbedUrl}
                    title={t(ui.contact.mapTitle)}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="h-full w-full border-0"
                  />
                </div>

                {/*
                  ปุ่มขยายแผนที่ในป๊อปอัป — ผู้ใช้ได้แผนที่ใหญ่โดยไม่ต้องออกจากเว็บ

                  หมายเหตุ: ปุ่มนี้เป็นของเรา อยู่นอก iframe — ลิงก์ที่อยู่ **ข้างใน**
                  แผนที่ของ Google (ไอคอนลูกศรบนการ์ดชื่อร้าน, ปุ่มนำทาง) เราแตะไม่ได้
                  เพราะเป็น iframe คนละ origin เบราว์เซอร์ห้ามสคริปต์ข้ามไปยุ่งด้วย
                  กดปุ่มพวกนั้นก็ยังเด้งไป Google Maps ตามเดิม
                */}
                <div className="mt-3">
                  <Button variant="outline" size="sm" onClick={() => setMapOpen(true)}>
                    {t(ui.contact.mapExpand)}
                  </Button>
                </div>

                <Lightbox
                  open={mapOpen}
                  onClose={() => setMapOpen(false)}
                  label={t(ui.contact.mapTitle)}
                >
                  {/*
                    iframe ตัวที่สองสร้างเมื่อเปิดป๊อปอัปเท่านั้น (Lightbox render children
                    เฉพาะตอน open) จึงไม่มีการยิงคำขอไป Google เพิ่มถ้าผู้ใช้ไม่ได้กด
                  */}
                  <iframe
                    src={company.mapEmbedUrl}
                    title={t(ui.contact.mapTitle)}
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="h-[72dvh] w-[88dvw] border-0"
                  />
                </Lightbox>
              </div>
            )}
          </div>

          <div className="contact-form-panel">
            <Heading level={2}>{t(ui.contact.formHeading)}</Heading>


            {submitted ? (
              <output className="border-success/40 bg-success/5 rounded-card mt-6 block border p-6">
                <h3 className="text-h3 font-semibold">{t(ui.contact.submittedTitle)}</h3>
                <p className="text-ink-muted mt-2">{t(ui.contact.submittedBody)}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {/*
                    ใช้ `contactPerson.email` ไม่ใช่ `company.email[0]` — ต้องเป็น
                    ที่อยู่**เดียวกับที่ฟอร์มส่งไปถึง** (`MAIL_TO` ใน server/.env)
                    ไม่งั้นผู้ใช้ที่กดปุ่มนี้เพราะฟอร์มมีปัญหา จะส่งไปคนละกล่อง
                    กับคำถามที่ส่งผ่านฟอร์มสำเร็จ แล้วสองทางนั้นไม่มีใครเห็นพร้อมกัน
                  */}
                  <Button href={`mailto:${contactPerson.email}`} size="sm">
                    {contactPerson.email}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setSubmitted(false)}>
                    {t(ui.contact.sendAnother)}
                  </Button>
                </div>
              </output>
            ) : (
              <form
                onSubmit={(event) => void onSubmit(event)}
                noValidate
                className="mt-6 space-y-5"
              >
                {/* ช่องล่อบอต — อยู่นอกจอ ไม่อยู่ในลำดับ Tab และ screen reader ข้าม */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] size-0 opacity-0"
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    id={`${formId}-name`}
                    label={t(ui.contact.fieldName)}
                    value={values.name}
                    error={errors.name}
                    required
                    onChange={(v) => update('name', v)}
                  />
                  <TextField
                    id={`${formId}-company`}
                    label={`${t(ui.contact.fieldCompany)} (${t(ui.contact.optional)})`}
                    value={values.company}
                    onChange={(v) => update('company', v)}
                  />
                  <TextField
                    id={`${formId}-email`}
                    label={t(ui.contact.fieldEmail)}
                    type="email"
                    value={values.email}
                    error={errors.email}
                    required
                    onChange={(v) => update('email', v)}
                  />
                  <TextField
                    id={`${formId}-phone`}
                    label={`${t(ui.contact.fieldPhone)} (${t(ui.contact.optional)})`}
                    type="tel"
                    value={values.phone}
                    onChange={(v) => update('phone', v)}
                  />
                </div>

                <TextField
                  id={`${formId}-subject`}
                  label={t(ui.contact.fieldSubject)}
                  value={values.subject}
                  error={errors.subject}
                  required
                  onChange={(v) => update('subject', v)}
                />

                <TextField
                  id={`${formId}-message`}
                  label={t(ui.contact.fieldMessage)}
                  value={values.message}
                  error={errors.message}
                  required
                  multiline
                  onChange={(v) => update('message', v)}
                />

                {sendError && (
                  <p role="alert" className="text-danger text-sm">
                    {sendError}
                  </p>
                )}

                <p className="text-ink-muted text-sm">
                  {locale === 'th'
                    ? 'ข้อมูลในแบบฟอร์มจะถูกส่งทางอีเมลให้ทีมงานเพื่อตอบคำถามและติดต่อกลับ กรุณาส่งเฉพาะข้อมูลที่จำเป็น'
                    : 'We email your details to our team to answer your inquiry and follow up. Please include only the information needed.'}
                </p>
                <Button type="submit" size="lg" withArrow disabled={sending}>
                  {sending ? t(ui.contact.sending) : t(ui.contact.submit)}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Section>
    </>
  )
}

/**
 * ช่องกรอกข้อมูลพร้อม label และข้อความ error ที่ผูกกันถูกต้อง
 *
 * error ผูกด้วย aria-describedby + aria-invalid ไม่ใช่แค่เปลี่ยนสีขอบ —
 * ผู้ใช้ screen reader ต้องรู้ว่าช่องไหนผิดและผิดเพราะอะไร
 */
function TextField({
  id,
  label,
  value,
  onChange,
  error,
  required,
  type = 'text',
  multiline,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  type?: string
  multiline?: boolean
}) {
  const errorId = `${id}-error`
  const shared = {
    id,
    value,
    required,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error ? errorId : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
    className: cn(
      'bg-surface mt-2 w-full rounded border px-3 py-2.5 text-sm outline-none',
      'focus:border-primary-600 focus:ring-primary-100 focus:ring-3 transition-colors duration-(--duration-ui)',
      error ? 'border-danger' : 'border-line',
    ),
  }

  return (
    <div className={multiline ? 'sm:col-span-2' : undefined}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {required && (
          <span aria-hidden="true" className="text-danger ml-1">
            *
          </span>
        )}
      </label>

      {multiline ? (
        <textarea {...shared} rows={5} className={cn(shared.className, 'min-h-32')} />
      ) : (
        <input {...shared} type={type} className={cn(shared.className, 'min-h-11')} />
      )}

      {error && (
        <p id={errorId} className="text-danger mt-1.5 text-sm">
          {error}
        </p>
      )}
    </div>
  )
}
