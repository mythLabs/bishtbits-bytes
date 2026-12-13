'use client'

import { useEffect, useRef, useState } from 'react'

export default function CopyLinkButton() {
  const [copied, setCopied] = useState(false)
  const [canNativeShare, setCanNativeShare] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const onCopyLink = () => {
    if (typeof window === 'undefined') return
    navigator.clipboard?.writeText(window.location.href).catch(() => {})
    setCopied(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 2000)
  }

  const onNativeShare = async () => {
    if (typeof window === 'undefined' || typeof navigator.share !== 'function') return
    try {
      await navigator.share({
        title: document.title,
        url: window.location.href,
      })
    } catch {
      // Ignore user-cancelled share sheets
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canNativeShare && (
        <button
          type="button"
          onClick={onNativeShare}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-400 sm:min-h-0"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            className="h-3.5 w-3.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          <span>Share</span>
        </button>
      )}
      <button
        type="button"
        onClick={onCopyLink}
        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition sm:min-h-0 ${
          copied
            ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-400'
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
          className="h-3.5 w-3.5"
        >
          {copied ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
            />
          )}
        </svg>
        <span>{copied ? 'Link copied' : 'Copy link'}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Article link copied to clipboard' : ''}
      </span>
    </div>
  )
}
