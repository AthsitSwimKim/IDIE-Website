import type { Plugin } from 'vite'
import { industrialServiceSearch } from '../src/data/industrialServiceSearch.ts'
import {
  industronicPartnerUrl,
  industronicPath,
  industronicSeo,
  intercomBrandLink,
  intercomPath,
  intercomSeo,
} from '../src/data/intercomSeo.ts'

type SearchPage = {
  path: string
  file: string
  title: typeof intercomSeo.title
  heading: typeof intercomSeo.heading
  description: typeof intercomSeo.description
  details?: string[]
  links: [string, string][]
}

const pages: SearchPage[] = [
  {
    path: intercomPath,
    file: 'intercom-page.html',
    ...intercomSeo,
    links: [
      [industronicPath, intercomBrandLink.en],
      ['/contact?service=intercommunication-system', 'Discuss your intercom project'],
    ],
  },
  {
    path: industronicPath,
    file: 'industronic-page.html',
    ...industronicSeo,
    links: [
      [industronicPartnerUrl, 'See the manufacturer’s partner listing'],
      [`${industronicPath}/datasheets`, 'View INDUSTRONIC datasheets'],
      [intercomPath, 'Industrial intercom system services'],
    ],
  },
]

for (const [slug, service] of Object.entries(industrialServiceSearch)) {
  if (!service) continue
  pages.push({
    ...service,
    path: `/services/${slug}`,
    file: `search-${slug}.html`,
    details: service.details.map(({ en }) => en),
    links: [
      ...(service.links ?? []).map(({ href, label }): [string, string] => [href, label.en]),
      [`/contact?service=${slug}`, 'Discuss your project with IDIE'],
    ],
  })
}

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function searchPages(): Plugin {
  return {
    name: 'idie:search-pages',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html']
        if (!index || index.type !== 'asset' || typeof index.source !== 'string') {
          this.error('Expected Vite to generate index.html first')
        }

        const template = index.source
        const siteUrl = template.match(/<meta property="og:url" content="([^"]+)"\s*\/?\s*>/)?.[1]
        const siteName = template.match(/<meta property="og:site_name" content="([^"]+)"\s*\/?\s*>/)?.[1]
        if (!siteUrl || !siteName) this.error('Expected og:url and og:site_name in index.html')

        for (const page of pages) {
          const canonical = new URL(page.path, siteUrl).href
          const title = `${escapeHtml(page.title.en)} | ${siteName}`
          const description = escapeHtml(page.description.en)
          const links = page.links.map(([href, label]) =>
            `<li><a class="underline" href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`,
          ).join('')
          const thaiIntro = page.path === intercomPath
            ? `<p lang="th" class="mt-3 max-w-prose">${escapeHtml(page.description.th)}</p>`
            : ''
          const details = (page.details ?? []).map((paragraph) =>
            `<p class="mt-4 max-w-prose">${escapeHtml(paragraph)}</p>`,
          ).join('')
          const content = `<main class="mx-auto max-w-5xl px-6 py-16">
            <h1 class="text-4xl font-bold">${escapeHtml(page.heading.en)}</h1>
            <p class="mt-4 max-w-prose text-lg">${description}</p>
            ${thaiIntro}
            ${details}
            <ul class="mt-6 space-y-2">${links}</ul>
          </main>`

          const source = template
            .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
            .replace(/(<meta\s+(?:name|property)="(?:description|og:description)"\s+content=")[^"]*"/g, (_tag, prefix) => `${prefix}${description}"`)
            .replace(/(<meta property="og:title" content=")[^"]*"/, (_tag, prefix) => `${prefix}${title}"`)
            .replace(/(<meta property="og:url" content=")[^"]*"/, (_tag, prefix) => `${prefix}${canonical}"`)
            .replace('</head>', () => `  <link rel="canonical" href="${canonical}" />\n  </head>`)
            .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`)

          this.emitFile({ type: 'asset', fileName: page.file, source })
        }
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const pathname = req.url?.split('?')[0]?.replace(/\/$/, '')
        const page = pages.find((entry) => entry.path === pathname)
        if (page) req.url = `/${page.file}`
        next()
      })
    },
  }
}
