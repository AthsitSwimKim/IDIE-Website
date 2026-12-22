import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ArrowRight, ChevronDown, Container, MenuIcon } from '@/components/ui'
import { Logo } from '@/components/layout/Logo'
import { LocaleSwitch } from '@/components/layout/LocaleSwitch'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { navItems, type NavItem } from '@/components/layout/nav-items'
import { useLocale } from '@/hooks/useLocale'
import { ui } from '@/data'
import { cn } from '@/utils/cn'

import './Header.css'

const dropdownIcons: Record<string, string> = {
  '/products': 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  '/brands': 'M12 2 2 7l10 5 10-5-10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  '/reference': 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',
  '/projects': 'M3 21V8h7v13M10 21V3h10v18M2 21h20M14 7h2M14 11h2M14 15h2M6 12h1M6 16h1',
}

export function Header() {
  const { t } = useLocale()
  const [atTop, setAtTop] = useState(true)
  const [dropdown, setDropdown] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const sentinelRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    // sentinel วางไว้ที่ระยะ 96px จากยอดเอกสาร (ต่ำกว่าขอบล่างของแถบ 90px เล็กน้อย):
    // ตราบใดที่ยังเห็นมันอยู่ในจอ แปลว่ายังไม่ได้เลื่อนพ้นแถบ พอเลื่อนเกินแล้วจึงใส่เงา
    const observer = new IntersectionObserver(([entry]) => setAtTop(entry.isIntersecting))
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="absolute top-24 left-0 h-px w-px" />

      <header
        className={cn(
          'site-header sticky top-0 z-40 border-b',
          'transition-shadow duration-(--duration-ui)',
          atTop ? 'shadow-none' : 'shadow-card',
        )}
      >
        <Container>
          {/*
              จอคอม (lg ขึ้นไป) สูง 89px + เส้นขอบล่าง 1px = 90px ตามที่เจ้าของเว็บกำหนด
              ส่วนมือถือกับแท็บเล็ตใช้ 72px + ขอบ = 73px เพราะแถบ 110px กินพื้นที่จอ
              มือถือมากเกินไป และมันเป็นแถบที่ตรึงอยู่ตลอดเวลาที่เลื่อนอ่าน
              (ก.ย. 2026 เดิม 70px ที่เกิดจากระยะขอบ py-3 บวกความสูงโลโก้)

              ใช้ min-h ไม่ใช่ h — ถ้าวันหนึ่งเนื้อหาในแถบสูงเกิน 109px (เช่นเพิ่ม
              บรรทัดใต้โลโก้) แถบจะขยายตามแทนที่จะให้เนื้อหาล้นออกนอกกรอบ

              เปลี่ยนค่านี้เมื่อไหร่ ต้องแก้อีกสองที่ให้ตรงกัน: scroll-padding-top
              ใน theme.css และความสูงที่ RouteFallback หักออกจากความสูงจอ
            */}
            <div className="flex min-h-[72px] items-center justify-between gap-3 lg:min-h-[89px]">
            {/*
              size="lg" ตั้งแต่แถบสูงขึ้นเป็น 110px — ตราขนาดเดิม (44px) เหลือช่องว่าง
              บน-ล่างข้างละ 33px จนดูเหมือนวางลอยกลางแถบเปล่า ขนาด 56px เหลือข้างละ
              26px ซึ่งได้สัดส่วนกับความสูงใหม่
            */}
            <Logo to="/" tone="light" size="lg" className="header-brand" />

            {/*
              เมนูเดสก์ท็อปเริ่มที่ xl (1280) ไม่ใช่ lg (1024)
              เมนู 8 รายการเป็นภาษาไทยกินความกว้าง 634px พอรวมกับโลโก้ (224px
              หลังปรับระยะตัวอักษรของชื่อบริษัทให้เป็นบวก เดิม 205px)
              ปุ่มสลับภาษา (90px) และ gap อีก 48px = ต้องการ 996px
              แต่ที่ lg มีให้จริงแค่ 913px โลโก้จึงถูกบีบจนคำว่า ID INDUSTRIAL ENGINEERING
              เรียงลงมาทีละตัวอักษร — ช่วง 1024–1279 ใช้เมนูแบบมือถือแทนซึ่งทำงานครบอยู่แล้ว

              (บีบ px ของลิงก์จาก 3 เหลือ 2 แล้วเมนูแคบลงจาก 698 เหลือ 634px
              แต่ยังไม่พอจะย้ายมา lg — ขาดอีก 65px ถ้าจะย้ายจริงต้องลดจำนวนเมนู
              หรือย่อข้อความ ไม่ใช่บีบ padding ต่อ)
            */}
            <nav aria-label={t(ui.labels.menu)} className="hidden xl:block">
              <ul className="flex items-center gap-1.5">
                {navItems.filter((item) => item.to !== '/contact').map((item) => (
                  <DesktopNavItem key={item.to} item={item} open={dropdown === item.to} setDropdown={setDropdown} />
                ))}
              </ul>
            </nav>

            <div className="header-tools flex shrink-0 items-center gap-3">
              <div className="hidden xl:block">
                <LocaleSwitch />
              </div>
              <div className="hidden xl:block">
                <NavLink to="/contact" className="header-contact inline-flex min-h-11 items-center gap-3 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors">
                  {t(ui.nav.contact)}
                  <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 3h10a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H9l-6 3v-5a5 5 0 0 1-1-3V8a5 5 0 0 1 5-5Z" />
                    <path d="M7 9h10M7 13h6" />
                  </svg>
                </NavLink>
              </div>

              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-haspopup="dialog"
                className="text-ink inline-flex size-11 items-center justify-center xl:hidden"
              >
                <MenuIcon className="size-6" aria-hidden="true" />
                <span className="sr-only">{t(ui.labels.menu)}</span>
              </button>
            </div>
          </div>
        </Container>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        triggerRef={menuButtonRef}
      />
    </>
  )
}

