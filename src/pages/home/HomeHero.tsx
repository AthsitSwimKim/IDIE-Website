import { ArrowRight, Button, Container, Section } from '@/components/ui'
import { useLocale } from '@/hooks/useLocale'
import { ui } from '@/data'
import { yearsOfExperience } from '@/config'

export function HomeHero() {
  const { t } = useLocale()

  return (
    <Section tone="dark" spacing="none" bleed className="home-hero isolate overflow-hidden">
      <img
        src="/images/home/intron-x-cover.webp"
        alt=""
        fetchPriority="high"
        className="hero-intron absolute -z-20 max-md:inset-0 max-md:size-full max-md:object-cover max-md:object-right"
      />
      <Container className="hero-layout">
        <div className="hero-copy">
          <p className="flex items-center gap-3 text-eyebrow uppercase">
            <span aria-hidden="true" className="h-0.5 w-10 bg-primary-300" />
            <span>ID Industrial Engineering<span className="hidden sm:inline"> Co., Ltd.</span></span>
          </p>
          <h1 className="mt-6 font-bold text-balance">
            {t({ th: 'ระบบสื่อสารอุตสาหกรรม', en: 'Industrial Communication' })}
            <br />
            {t({ th: 'และสัญญาณเตือนภัย', en: '& Safety Signalling' })}
          </h1>
          <p className="hero-lead">
            {t({
              th: 'ออกแบบ จัดหา ติดตั้ง และดูแลระบบสื่อสารและสัญญาณเตือนภัยสำหรับโรงงานอุตสาหกรรมและพื้นที่อันตราย',
              en: 'We design, supply, install and maintain communication and alarm systems for industrial plants and hazardous areas.',
            })}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
            <Button to="/contact" size="lg" withArrow>
              {t(ui.nav.contact)}
            </Button>
            <Button to="/services" size="lg" variant="outline"
              className="border-white/65! bg-black/10 text-white! hover:bg-white/15!">
              {t(ui.home.viewServices)}
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-4 pb-8 sm:gap-6 sm:pb-10">
          <span className="shrink-0 whitespace-nowrap text-4xl font-semibold tracking-tight sm:text-5xl">{yearsOfExperience()}+</span>
          <div className="border-l border-white/40 pl-4 text-sm sm:pl-6">
            {t(ui.home.heroExperience)}
            <div className="text-xs text-white/80">{t(ui.home.heroLocation)}</div>
          </div>
          <a href="#brands" className="ml-auto hidden items-center gap-3 text-sm sm:flex">
            {t({ th: 'เลื่อนลง', en: 'Scroll down' })}
            <span className="grid size-11 place-items-center rounded-full border border-white/60 transition-colors hover:bg-white/20">
              <ArrowRight aria-hidden="true" className="size-5 rotate-90" />
            </span>
          </a>
        </div>
      </Container>
    </Section>
  )
}
