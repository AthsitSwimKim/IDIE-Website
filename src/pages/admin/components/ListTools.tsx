import { useState } from 'react'
import { AdminIcon } from './AdminIcon'

type SearchValue = string | number | null | undefined | { th: string; en: string }

export function useListTools<T>(
  items: T[] | undefined | null,
  fields: (item: T) => SearchValue[],
  status?: (item: T) => string,
) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const keyword = query.trim().toLowerCase()
  const results = (items ?? []).filter(item => {
    if (filter && status?.(item) !== filter) return false
    return !keyword || fields(item).some(value => {
      const text = value && typeof value === 'object' ? value.th + ' ' + value.en : String(value ?? '')
      return text.toLowerCase().includes(keyword)
    })
  })

  const controls = (
    <search className="admin-tools" aria-label="กรองรายการ">
      <label className="relative block w-full sm:max-w-sm">
        <span className="pointer-events-none text-steel absolute inset-y-0 left-3 flex items-center"><AdminIcon name="search" /></span>
        <input type="search" aria-label="ค้นหาในรายการ" placeholder="ค้นหาในรายการ"
          className="w-full py-2 pr-3 pl-11" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      {status && (
        <select aria-label="กรองตามสถานะ" value={filter} onChange={e => setFilter(e.target.value)} className="px-3">
          <option value="">ทุกสถานะ</option>
          <option value="published">เผยแพร่แล้ว</option>
          <option value="draft">ร่าง</option>
        </select>
      )}
      <output className="admin-result-count" aria-live="polite">
        {query || filter ? `พบ ${results.length} จาก ${items?.length ?? 0} รายการ` : `${results.length} รายการ`}
      </output>
      {(query || filter) && (
        <button type="button" className="text-primary-600 min-h-11 text-sm font-medium"
          onClick={() => { setQuery(''); setFilter('') }}>ล้างตัวกรอง</button>
      )}
    </search>
  )
  return { results, controls }
}
