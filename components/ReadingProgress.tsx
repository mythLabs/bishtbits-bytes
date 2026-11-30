'use client'

import { useEffect, useRef, useState } from 'react'

export default function ReadingProgress() {
  const [ratio, setRatio] = useState(0)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const updateProgress = () => {
      rafRef.current = null
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
      if (scrollHeight <= 0) {
        setRatio(0)
        return
      }
      setRatio(Math.min(1, Math.max(0, window.scrollY / scrollHeight)))
    }

    const onScroll = () => {
      if (rafRef.current !== null) return
      rafRef.current = window.requestAnimationFrame(updateProgress)
    }

    updateProgress()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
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
        className="h-full w-full origin-left bg-primary-500 will-change-transform dark:bg-primary-400"
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  )
}
