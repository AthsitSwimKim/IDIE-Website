import { PageHero } from '@/components/sections/PageHero'
import { Seo } from '@/components/layout/Seo'
import { Button, Heading, Section } from '@/components/ui'
import { brandSupplies } from '@/data/brands'
import { industronicPartnerUrl, industronicPath, industronicSeo, intercomPath } from '@/data/intercomSeo'
import { useLocale } from '@/hooks/useLocale'

export default function Industronic() {
  const { t } = useLocale()

  return (
    <>
      <Seo title={industronicSeo.title} description={industronicSeo.description} />

      <PageHero scene="engineer" parent="brands">
        <Heading level={1}>{t(industronicSeo.heading)}</Heading>
        <p className="text-white/85 mt-4 max-w-prose text-lg">{t(industronicSeo.description)}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/contact?service=intercommunication-system" withArrow>
            {t({ th: 'ปรึกษาและขอใบเสนอราคา', en: 'Discuss your project or request a quote' })}
          </Button>
          <Button href={industronicPartnerUrl} variant="onDark">
            {t({ th: 'ดูรายชื่อพันธมิตรจากผู้ผลิต', en: 'See the manufacturer’s partner listing' })}
          </Button>
        </div>
      </PageHero>

      <Section>
        <Heading level={2}>{t({ th: 'อุปกรณ์และเอกสารทางเทคนิค', en: 'Equipment and technical documentation' })}</Heading>
        <ul className="mt-7 grid gap-4 sm:grid-cols-2">
          {brandSupplies.industronic.map((item) => <li className="border-t border-primary-600 bg-surface-alt p-6 font-semibold" key={item.en}>{t(item)}</li>)}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/products?brand=industronic#product-filters" variant="outline">
            {t({ th: 'ดูสินค้า INDUSTRONIC', en: 'Browse INDUSTRONIC products' })}
          </Button>
          <Button to={`${industronicPath}/datasheets`} variant="outline">
            {t({ th: 'ดูดาต้าชีต INDUSTRONIC', en: 'View INDUSTRONIC datasheets' })}
          </Button>
          <Button to={intercomPath} variant="ghost" withArrow>
            {t({ th: 'บริการระบบอินเตอร์คอมอุตสาหกรรม', en: 'Industrial intercom system services' })}
          </Button>
        </div>
      </Section>
    </>
  )
}
