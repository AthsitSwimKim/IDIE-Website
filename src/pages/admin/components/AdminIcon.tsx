const paths = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  jobs: 'M3 7h18v14H3z M8 7V3h8v4 M3 12q9 4 18 0 M12 12v4',
  news: 'M5 20h14a2 2 0 0 0 2-2V4H7v14a2 2 0 0 1-4 0V8h4 M11 8h6 M11 12h6 M11 16h4',
  projects: 'M3 5h7l2 3h9v12H3z M3 11h18',
  sites: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0ZM15 10a3 3 0 11-6 0 3 3 0 016 0Z',
  users: 'M13 8a4 4 0 11-8 0 4 4 0 018 0ZM2 21a7 6 0 0114 0 M17 5a4 4 0 010 7 M18 15q4 1 4 6',
  exit: 'M10 4H3v16h7 M8 12h13 M16 7l5 5-5 5',
  site: 'M14 3h7v7 M21 3 10 14 M10 5H4v15h15v-6',
  search: 'M17 10a7 7 0 11-14 0 7 7 0 0114 0Z M15 15l6 6',
  add: 'M12 5v14 M5 12h14',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 11-6 0 3 3 0 016 0Z',
  hidden: 'M3 3l18 18 M9 5Q16 3 22 12l-3 4 M5 8l-3 4q7 10 14 6 M10 10a3 3 0 004 4',
}

export type IconName = keyof typeof paths

export function AdminIcon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
