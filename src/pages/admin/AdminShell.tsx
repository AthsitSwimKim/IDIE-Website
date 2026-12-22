import { SessionGuard } from './Security'
import { Suspense, useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import './admin.css'
import { AdminIcon } from './components/AdminIcon'
import { Button, CloseIcon, MenuIcon } from '@/components/ui'
import { ErrorBoundary } from '@/components/layout/ErrorBoundary'
import { Logo } from '@/components/layout/Logo'
import { RouteFallback } from '@/components/layout/RouteFallback'
import { auth } from '@/admin/api'
import type { AdminUser } from '@/types/admin'
import { cn } from '@/utils/cn'

/**
 * โครงของหลังบ้าน — ยามเฝ้าประตูและเมนู
 *
 * **ไม่ใช้ Header/Footer ของหน้าเว็บสาธารณะโดยตั้งใจ** — หลังบ้านเป็นเครื่องมือทำงาน
 * ไม่ใช่หน้าขายของ เมนูสินค้า ปุ่มสลับภาษา และท้ายหน้าที่มีที่อยู่บริษัท
 * ไม่ได้ช่วยคนที่กำลังลงข่าว มีแต่กินพื้นที่และทำให้กดผิด
 *
 * **ข้อความในหลังบ้านเป็นภาษาไทยอย่างเดียว** ต่างจากกติกาของหน้าเว็บสาธารณะ
 * ที่ต้องมี th/en ครบทุกคำ เพราะผู้ใช้หลังบ้านคือทีมงาน IDIE ที่ใช้ภาษาไทย
 * การทำสองภาษาให้เครื่องมือภายในคือการเพิ่มงานแปลเท่าตัวโดยไม่มีใครได้ใช้
 * (เนื้อหาที่**กรอก**ยังต้องครบสองภาษาเหมือนเดิม — นั่นคือของที่ขึ้นหน้าเว็บจริง)
 */

const NAV = [
  { icon: 'overview', to: '/admin', label: 'ภาพรวม' },
  { icon: 'jobs', to: '/admin/jobs', label: 'ตำแหน่งที่เปิดรับ' },
  { icon: 'news', to: '/admin/news', label: 'ข่าวสาร' },
  { icon: 'projects', to: '/admin/projects', label: 'ผลงาน' },
  { icon: 'sites', to: '/admin/site-references', label: 'อ้างอิงหน้างาน' },
  { icon: 'users', to: '/admin/users', label: 'บัญชีผู้ใช้' },
] as const

export default function AdminShell() {
  const [expanded, setExpanded] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [checking, setChecking] = useState(true)

  /**
   * ถามเซิร์ฟเวอร์ว่ายังล็อกอินอยู่ไหมทุกครั้งที่เปลี่ยนหน้า
   *
   * ไม่เชื่อค่าที่เก็บไว้ฝั่งเบราว์เซอร์ เพราะเซสชันหมดอายุได้ระหว่างที่แท็บเปิดค้างไว้
   * และสิ่งที่แย่กว่าการถูกเด้งออก คือกรอกข่าวยาว ๆ เสร็จแล้วกดบันทึกไม่ได้
   */
  useEffect(() => {
    let cancelled = false
    auth
      .me()
      .then((found) => {
        if (cancelled) return
        setUnavailable(false)
        setUser(found)
        if (!found) {
          // ส่ง path ปัจจุบันไปด้วย เพื่อพากลับมาที่เดิมหลังล็อกอินสำเร็จ
          navigate(`/admin/login?next=${encodeURIComponent(location.pathname)}`, { replace: true })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null)
          setUnavailable(true)
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false)
      })
    return () => {
      cancelled = true
    }
  }, [location.pathname, navigate])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  const handleLogout = useCallback(async () => {
    await auth.logout().catch(() => undefined)
    navigate('/admin/login', { replace: true })
  }, [navigate])

  if (checking) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <p className="text-ink-muted text-sm">กำลังตรวจสิทธิ์…</p>
      </div>
    )
  }

  // ระหว่างรอ navigate ไปหน้า login ทำงาน — อย่าวาดเนื้อหาหลังบ้านออกมาแม้แวบเดียว
  if (unavailable) {
    return (
      <main lang="th" className="admin-unavailable grid min-h-dvh place-items-center p-5">
        <div className="rounded-card border-line max-w-md border bg-white p-8 shadow-xl">
          <Logo size="sm" />
          <h1 className="mt-6 text-xl font-semibold">ตรวจสอบการเข้าสู่ระบบไม่ได้</h1>
          <p role="alert" className="text-ink-muted mt-2 text-sm">
            เชื่อมต่อระบบผู้ดูแลไม่ได้ในขณะนี้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง
          </p>
          <Button className="mt-6" onClick={() => window.location.reload()}>ลองใหม่</Button>
        </div>
      </main>
    )
  }
  if (!user) return null

  const current = NAV.find((item) => item.to !== '/admin' &&
    (location.pathname === item.to || location.pathname.startsWith(item.to + '/'))) ?? NAV[0]

  const action = location.pathname.split('/').filter(Boolean)[2]

  return (
    <div lang="th" className="admin-app">
      {user.remaining !== undefined && <SessionGuard user={user} />}
      <a href="#admin-content" className="admin-skip">ข้ามไปเนื้อหา</a>
      <header className="admin-sidebar">
        <div className="flex items-center justify-between gap-2 px-5 py-4 lg:px-6 lg:py-7">
          <Logo tone="dark" size="sm" to="/admin" />
          <button type="button" className="grid size-11 shrink-0 place-items-center lg:hidden"
            aria-expanded={expanded} aria-controls="admin-menu" aria-label="เมนูหลังบ้าน"
            onClick={() => setExpanded(!expanded)}>
            {expanded ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
          </button>
        </div>
        <div id="admin-menu" className={cn('flex-1 flex-col px-4 pb-4 lg:flex', expanded ? 'flex' : 'hidden')}>
          <nav aria-label="เมนูหลังบ้าน" className="space-y-1">
            <p className="px-3 pt-3 pb-2 text-sm text-blue-200">จัดการเว็บไซต์</p>
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/admin'}
                className="admin-link" onClick={() => setExpanded(false)}>
                <AdminIcon name={item.icon} />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto pt-6">
            <a href="/" target="_blank" rel="noopener noreferrer" className="admin-link">
              <AdminIcon name="site" /> เปิดเว็บไซต์
            </a>
            <div className="border-white/15 mt-3 flex items-center gap-3 border-t px-3 pt-5 pb-2">
              <span className="bg-primary-50 text-primary-600 grid size-10 shrink-0 place-items-center rounded-full font-semibold">
                {user.displayName.slice(0, 1).toUpperCase()}
              </span>
              <span className="truncate text-sm font-medium">{user.displayName}</span>
            </div>
            <button className="admin-link admin-logout w-full" onClick={() => void handleLogout()}>
              <AdminIcon name="exit" /> ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <main id="admin-content" className="admin-main" tabIndex={-1}>
        <nav aria-label="ตำแหน่งปัจจุบัน" className="admin-path">
          <AdminIcon name={current.icon} />
          <NavLink end to="/admin" className="text-primary-600 font-medium hover:underline">IDIE Admin</NavLink>
          <span aria-hidden="true" className="text-steel">/</span>
          <NavLink end to={current.to} className="text-ink-muted hover:underline">{current.label}</NavLink>
          {action && <span aria-current="page" className="admin-action">{action === 'new' ? 'เพิ่มรายการ' : 'แก้ไขรายการ'}</span>}
        </nav>
        <ErrorBoundary key={location.pathname} fallback={<AdminErrorFallback />}>
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  )
}

function AdminErrorFallback() {
  return (
    <div className="border-line bg-surface rounded-card border p-8">
      <h1 className="text-h3 font-semibold">หน้านี้มีปัญหา</h1>
      <p className="text-ink-muted mt-2 text-sm">
        ลองโหลดหน้าใหม่อีกครั้ง ถ้ายังไม่หายให้ดูข้อความใน console ของเบราว์เซอร์
        และ log ของเซิร์ฟเวอร์ประกอบกัน
      </p>
    </div>
  )
}
