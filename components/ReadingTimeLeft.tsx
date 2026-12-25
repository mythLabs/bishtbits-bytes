'use client'

import { useEffect, useRef, useState } from 'react'

export default function ReadingTimeLeft({ totalMinutes }: { totalMinutes: number }) {
  const [ratio, setRatio] = useState(0)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const updateProgress = () => {
      rafRef.current = null
      const proseEl = document.querySelector<HTMLElement>('.reader-prose')
      let scrollRange = document.documentElement.scrollHeight - window.innerHeight
      if (proseEl) {
        const rect = proseEl.getBoundingClientRect()
        const proseBottom = window.scrollY + rect.top + proseEl.offsetHeight
        scrollRange = proseBottom - window.innerHeight
      }
      if (scrollRange <= 0) {
        setRatio(1)
        return
      }
      setRatio(Math.min(1, Math.max(0, window.scrollY / scrollRange)))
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

  if (totalMinutes <= 0) return null

  const done = ratio >= 0.96
  const remaining = done ? 0 : Math.max(1, Math.ceil(totalMinutes * (1 - ratio)))

  return (
    <span className="font-mono text-[11px] font-medium normal-case tracking-normal text-gray-500 dark:text-gray-400">
      {done ? 'Done ✓' : `~${remaining} min left`}
    </span>
  )
}
