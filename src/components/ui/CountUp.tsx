import { useEffect, useRef, useState } from 'react'

export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!ref.current || motion.matches || !('IntersectionObserver' in window)) return

    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      function tick(now: number) {
        const progress = Math.min(1, Math.max(0, now - start) / 950)
        setDisplay(Math.round(value * (1 - (1 - progress) ** 3)))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(ref.current)
    function finish() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      setDisplay(value)
    }
    motion.addEventListener('change', finish)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', finish)
    }
  }, [value])

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} className="tabular-nums" aria-hidden="true">{display}</span>
    </>
  )
}
