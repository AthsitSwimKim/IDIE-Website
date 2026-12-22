import { Link } from 'react-router-dom'
import { ArrowRight, Section } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'
import { getProductBrands, ui } from '@/data'

export function BrandPartners() {
  const { t } = useLocale()
  const { data: brands } = useAsyncData(getProductBrands)

  if (!brands?.length) return null

  return (
    <Section id="brands" spacing="none" className="border-line border-b">
      <div className="flex flex-col gap-3 py-5 md:flex-row md:items-center md:gap-8 md:py-7">
        <h2 className="sr-only">{t(ui.nav.brands)}</h2>
        <ul className="grid flex-1 grid-cols-2 sm:grid-cols-4 items-center">
          {brands.map((brand) => (
            <li key={brand.id} className="border-line border-l first:border-l-0 max-sm:odd:border-l-0">
              <Link to={`/products?brand=${brand.id}#product-filters`} className="group flex justify-center">
                <img
                  src={brand.logo.src}
                  srcSet={brand.logo.srcSet}
                  alt={t(brand.logo.alt)}
                  width={brand.logo.width}
                  height={brand.logo.height}
                  data-brand={brand.id}
                  className="h-16 w-10/12 object-contain transition-transform group-hover:scale-105 md:h-24"
                />
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/brands" className="group text-primary-600 flex min-h-11 shrink-0 items-center justify-end gap-2 text-sm font-medium">
          {t({ th: 'ดูทุกแบรนด์', en: 'View all brands' })}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    </Section>
  )
}
