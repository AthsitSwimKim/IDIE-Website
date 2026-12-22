import { useEffect, useState } from 'react'
import { auth, security, UnauthorizedError } from '@/admin/api'
import { Button } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import type { AdminUser } from '@/types/admin'
import { Field, TextInput } from './components/fields'

const panel = 'border-line bg-surface rounded-card mt-6 border p-6'
const message = (e: unknown) => e instanceof Error ? e.message : 'ทำรายการไม่สำเร็จ'

export function SessionGuard({ user }: { user: AdminUser }) {
  const [left, setLeft] = useState(user.remaining ?? 0)
  const [absolute, setAbsolute] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    let pending = false
    let last = Date.now()
    let deadline = last + (user.remaining ?? 0) * 1000
    let hard = last + (user.absoluteRemaining ?? 0) * 1000
    async function sync(active: boolean) {
      if (pending || deadline === 0) return
      pending = true
      last = Date.now()
      try {
        const current = await (active ? security.active() : auth.me())
        if (!alive) return
        if (!current || current.id !== user.id) {
          deadline = 0
        } else {
          deadline = last + (current.remaining ?? 0) * 1000
          hard = last + (current.absoluteRemaining ?? 0) * 1000
        }
        setError('')
      } catch (e) {
        if (e instanceof UnauthorizedError) deadline = 0
        if (alive) setError(message(e))
      } finally { pending = false }
    }
    function activity(event: Event) {
      if (event.isTrusted && Date.now()-last > 30000 && Date.now()<deadline-300000) void sync(true)
    }
    function extend() { void sync(true) }
    function check() { if (!document.hidden) void sync(false) }
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline-Date.now())/1000))
      setLeft(seconds)
      setAbsolute(hard <= deadline+1000)
      if (seconds > 0 && seconds <= 300 && Date.now()-last > 15000) void sync(false)
    }, 1000)
    const events = ['keydown','pointerdown','input','wheel']
    events.forEach(name => window.addEventListener(name, activity))
    window.addEventListener('idie-extend',extend)
    document.addEventListener('visibilitychange',check)
    return () => {
      alive = false
      window.clearInterval(timer)
      events.forEach(name => window.removeEventListener(name, activity))
      document.removeEventListener('visibilitychange',check)
      window.removeEventListener('idie-extend',extend)
    }
  }, [user])
  useEffect(() => {
    if (left !== 0) return
    const nodes = document.querySelectorAll<HTMLElement>('main, header')
    nodes.forEach(node=>node.inert=true)
    return () => nodes.forEach(node=>node.inert=false)
  }, [left])
  if (left>300) return null
  if (!left) return <div role="alert" className="fixed inset-0 z-[200] grid place-items-center bg-surface">
    <div className="space-y-4 p-6"><h2>เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง</h2>
      <Button onClick={()=>window.location.replace('/admin/login')}>เข้าสู่ระบบอีกครั้ง</Button>
    </div></div>
  return <aside role="alert" className="fixed inset-x-4 bottom-4 z-[150] mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-lg bg-navy-900 p-4 text-white shadow-lg">
    <span>เหลือเวลา {Math.floor(left/60)}:{String(left%60).padStart(2,'0')} นาที กรุณาบันทึกงาน{absolute && ' แล้วเข้าสู่ระบบอีกครั้ง'}</span>
    {!absolute && <Button size="sm" onClick={()=>window.dispatchEvent(new Event('idie-extend'))}>ใช้งานต่อ</Button>}
    {error && <p>{error}</p>}
  </aside>
}

export function AccountSecurity() {
  const [password,setPassword] = useState('')
  const [busy,setBusy] = useState(false)
  const [note,setNote] = useState('')
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setNote('')
    try {
      await security.verify(password)
      setNote('ยืนยันแล้ว จัดการบัญชีได้ภายใน 5 นาที')
    } catch(e) {setNote(message(e))} finally {setPassword('');setBusy(false)}
  }
  return <form className={panel} onSubmit={submit}>
    <h2 className="text-lg font-semibold">ยืนยันก่อนจัดการบัญชี</h2>
    <p className="mt-2 text-sm text-ink-muted">กรอกรหัสผ่านของคุณก่อนเพิ่ม ลบ หรือตั้งรหัสผ่านใหม่ให้บัญชีอื่น</p>
    <div className="mt-4 grid items-end gap-4 sm:grid-cols-[minmax(0,25rem)_auto] sm:justify-start">
      <Field label="รหัสผ่านของคุณ" htmlFor="verify-pass">
        <TextInput id="verify-pass" type="password" autoComplete="current-password" value={password} onChange={setPassword} required />
      </Field>
      <Button type="submit" disabled={busy || !password}>ยืนยันรหัสผ่าน</Button>
    </div>
    <output className="mt-3 block text-sm">{note}</output>
  </form>
}

export function ActivityLog() {
  const {data,error,reload} = useAsyncData(security.events)
  return <section className={panel}>
    <div className="flex flex-wrap items-center justify-between"><h2 className="text-lg font-semibold">กิจกรรมล่าสุด 100 รายการ</h2>
      <Button variant="outline" size="sm" onClick={reload}>โหลดใหม่</Button></div>
    {error && <p role="alert">{error}</p>}
    <div className="border-line rounded-card mt-4 max-h-96 overflow-auto border"><table className="w-full text-left text-sm">
      <thead className="sticky top-0 bg-surface"><tr><th>เวลาไทย</th><th>ผู้ใช้</th><th>กิจกรรม</th><th>รหัสรายการ</th></tr></thead>
      <tbody>{data?.map(row=><tr key={row.id} className="border-line border-t">
        <td className="px-4 py-3">{new Date(row.occurred_at.replace(' ','T')+'Z').toLocaleString('th-TH',{timeZone:'Asia/Bangkok'})}</td>
        <td className="pr-3">{row.actor}</td><td>{row.action}</td><td>{row.target_id ?? '—'}</td>
      </tr>)}</tbody>
    </table></div>
  </section>
}
