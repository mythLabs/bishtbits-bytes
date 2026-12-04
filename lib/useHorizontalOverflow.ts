'use client'

import { RefObject, useEffect, useState } from 'react'

/**
 * Tracks whether a horizontally scrollable element still has content clipped to the right.
 */
export function useHorizontalOverflow<T extends HTMLElement>(
  ref: RefObject<T | null>,
  enabled = true,
  depsKey?: unknown
): boolean {
  const [canScrollRight, setCanScrollRight] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) {
      setCanScrollRight(false)
      return
    }

    const update = () => {
      setCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 4)
    }

    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    ro?.observe(el)

    return () => {
      el.removeEventListener('scroll', update)
      ro?.disconnect()
    }
  }, [ref, enabled, depsKey])

  return canScrollRight
}
