import { Link } from 'react-router-dom'
import { ArrowRight, Badge } from '@/components/ui'
import { useLocale } from '@/hooks/useLocale'
import { formatDate } from '@/utils/formatDate'
import { ui } from '@/data'
import type { NewsArticle } from '@/types/content'

/**
 * การ์ดข่าว — ใช้ทั้งหน้า /news และหัวข้อข่าวล่าสุดบนหน้าแรก
 * จึงอยู่ใน components/sections ไม่ใช่ใต้ pages ตามกติกาเดียวกับ ProjectCard
 */
export function NewsCard({ article, featured = false }: { article: NewsArticle; featured?: boolean }) {
  const { t, locale } = useLocale()

  if (featured) {
    return (
      <Link to={`/news/${article.slug}`} className="feature-story group rounded-card grid overflow-hidden text-white md:grid-cols-[1.2fr_1fr]">
        <div className="relative aspect-[16/9] overflow-hidden md:aspect-auto md:min-h-80">
          <img src={article.cover.src} srcSet={article.cover.srcSet} alt={t(article.cover.alt)}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        </div>
        <div className="flex flex-col items-start justify-center p-6 lg:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="brand">{t(ui.newsCategory[article.category])}</Badge>
            <time className="text-sm text-white/80" dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
          </div>
          <h3 className="mt-5 text-2xl font-semibold text-balance lg:text-3xl">{t(article.title)}</h3>
          <p className="mt-3 line-clamp-3 text-sm text-white/80">{t(article.excerpt)}</p>
          <span className="mt-6 flex items-center gap-3 font-medium">
            {t(ui.actions.readMore)}<ArrowRight aria-hidden="true" className="size-5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    )
  }

  return (
    <Link
      to={`/news/${article.slug}`}
      className="story-card group flex h-full flex-col"
    >
      <span className="bg-surface-alt block aspect-[16/10] overflow-hidden rounded-card">
        <img
          src={article.cover.src}
          srcSet={article.cover.srcSet}
          alt={t(article.cover.alt)}
          width={article.cover.width}
          height={article.cover.height}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-(--duration-ui) ease-(--ease-out-expo) group-hover:scale-105 motion-reduce:transform-none"
        />
      </span>

      <span className="flex flex-1 flex-col pt-5 pb-6">
        <span className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">{t(ui.newsCategory[article.category])}</Badge>
          <time dateTime={article.publishedAt} className="text-ink-muted text-xs">
            {formatDate(article.publishedAt, locale)}
          </time>
        </span>

        {/*
          18px ไม่ใช่ 20px — ค่าที่เจ้าของงานกำหนดเฉพาะการ์ดข่าวกับการ์ดผลงาน
          เขียนเป็น text-base ตรง ๆ ไม่ผูกกับ token --text-h3 เพราะนี่ไม่ใช่หัวข้อจริง
          เป็น <span> ในลิงก์ ถ้าผูกกับ token หัวข้อ วันที่แก้สเกลหัวข้อทั้งเว็บ
          ขนาดในตารางข่าว/ผลงานจะขยับตามไปด้วยโดยไม่ตั้งใจ

          ไม่บังคับ leading-snug แบบการ์ดสินค้า — หัวข้อที่นี่เป็นภาษาไทยซึ่งมีสระบน
          กับวรรณยุกต์ซ้อนได้สองชั้น กฎ :lang(th) ใน theme.css ที่ให้ระยะบรรทัด 1.75
          จึงเป็นค่าที่ถูกต้องแล้วสำหรับที่นี่
        */}
        <span className="group-hover:text-primary-600 mt-3 text-lg leading-snug font-semibold">
          {t(article.title)}
        </span>
        {/* 16px ตามที่กำหนด — เดิมไม่ได้ระบุขนาดจึงตกไปใช้ 18px ของเนื้อความทั้งเว็บ */}
        <span className="text-ink-muted mt-2 line-clamp-3 flex-1 text-sm">
          {t(article.excerpt)}
        </span>
      </span>
    </Link>
  )
}
