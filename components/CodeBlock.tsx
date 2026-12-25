'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'
import { useHorizontalOverflow } from '@/lib/useHorizontalOverflow'

interface CodeBlockProps {
  language?: string | null
  title?: string | null
  children?: ReactNode
}

export default function CodeBlock({ language = null, title = null, children }: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [copied, setCopied] = useState(false)
  const [wrapped, setWrapped] = useState(false)
  const canScrollRight = useHorizontalOverflow(preRef, !wrapped, children)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const onCopy = () => {
    const text = preRef.current?.textContent ?? ''
    if (!text) return
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(true)
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="group my-6 overflow-hidden rounded-lg border border-stone-300/80 bg-[#f4f0e8] text-stone-900 dark:border-white/[0.08] dark:bg-[#1c1917] dark:text-gray-100 print:border-gray-300 print:bg-slate-50">
      <div
        className={`flex items-center justify-between gap-3 border-b border-stone-300/70 bg-[#ebe5d9]/90 px-4 py-1.5 dark:border-gray-800/90 dark:bg-gray-900/90 print:bg-slate-50 ${
          title ? 'print:border-gray-300' : 'print:hidden'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 font-mono text-xs">
          {title ? (
            <>
              <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400 print:hidden" />
              <span className="truncate font-semibold tracking-wide text-stone-800 dark:text-gray-200 print:text-slate-900">
                {title}
              </span>
              {language && (
                <span className="shrink-0 rounded bg-stone-200/80 px-1.5 py-0.5 text-[11px] font-medium text-stone-700 dark:bg-gray-800 dark:text-gray-400 print:hidden">
                  {language}
                </span>
              )}
            </>
          ) : language ? (
            <span className="font-medium text-stone-600 dark:text-gray-400">{language}</span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 print:hidden">
          <button
            type="button"
            aria-label={wrapped ? 'Disable line wrapping' : 'Wrap long lines'}
            aria-pressed={wrapped}
            title={wrapped ? 'Disable line wrapping' : 'Wrap long lines'}
            onClick={() => setWrapped((prev) => !prev)}
            className={`flex h-8 items-center justify-center gap-1 rounded border px-2.5 text-xs transition sm:h-6 sm:px-2 ${
              wrapped
                ? 'border-primary-500/60 bg-primary-500/10 text-primary-700 dark:border-primary-400/70 dark:text-primary-300'
                : 'border-stone-300/90 bg-white/70 text-stone-700 hover:border-stone-400 hover:text-stone-900 dark:border-gray-700/80 dark:bg-gray-800/60 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:text-white'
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
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h13a3 3 0 010 6h-4m0 0l2-2m-2 2l2 2M4 18h5"
              />
            </svg>
            <span className="hidden font-sans font-medium md:inline">
              {wrapped ? 'Wrapped' : 'Wrap'}
            </span>
          </button>
          <button
            type="button"
            aria-label={copied ? 'Copied code' : 'Copy code'}
            onClick={onCopy}
            className={`flex h-8 items-center justify-center gap-1 rounded border px-2.5 text-xs transition sm:h-6 sm:px-2 ${
              copied
                ? 'border-emerald-600/70 bg-emerald-500/10 text-emerald-700 dark:border-green-400/80 dark:text-green-400'
                : 'border-stone-300/90 bg-white/70 text-stone-700 hover:border-stone-400 hover:text-stone-900 dark:border-gray-700/80 dark:bg-gray-800/60 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:text-white'
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              {copied ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              )}
            </svg>
            <span className="font-sans font-medium">{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Code copied to clipboard' : ''}
          </span>
        </div>
      </div>
      <div className="relative">
        <pre
          ref={preRef}
          tabIndex={canScrollRight ? 0 : undefined}
          role={canScrollRight ? 'region' : undefined}
          aria-label={
            canScrollRight
              ? title
                ? `${title} code snippet`
                : language
                  ? `${language} code snippet`
                  : 'Code snippet'
              : undefined
          }
          className={`codeblock-pre !my-0 !rounded-none !border-0 ${
            wrapped
              ? '!whitespace-pre-wrap !break-words [&_.code-highlight]:!float-none [&_code]:!whitespace-pre-wrap [&_code]:!break-words'
              : ''
          }`.trim()}
        >
          {children}
        </pre>
        {canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#f4f0e8] to-transparent dark:from-[#1c1917] print:hidden"
          />
        )}
      </div>
    </div>
  )
}
