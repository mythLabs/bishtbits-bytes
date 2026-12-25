'use client'

import { useEffect, useRef, useState } from 'react'

type TextSize = 'default' | 'large'

const STORAGE_KEY = 'reader-text-size'
const FOCUS_STORAGE_KEY = 'reader-focus-mode'

export default function ReaderControls() {
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollAnchorRef = useRef<{ el: HTMLElement; topBefore: number } | null>(null)
  const [textSize, setTextSize] = useState<TextSize>('default')
  const [focusMode, setFocusMode] = useState(false)
  const [scrolledPastHeader, setScrolledPastHeader] = useState(false)
  const [readPercent, setReadPercent] = useState(0)
  const [focusAnnouncement, setFocusAnnouncement] = useState('')
  const [hasDeepDives, setHasDeepDives] = useState(false)
  const [deepDivesOpen, setDeepDivesOpen] = useState(false)

  const captureReadingAnchor = () => {
    if (window.scrollY <= 120) {
      scrollAnchorRef.current = null
      return
    }
    const article = rootRef.current?.closest('article')
    const prose = article?.querySelector<HTMLElement>('.reader-prose')
    if (!prose) return

    for (const child of Array.from(prose.children)) {
      if (!(child instanceof HTMLElement)) continue
      const rect = child.getBoundingClientRect()
      if (rect.height > 0 && rect.bottom > 24) {
        scrollAnchorRef.current = { el: child, topBefore: rect.top }
        return
      }
    }
    scrollAnchorRef.current = null
  }

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'large') {
        setTextSize('large')
      }
      const savedFocus = window.localStorage.getItem(FOCUS_STORAGE_KEY)
      if (savedFocus === 'true') {
        setFocusMode(true)
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [])

  useEffect(() => {
    const article = rootRef.current?.closest('article')
    if (!article) return
    const items = article.querySelectorAll('details[data-deep-dive]')
    setHasDeepDives(items.length > 0)

    const onBeforePrint = () => {
      items.forEach((el) => el.setAttribute('open', ''))
    }
    window.addEventListener('beforeprint', onBeforePrint)
    return () => window.removeEventListener('beforeprint', onBeforePrint)
  }, [])

  useEffect(() => {
    const article = rootRef.current?.closest('article')
    if (!article) return
    if (textSize === 'large') {
      article.setAttribute('data-text-size', 'large')
    } else {
      article.removeAttribute('data-text-size')
    }
    const rafId = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'))
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [textSize])

  useEffect(() => {
    const article = rootRef.current?.closest('article')
    if (focusMode) {
      article?.setAttribute('data-focus', 'true')
      document.documentElement.setAttribute('data-focus', 'true')
    } else {
      article?.removeAttribute('data-focus')
      document.documentElement.removeAttribute('data-focus')
      setScrolledPastHeader(false)
    }

    const anchor = scrollAnchorRef.current
    scrollAnchorRef.current = null
    if (anchor && anchor.el.isConnected) {
      const delta = anchor.el.getBoundingClientRect().top - anchor.topBefore
      if (Math.abs(delta) > 4) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + delta),
          behavior: 'instant' as ScrollBehavior,
        })
      }
    }

    const rafId = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'))
    })
    return () => {
      window.cancelAnimationFrame(rafId)
      article?.removeAttribute('data-focus')
      document.documentElement.removeAttribute('data-focus')
    }
  }, [focusMode])

  useEffect(() => {
    if (!focusMode) return

    let rafId: number | null = null
    const updateScrollMetrics = () => {
      rafId = null
      setScrolledPastHeader(window.scrollY > 220)
      const proseEl = rootRef.current
        ?.closest('article')
        ?.querySelector<HTMLElement>('.reader-prose')
      let scrollRange = document.documentElement.scrollHeight - window.innerHeight
      if (proseEl) {
        const rect = proseEl.getBoundingClientRect()
        const proseBottom = window.scrollY + rect.top + proseEl.offsetHeight
        scrollRange = proseBottom - window.innerHeight
      }
      if (scrollRange <= 0) {
        setReadPercent(100)
        return
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollRange))
      setReadPercent(Math.round(ratio * 100))
    }

    const onScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(updateScrollMetrics)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const activeEl = document.activeElement
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          (activeEl as HTMLElement).isContentEditable)
      ) {
        return
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]:not([aria-hidden="true"])')) {
        return
      }
      captureReadingAnchor()
      setFocusMode(false)
      setFocusAnnouncement('Focus mode disabled')
      try {
        window.localStorage.setItem(FOCUS_STORAGE_KEY, 'false')
      } catch {
        // Ignore storage restrictions
      }
    }

    updateScrollMetrics()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [focusMode])

  useEffect(() => {
    const onRemoteToggle = () => {
      captureReadingAnchor()
      setFocusMode((prev) => {
        const next = !prev
        setFocusAnnouncement(next ? 'Focus mode enabled' : 'Focus mode disabled')
        try {
          window.localStorage.setItem(FOCUS_STORAGE_KEY, String(next))
        } catch {
          // Ignore storage restrictions
        }
        return next
      })
    }

    window.addEventListener('toggle-reader-focus', onRemoteToggle)
    return () => window.removeEventListener('toggle-reader-focus', onRemoteToggle)
  }, [])

  const onToggleTextSize = () => {
    const next: TextSize = textSize === 'default' ? 'large' : 'default'
    setTextSize(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore storage restrictions
    }
  }

  const onToggleFocusMode = () => {
    captureReadingAnchor()
    const next = !focusMode
    setFocusMode(next)
    setFocusAnnouncement(next ? 'Focus mode enabled' : 'Focus mode disabled')
    try {
      window.localStorage.setItem(FOCUS_STORAGE_KEY, String(next))
    } catch {
      // Ignore storage restrictions
    }
  }

  const onToggleDeepDives = () => {
    const article = rootRef.current?.closest('article')
    if (!article) return
    const next = !deepDivesOpen
    const items = article.querySelectorAll<HTMLDetailsElement>('details[data-deep-dive]')
    items.forEach((el) => {
      el.open = next
    })
    setDeepDivesOpen(next)
  }

  return (
    <>
      <div
        ref={rootRef}
        role="group"
        aria-label="Reading controls"
        className="mt-3 inline-flex flex-wrap items-center justify-center divide-x divide-gray-300/80 rounded-lg border border-gray-300/80 bg-[#f6f3ec]/80 p-0.5 text-xs font-medium shadow-sm dark:divide-gray-700 dark:border-gray-700/80 dark:bg-gray-900/70 print:hidden"
      >
        <button
          type="button"
          onClick={onToggleTextSize}
          aria-pressed={textSize === 'large'}
          title={
            textSize === 'large' ? 'Switch to standard text size' : 'Increase reading text size'
          }
          className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition sm:min-h-[30px] sm:gap-1.5 sm:px-3 ${
            textSize === 'large'
              ? 'bg-primary-500/15 text-primary-700 dark:bg-primary-400/20 dark:text-primary-300'
              : 'text-gray-700 hover:bg-white/90 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-primary-300'
          }`}
        >
          <span className="font-mono text-[11px] font-semibold">
            A{textSize === 'large' ? '−' : '+'}
          </span>
          <span className="sm:hidden">{textSize === 'large' ? 'Large' : 'Text'}</span>
          <span className="hidden sm:inline">
            {textSize === 'large' ? 'Larger text' : 'Text size'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleFocusMode}
          aria-pressed={focusMode}
          title={
            focusMode
              ? 'Show navigation chrome and sidebar'
              : 'Minimize navigation chrome and sidebar for focused reading'
          }
          className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition sm:min-h-[30px] sm:gap-1.5 sm:px-3 ${
            focusMode
              ? 'bg-primary-500/15 text-primary-700 dark:bg-primary-400/20 dark:text-primary-300'
              : 'text-gray-700 hover:bg-white/90 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-primary-300'
          }`}
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-3.5 w-3.5"
          >
            {focusMode ? (
              <path
                fillRule="evenodd"
                d="M3.28 2.22a.75.75 0 00-1.06 1.06L5.44 6.5H3.75a.75.75 0 000 1.5h3.5A.75.75 0 008 7.25v-3.5a.75.75 0 00-1.5 0v1.69L3.28 2.22zm13.44 0a.75.75 0 011.06 1.06L14.56 6.5h1.69a.75.75 0 010 1.5h-3.5a.75.75 0 01-.75-.75v-3.5a.75.75 0 011.5 0v1.69l3.22-3.22zM3.75 12a.75.75 0 000 1.5h1.69l-3.22 3.22a.75.75 0 101.06 1.06L6.5 14.56v1.69a.75.75 0 001.5 0v-3.5a.75.75 0 00-.75-.75h-3.5zm9 0a.75.75 0 00-.75.75v3.5a.75.75 0 001.5 0v-1.69l3.22 3.22a.75.75 0 101.06-1.06L14.56 13.5h1.69a.75.75 0 000-1.5h-3.5z"
                clipRule="evenodd"
              />
            ) : (
              <path
                fillRule="evenodd"
                d="M3.75 2A1.75 1.75 0 002 3.75v3.5a.75.75 0 001.5 0v-3.5a.25.25 0 01.25-.25h3.5a.75.75 0 000-1.5h-3.5zm9 0a.75.75 0 000 1.5h3.5a.25.25 0 01.25.25v3.5a.75.75 0 001.5 0v-3.5A1.75 1.75 0 0016.25 2h-3.5zM3.5 12.75a.75.75 0 00-1.5 0v3.5c0 .966.784 1.75 1.75 1.75h3.5a.75.75 0 000-1.5h-3.5a.25.25 0 01-.25-.25v-3.5zm14.5 0a.75.75 0 00-1.5 0v3.5a.25.25 0 01-.25.25h-3.5a.75.75 0 000 1.5h3.5A1.75 1.75 0 0018 16.25v-3.5z"
                clipRule="evenodd"
              />
            )}
          </svg>
          <span className="sm:hidden">{focusMode ? 'Exit' : 'Focus'}</span>
          <span className="hidden sm:inline">{focusMode ? 'Exit focus' : 'Focus mode'}</span>
        </button>

        {hasDeepDives && (
          <button
            type="button"
            onClick={onToggleDeepDives}
            aria-pressed={deepDivesOpen}
            title={
              deepDivesOpen
                ? 'Collapse all technical deep dives'
                : 'Expand all technical deep dives'
            }
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition sm:min-h-[30px] sm:gap-1.5 sm:px-3 ${
              deepDivesOpen
                ? 'bg-primary-500/15 text-primary-700 dark:bg-primary-400/20 dark:text-primary-300'
                : 'text-gray-700 hover:bg-white/90 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-primary-300'
            }`}
          >
            <span className="sm:hidden">{deepDivesOpen ? 'Collapse' : 'Deep dives'}</span>
            <span className="hidden sm:inline">
              {deepDivesOpen ? 'Collapse deep dives' : 'Expand deep dives'}
            </span>
          </button>
        )}
        <span className="sr-only" aria-live="polite">
          {focusAnnouncement}
        </span>
      </div>

      {focusMode && scrolledPastHeader && (
        <button
          type="button"
          onClick={onToggleFocusMode}
          aria-label={`Exit focus mode (${readPercent}% read)`}
          className="focus-floating-pill fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-4 z-30 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gray-200 bg-[#faf9f6]/95 px-3 text-xs font-semibold text-gray-700 shadow-sm backdrop-blur transition hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-700 dark:bg-gray-800/95 dark:text-gray-200 dark:hover:border-primary-400/50 dark:hover:text-primary-400 sm:bottom-8 sm:left-8 sm:min-h-9 sm:px-3.5 print:hidden"
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-3.5 w-3.5"
          >
            <path
              fillRule="evenodd"
              d="M3.28 2.22a.75.75 0 00-1.06 1.06L5.44 6.5H3.75a.75.75 0 000 1.5h3.5A.75.75 0 008 7.25v-3.5a.75.75 0 00-1.5 0v1.69L3.28 2.22zm13.44 0a.75.75 0 011.06 1.06L14.56 6.5h1.69a.75.75 0 010 1.5h-3.5a.75.75 0 01-.75-.75v-3.5a.75.75 0 011.5 0v1.69l3.22-3.22zM3.75 12a.75.75 0 000 1.5h1.69l-3.22 3.22a.75.75 0 101.06 1.06L6.5 14.56v1.69a.75.75 0 001.5 0v-3.5a.75.75 0 00-.75-.75h-3.5zm9 0a.75.75 0 00-.75.75v3.5a.75.75 0 001.5 0v-1.69l3.22 3.22a.75.75 0 101.06-1.06L14.56 13.5h1.69a.75.75 0 000-1.5h-3.5z"
              clipRule="evenodd"
            />
          </svg>
          <span
            aria-hidden="true"
            className="font-mono text-[11px] text-gray-600 dark:text-gray-400"
          >
            {readPercent}%
          </span>
          <span aria-hidden="true" className="text-gray-300 dark:text-gray-600">
            &middot;
          </span>
          <span>Exit focus</span>
        </button>
      )}
    </>
  )
}
