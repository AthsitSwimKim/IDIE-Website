import { useEffect } from 'react'

// Animate a card as one unit, and long-form content paragraph by paragraph.
const groups = [
  '[data-reveal]', '.section-title', '.partner-mark', '.client-mark', '.diagram-viewer',
  '.service-scope-card', '.service-index ol li', '.sector-list > *', '.why-item',
  '.about-service', '.about-industry', '.about-identity-photo', '.job-listing',
  '.story-card', '.feature-story', '.catalog-item', 'li > article.grid',
  '.site-footer .grid > *', '.admin-banner', '.admin-path', '.admin-link',
  '.admin-main tbody tr', '.admin-main thead', '.catalog-brands button',
  '.client-reel', '.product-spec button', 'a[href$=".pdf"]',
].join(',')

const targets = [
  groups, 'main :is(h2,h3,h4,p,figure,blockquote,iframe,pre)',
  'main :is(ul,ol) > li', 'main dl > div', 'main img', 'main a.rounded-md',
  'main form:not(.admin-editor) > :is(div,label,fieldset,button)',
  '.admin-editor > .rounded-card > *', '.admin-editor > div:last-child',
  'main details > summary', 'main nav > a', 'main .content-toolbar',
  'main .rounded-card > header', '.site-footer > div > :last-child',
].join(',')

const skip = [
  '.home-hero', '.page-hero', '.sr-only', 'dialog', '[role="alert"]',
  '[role="status"]', '[aria-hidden="true"]', '[aria-live]', '.admin-unavailable',
].join(',')

export function ContentMotion() {
  useEffect(() => {
    const root = document.getElementById('root')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!root || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(entries => {
      let order = 0
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue
        observer.unobserve(target)
        if (!target.isConnected || reduced.matches || target.matches(':focus-within')) continue
        const delay = Math.min(Number(target.dataset.revealDelay) || order * 65, 260)
        target.style.setProperty('--arrival-delay', delay + 'ms')
        target.classList.add('copy-arrival')
        order++
      }
    })

    function watch(element: Element) {
      if (element.classList.contains('copy-arrival') || element.closest(skip)) return
      const parent = element.parentElement
      if (parent?.closest(groups)) return
      // Prefer individual cards inside a list over animating the whole row twice.
      if (element.matches('li') && element.querySelector(groups)) return
      if (!element.matches(groups) && parent?.closest('li, dl > div, figure, form > fieldset, form:not(.admin-editor) > div, .admin-editor > .rounded-card > *, .content-toolbar')) return
      observer.observe(element)
    }

    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element)) return
          observer.unobserve(node)
          node.querySelectorAll('*').forEach(child => observer.unobserve(child))
        })
        record.addedNodes.forEach(node => {
          if (!(node instanceof Element)) return
          if (node.matches(targets)) watch(node)
          node.querySelectorAll(targets).forEach(watch)
        })
      }
    })
    const update = () => {
      changes.disconnect()
      observer.disconnect()
      if (reduced.matches) return
      root.querySelectorAll(targets).forEach(watch)
      changes.observe(root, { childList: true, subtree: true })
    }
    update()
    reduced.addEventListener('change', update)
    return () => {
      reduced.removeEventListener('change', update)
      changes.disconnect()
      observer.disconnect()
    }
  }, [])
  return null
}
