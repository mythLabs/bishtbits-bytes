'use client'

import { useEffect, useRef } from 'react'

export default function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const barEl = barRef.current
    if (!barEl) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const supportsNativeScrollTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline', 'scroll()')

    // Modern browsers drive `.reading-progress-bar` on the compositor via CSS scroll-driven animation.
    if (supportsNativeScrollTimeline && !prefersReducedMotion) {
      barEl.style.transform = ''
      return
    }

    let rafId: number | null = null

    const updateProgress = () => {
      rafId = null
      const scrollRange = document.documentElement.scrollHeight - window.innerHeight
      const ratio = scrollRange <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / scrollRange))
      barEl.style.transform = `scaleX(${ratio})`
    }

    const onScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(updateProgress)
    }

    updateProgress()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 h-0.5 w-full bg-transparent print:hidden"
    >
      <div
        ref={barRef}
        className="reading-progress-bar h-full w-full origin-left scale-x-0 bg-primary-500 will-change-transform dark:bg-primary-400"
      />
    </div>
  )
}