/**
 * เมนูเดี่ยวหรือเมนูที่มี dropdown
 *
 * dropdown เปิดด้วย hover สำหรับเมาส์ และด้วย focus สำหรับคีย์บอร์ด —
 * ไม่ใช้ปุ่มกดเปิด เพราะหัวข้อหลักเองก็เป็นลิงก์ที่ต้องกดไปได้
 * (Reference ต้องพาไป /reference ได้ ไม่ใช่เป็นแค่ตัวเปิดเมนูย่อย)
 */
function DesktopNavItem({ item, open, setDropdown }: {
  item: NavItem
  open: boolean
  setDropdown: React.Dispatch<React.SetStateAction<string | null>>
}) {
  const { t } = useLocale()
  const closeTimer = useRef<number | undefined>(undefined)

  function show() {
    window.clearTimeout(closeTimer.current)
    setDropdown(item.to)
  }

  /** หน่วงสั้น ๆ ก่อนปิด เพื่อให้เมาส์เคลื่อนจากหัวข้อลงไปยังเมนูย่อยได้ทัน */
  function hide() {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => {
      setDropdown(current => current === item.to ? null : current)
    }, 120)
  }

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  /**
   * `px-2` ไม่ใช่ `px-3` — ช่องไฟระหว่างคำในเมนูมาจาก padding ของลิงก์เป็นหลัก
   * ไม่ใช่ `gap` ของ `<ul>` (ซึ่งมีแค่ 4px) เดิม px-3 ให้ระยะระหว่างคำ 28px
   * ซึ่งอ่านเป็นเมนูที่กระจายตัวเกินไปสำหรับ 8 รายการภาษาไทย ตอนนี้เหลือ 20px
   *
   * **ต่ำกว่านี้ไม่ควรลด** — padding ตัวนี้คือพื้นที่กดของลิงก์ในแนวนอน
   * (แนวตั้งคุมด้วย min-h-11 อยู่แล้ว) และเป็นขอบของแถบ hover/active ด้วย
   * ถ้าบีบจนชิดตัวอักษร แถบ active จะดูเหมือนขีดเส้นใต้คำแทนที่จะเป็นปุ่ม
   */
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium whitespace-nowrap',
      'header-link rounded-lg transition-colors duration-(--duration-ui)',
      isActive
        ? 'bg-blue-50 text-primary-600'
        : 'text-slate-700 hover:bg-blue-50 hover:text-primary-600',
    )

  if (!item.children) {
    return (
      <li>
        <NavLink to={item.to} end={item.end} className={linkClass}>
          {t(item.label)}
        </NavLink>
      </li>
    )
  }

  return (
    <li>
      {/*
        ตัว handler อยู่บน <div> ไม่ใช่ <li> เพราะ li มี role เป็น listitem
        การผูก mouse/focus handler กับ element ที่ไม่ใช่ตัวโต้ตอบทำให้ screen reader
        สื่อความหมายผิด — div ไม่มี role จึงเป็นที่วางที่ถูกต้อง
      */}
      <div
        className="relative"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        <NavLink to={item.to} end={item.end} className={linkClass} aria-expanded={open}>
          {t(item.label)}
          <ChevronDown
            className={cn('size-3.5 transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
        </NavLink>

        <ul
          inert={!open}
          className={cn(
            'header-dropdown absolute top-full left-1/2 -translate-x-1/2',
            'transition-[opacity,transform] duration-(--duration-ui) ease-(--ease-out-expo)',
            open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-1 opacity-0',
          )}
        >
          {item.children.map((child) => (
            <li key={child.to}>
              <NavLink
                to={child.to}
                end={child.end}
                className="header-option text-sm aria-[current=page]:font-medium"
                onClick={() => setDropdown(null)}
              >
                <span aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d={dropdownIcons[child.to]} />
                  </svg>
                </span>
                {t(child.desktopLabel ?? child.label)}
                <ArrowRight aria-hidden="true" className="ml-auto size-4" />
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}
