'use client'

import { useEffect, useRef, useState } from 'react'

type TextSize = 'default' | 'large'

const STORAGE_KEY = 'reader-text-size'

export default function ReaderControls() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [textSize, setTextSize] = useState<TextSize>('default')
  const [focusMode, setFocusMode] = useState(false)
  const [hasDeepDives, setHasDeepDives] = useState(false)
  const [deepDivesOpen, setDeepDivesOpen] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'large') {
        setTextSize('large')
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
    if (!article) return
    if (focusMode) {
      article.setAttribute('data-focus', 'true')
    } else {
      article.removeAttribute('data-focus')
    }
    const rafId = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'))
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [focusMode])

  const onToggleTextSize = () => {
    const next: TextSize = textSize === 'default' ? 'large' : 'default'
    setTextSize(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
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
    <div
      ref={rootRef}
      className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-medium print:hidden"
    >
      <button
        type="button"
        onClick={onToggleTextSize}
        aria-pressed={textSize === 'large'}
        title={textSize === 'large' ? 'Switch to standard text size' : 'Increase reading text size'}
        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-1.5 transition sm:min-h-0 ${
          textSize === 'large'
            ? 'border-primary-500/60 bg-primary-500/10 text-primary-600 dark:border-primary-400/60 dark:text-primary-400'
            : 'border-gray-200 bg-gray-100/70 text-gray-700 hover:border-gray-300 hover:text-gray-900 dark:border-gray-800 dark:bg-gray-900/70 dark:text-gray-300 dark:hover:border-gray-700 dark:hover:text-gray-100'
        }`}
      >
        <span className="font-mono text-[11px]">A{textSize === 'large' ? '−' : '+'}</span>
        <span>{textSize === 'large' ? 'Larger text' : 'Text size'}</span>
      </button>

      <button
        type="button"
        onClick={() => setFocusMode((prev) => !prev)}
        aria-pressed={focusMode}
        title={
          focusMode ? 'Show sidebar and table of contents' : 'Hide sidebar for focused reading'
        }
        className={`hidden items-center gap-1.5 rounded-md border px-3 py-1.5 transition xl:inline-flex ${
          focusMode
            ? 'border-primary-500/60 bg-primary-500/10 text-primary-600 dark:border-primary-400/60 dark:text-primary-400'
            : 'border-gray-200 bg-gray-100/70 text-gray-700 hover:border-gray-300 hover:text-gray-900 dark:border-gray-800 dark:bg-gray-900/70 dark:text-gray-300 dark:hover:border-gray-700 dark:hover:text-gray-100'
        }`}
      >
        <span>{focusMode ? 'Exit focus' : 'Focus mode'}</span>
      </button>

      {hasDeepDives && (
        <button
          type="button"
          onClick={onToggleDeepDives}
          aria-pressed={deepDivesOpen}
          title={
            deepDivesOpen ? 'Collapse all technical deep dives' : 'Expand all technical deep dives'
          }
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-1.5 transition sm:min-h-0 ${
            deepDivesOpen
              ? 'border-primary-500/60 bg-primary-500/10 text-primary-600 dark:border-primary-400/60 dark:text-primary-400'
              : 'border-gray-200 bg-gray-100/70 text-gray-700 hover:border-gray-300 hover:text-gray-900 dark:border-gray-800 dark:bg-gray-900/70 dark:text-gray-300 dark:hover:border-gray-700 dark:hover:text-gray-100'
          }`}
        >
          <span>{deepDivesOpen ? 'Collapse deep dives' : 'Expand deep dives'}</span>
        </button>
      )}
    </div>
  )
}
