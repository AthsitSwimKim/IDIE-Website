import { SignalWave } from '@/components/sections/SignalWave'
import './admin.css'
import { AdminIcon } from './components/AdminIcon'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Logo } from '@/components/layout/Logo'
import { auth } from '@/admin/api'
import { usesPhpApi } from '@/utils/apiFetch'
import { Field, TextInput } from '@/pages/admin/components/fields'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [username, setUsername] = useState('')
  const [visible, setVisible] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  /**
   * ปลายทางหลังล็อกอิน — มาจาก `?next=` ที่ AdminShell แนบไว้ตอนเด้งออก
   *
   * **ยอมรับเฉพาะ path ที่ขึ้นต้นด้วย `/admin/`** ถ้ารับค่าอะไรก็ได้ จะกลายเป็น
   * open redirect: ส่งลิงก์ `?next=https://evil.example` ให้พนักงาน แล้วหลังล็อกอิน
   * เขาจะถูกพาไปหน้าปลอมที่หน้าตาเหมือนระบบจริงโดยที่ URL ต้นทางดูน่าเชื่อถือ
   */
  const requested = params.get('next')
  const next = requested?.startsWith('/admin/') ? requested : '/admin/news'

  // ถ้าเปิดหน้านี้ทั้งที่ล็อกอินค้างอยู่แล้ว ให้ผ่านไปเลย ไม่ต้องกรอกซ้ำ
  useEffect(() => {
    let cancelled = false
    auth
      .me()
      .then((user) => {
        if (!cancelled && user) navigate(next, { replace: true })
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [navigate, next])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await auth.login(username, password)
      navigate(next, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'เข้าสู่ระบบไม่สำเร็จ')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div lang="th" className="admin-login">
      <div className="admin-login-photo">
        <SignalWave />
        <div className="admin-login-caption">
          <Logo size="md" tone="dark" />
          <p>ระบบจัดการเว็บไซต์</p>
          <span>จัดการข่าวสาร ผลงาน และตำแหน่งงานของ IDIE</span>
        </div>
      </div>
      <main className="mx-auto w-full max-w-lg px-6 py-10 sm:px-12">
        <Logo size="md" className="lg:hidden!" />
        <div className="mb-7 mt-8 lg:mt-0">
          <p className="text-eyebrow text-primary-600 flex items-center gap-3 uppercase">
            <span className="bg-primary-600 h-px w-8" /> IDIE Administrator
          </p>
          <h1 className="mt-3 text-3xl font-semibold">เข้าสู่ระบบ</h1>
          <p className="text-ink-muted mt-2 text-sm">สำหรับผู้ดูแลเว็บไซต์ ID Industrial Engineering</p>
        </div>
        <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-5">
          <Field label="ชื่อผู้ใช้" htmlFor="username">
            <TextInput
              id="username"
              value={username}
              onChange={setUsername}
              autoComplete="username"
              required
            />
          </Field>

          <Field label="รหัสผ่าน" htmlFor="password">
            <div className="relative">
              <TextInput id="password" type={visible ? 'text' : 'password'}
                value={password} onChange={setPassword} className="pr-14"
                autoComplete="current-password" required />
              <button type="button" className="text-ink-muted absolute inset-y-0 right-0 grid w-12 place-items-center"
                onClick={() => setVisible(!visible)} aria-label={visible ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}>
                <AdminIcon name={visible ? 'hidden' : 'eye'} />
              </button>
            </div>
          </Field>

          {error && (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          )}

          <Button type="submit" withArrow fullWidth disabled={busy}>
            {busy ? 'กำลังตรวจสอบ…' : 'เข้าสู่ระบบ'}
          </Button>
        </form>

        {/*
          ไม่มีปุ่ม “ลืมรหัสผ่าน” ให้กดเอง เพราะระบบไม่ได้ส่งอีเมลรีเซ็ต — ปุ่มที่กดแล้ว
          ไม่เกิดอะไรแย่กว่าการบอกตรง ๆ ว่าต้องทำอย่างไร ข้อความนี้จึงเขียนถึงทั้งสองกรณี
          คือยังมีเพื่อนร่วมทีมช่วยได้ กับเหลือคนเดียวจนต้องพึ่งเครื่องเซิร์ฟเวอร์
        */}
        <details className="text-ink-muted border-line mt-7 border-t pt-5 text-sm">
          <summary className="text-primary-600 mb-3 cursor-pointer font-medium">ลืมรหัสผ่านหรือต้องการบัญชีใหม่</summary>
          <p>
          ให้แอดมินอีกคนเข้าไปที่หน้า “บัญชีผู้ใช้”
          แล้วตั้งรหัสใหม่หรือเพิ่มบัญชีให้
          {usesPhpApi ? (
            <> ถ้ายังไม่เคยติดตั้งระบบ ให้เจ้าของเว็บไซต์เปิดหน้าติดตั้งครั้งแรกตามคู่มือที่ได้รับ</>
          ) : (
            <> ถ้าไม่มีใครเข้าระบบได้เลย ให้ผู้ดูแลเซิร์ฟเวอร์ใช้คำสั่งสร้างบัญชีตามคู่มือติดตั้ง</>
          )}
          </p>
        </details>
        <a href="/" className="admin-return"><AdminIcon name="site" /> กลับไปหน้าเว็บไซต์</a>
      </main>
    </div>
  )
}
