'use client'

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'abc:series-read-slugs'
const CHANGE_EVENT = 'abc:series-progress-change'

function readStoredSlugs(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((item): item is string => typeof item === 'string'))
  } catch {
    return new Set()
  }
}

function writeStoredSlugs(slugs: Set<string>) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(slugs)))
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT))
}

export function useSeriesProgress() {
  const [readSlugs, setReadSlugs] = useState<Set<string>>(() => new Set())
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setReadSlugs(readStoredSlugs())
    setHydrated(true)

    const sync = () => setReadSlugs(readStoredSlugs())
    window.addEventListener(CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const toggleRead = useCallback((slug: string) => {
    const next = readStoredSlugs()
    if (next.has(slug)) next.delete(slug)
    else next.add(slug)
    setReadSlugs(next)
    writeStoredSlugs(next)
  }, [])

  const clearSeries = useCallback((slugs: string[]) => {
    const next = readStoredSlugs()
    for (const slug of slugs) next.delete(slug)
    setReadSlugs(next)
    writeStoredSlugs(next)
  }, [])

  return { readSlugs, hydrated, toggleRead, clearSeries }
}
