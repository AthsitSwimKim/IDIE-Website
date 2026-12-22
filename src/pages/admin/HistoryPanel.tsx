import { useState } from 'react'
import { historyApi, type HistoryItem } from '@/admin/api'
import { Button } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { ConfirmDialog } from './components/ConfirmDialog'

const sections = {news:'ข่าวสาร', projects:'ผลงาน', 'site-references':'อ้างอิงหน้างาน', jobs:'ตำแหน่งงาน'}
const status = {ok:'ตรงกับฐานข้อมูล', stale:'ข้อมูลไม่ตรงกัน', missing:'ไม่พบแคช', unavailable:'ยังตรวจไม่ได้'}
const mb = (bytes: number) => (bytes/1048576).toLocaleString('th-TH',{maximumFractionDigits:2})+' MB'

export function HistoryPanel({onChanged}: {onChanged:()=>void}) {
  const [open,setOpen] = useState(false)
  return <section className="border-line bg-surface rounded-card mt-5 border p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold">ถังขยะและประวัติการแก้ไข</h2>
        <p className="text-ink-muted mt-1 text-sm">กู้คืนได้ภายใน 30 วัน รวมถึงตรวจรูปภาพและแคชหน้าเว็บ</p></div>
      <Button variant="outline" size="sm" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'ปิด':'ดูรายการ'}</Button>
    </div>
    {open && <HistoryDetails onChanged={onChanged} />}
  </section>
}

function HistoryDetails({onChanged}: {onChanged:()=>void}) {
  const {data,loading,error,reload}=useAsyncData(historyApi.list)
  const [tab,setTab]=useState<'trash'|'versions'|'storage'>('trash')
  const [selected,setSelected]=useState<HistoryItem|null>(null)
  const [busy,setBusy]=useState(false)
  const [note,setNote]=useState('')
  const [problem,setProblem]=useState<string|null>(null)
  const [search,setSearch]=useState('')
  async function run(item:HistoryItem|null) {
    setBusy(true)
    setProblem(null)
    setNote('')
    try {
      if (item) await historyApi.restore(item.key)
      else await historyApi.refresh()
      setSelected(null)
      setNote(item?'กู้คืนเป็นฉบับร่างแล้ว ตรวจทานก่อนเผยแพร่':'อัปเดตแคชของหมวดที่พร้อมแล้ว')
      reload()
      onChanged()
    } catch(e) {setProblem(e instanceof Error? e.message:'ทำรายการไม่สำเร็จ')}
    finally {setBusy(false)}
  }
  const rows=data?.items.filter(i=>i.deleted===(tab==='trash') && (i.title+' '+sections[i.kind]).toLowerCase().includes(search.trim().toLowerCase())) ?? []
  return <div className="border-line mt-5 space-y-5 border-t pt-5 text-sm">
    <div className="flex flex-wrap gap-2">
      {(['trash','versions','storage'] as const).map(key=><Button key={key} size="sm" variant={tab===key?'outline':'ghost'}
        onClick={()=>{setTab(key);setSearch('')}}>{{trash:'ถังขยะ',versions:'ประวัติ',storage:'รูปภาพและแคช'}[key]}</Button>)}
      <Button size="sm" variant="ghost" disabled={loading||busy} onClick={reload}>โหลดใหม่</Button>
    </div>
    {loading && <p>กำลังตรวจข้อมูล…</p>}
    {note && <output>{note}</output>}
    {(error || (!selected && problem)) && <p className="text-danger" role="alert">{error || problem}</p>}
    {data && (tab==='storage' ? <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><h3 className="font-medium">แคชหน้าเว็บไซต์</h3>
          {Object.entries(data.cache).map(([key,value])=><div className="border-line flex justify-between gap-2 border-b py-2" key={key}>
            <span>{sections[key as HistoryItem['kind']]}</span><span className={value==='ok'?'text-ink-muted':'text-danger'}>{status[value]}</span>
          </div>)}
          <Button size="sm" className="mt-3" disabled={busy} onClick={()=>void run(null)}>สร้างแคชใหม่</Button>
        </div>
        <div><h3 className="font-medium">พื้นที่ที่ใช้</h3>
          <p className="mt-2">รูปอัปโหลด {data.count} ไฟล์ · {mb(data.size)}</p>
          <p>สำเนาและประวัติ · {mb(data.bytes)}</p>
          <details className="mt-3"><summary className="cursor-pointer">ไม่พบการอ้างอิง {data.unused.length} ไฟล์</summary>
            <p className="text-ink-muted my-2">เฉพาะรูปที่เก่ากว่า 7 วัน กรุณาตรวจสอบก่อนจัดการไฟล์ ระบบจะไม่ลบจากรายการนี้</p>
            <ul className="max-h-52 overflow-auto break-all">{data.unused.map(name=><li key={name}><a className="underline" href={'/uploads/'+name} target="_blank" rel="noreferrer">{name}</a></li>)}</ul>
          </details>
        </div>
      </div>
    </> : <>
      <input className="border-line w-full rounded border p-3 sm:max-w-md" type="search" aria-label="ค้นชื่อหรือหมวด" placeholder="ค้นชื่อหรือหมวด" value={search} onChange={e=>setSearch(e.target.value)} />
      {!rows.length && <p>ไม่พบรายการ</p>}
      <ul className="divide-line max-h-96 divide-y overflow-auto">
        {rows.map(item=><li key={item.key} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <div className="min-w-0 flex-1 break-words"><p className="font-medium">{item.title}</p>
            <p className="text-ink-muted">{sections[item.kind]} · #{item.id} · {new Date(item.date*1000).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'})} น. เวลาไทย</p></div>
          <Button variant="outline" size="sm" disabled={busy} onClick={()=>{setSelected(item);setProblem(null)}}>กู้คืน</Button>
        </li>)}
      </ul>
    </>)}
    <ConfirmDialog open={!!selected} title="กู้คืนเป็นฉบับร่าง?" confirmLabel="กู้คืน" busyLabel="กำลังกู้คืน…" busy={busy}
      error={problem} onCancel={()=>{setSelected(null);setProblem(null)}} onConfirm={()=>void run(selected)}>
      <p>“{selected?.title}” จะยังไม่แสดงบนเว็บไซต์จนกว่าจะเผยแพร่อีกครั้ง</p>
      {!selected?.deleted && <p>ระบบจะสำรองรุ่นปัจจุบันก่อนแทนที่ หากกำลังเผยแพร่อยู่ รายการจะหายจากหน้าเว็บทันที</p>}
    </ConfirmDialog>
  </div>
}
