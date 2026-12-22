import { SignalWave } from '@/components/sections/SignalWave'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Section } from '@/components/ui'
import { ui } from '@/data'
import { useLocale } from '@/hooks/useLocale'

type Parent = 'products' | 'services' | 'projects' | 'news' | 'brands'

interface PageHeroProps {
  scene?: 'engineer' | 'refinery' | 'studio' | 'intercom' | 'products' | 'reference' | 'careers' | 'news' | 'contact'
  parent?: Parent
  children: ReactNode
}

/** The studio layout leaves the right column available for project photography. */
export function PageHero({ scene = 'refinery', parent, children }: PageHeroProps) {
  const { t } = useLocale()
  return (
    <Section tone="dark" spacing="none" className="page-hero isolate">
      {scene !== 'studio' && (
        <img className="page-hero-image" data-scene={scene}
          src={`/images/home/${scene}.${scene === 'engineer' || scene === 'refinery' ? 'jpg' : 'png'}`} alt="" />
      )}
      <SignalWave />
      <div className={scene === 'studio' ? '' : 'page-hero-copy'}>
        <Link
          to={parent ? `/${parent}` : '/'}
          className="page-back group mb-5 inline-flex min-h-11 items-center gap-3 text-sm font-medium text-white/85 hover:text-white"
        >
          <ArrowRight className="size-4 rotate-180 transition-transform motion-safe:group-hover:-translate-x-1" aria-hidden="true" />
          {t(ui.nav[parent ?? 'home'])}
        </Link>
        {children}
      </div>
    </Section>
  )
}
