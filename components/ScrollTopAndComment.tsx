'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import TableOfContents, { TocItem } from './TableOfContents'

interface ScrollTopAndCommentProps {
  tocItems?: TocItem[]
}

const ScrollTopAndComment = ({ tocItems }: ScrollTopAndCommentProps) => {
  const [show, setShow] = useState(false)
  const [tocOpen, setTocOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const tocButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const wasOpenRef = useRef(false)

  const hasMobileToc = Boolean(tocItems && tocItems.length >= 3)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleWindowScroll = () => {
      setShow(window.scrollY > 50)
    }

    handleWindowScroll()
    window.addEventListener('scroll', handleWindowScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleWindowScroll)
  }, [])

  useEffect(() => {
    if (!tocOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        tocButtonRef.current?.focus()
      }
      return
    }

    wasOpenRef.current = true
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTocOpen(false)
        return
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        )
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (!drawerRef.current.contains(document.activeElement)) {
          e.preventDefault()
          first.focus()
          return
        }
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [tocOpen])

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div
        className={`focus-floating-pill fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-4 z-30 flex-col items-end gap-2.5 sm:bottom-8 sm:right-8 print:hidden ${
          show ? 'flex' : 'hidden'
        }`}
      >
        {hasMobileToc && (
          <button
            ref={tocButtonRef}
            type="button"
            aria-label="Open table of contents"
            aria-haspopup="dialog"
            aria-expanded={tocOpen}
            onClick={() => setTocOpen(true)}
            className="focus-toc-trigger inline-flex h-11 items-center gap-1.5 rounded-full border border-gray-200 bg-[#faf9f6]/95 px-3.5 text-xs font-semibold text-gray-700 shadow-sm backdrop-blur transition-all hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-700 dark:bg-gray-800/95 dark:text-gray-200 dark:hover:border-primary-400/50 dark:hover:text-primary-400 xl:hidden"
          >
            <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h8a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>Contents</span>
          </button>
        )}

        <button
          type="button"
          aria-label="Scroll To Top"
          onClick={handleScrollTop}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-gray-600 shadow-sm transition-all hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 sm:h-11 sm:w-11"
        >
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {mounted &&
        hasMobileToc &&
        tocOpen &&
        createPortal(
          <div
            className="focus-toc-portal fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] xl:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setTocOpen(false)
            }}
          >
            <div
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Table of contents"
              className="max-h-[75vh] w-full max-w-lg overflow-hidden rounded-t-2xl border-t border-gray-200 bg-[#faf9f6] shadow-xl dark:border-gray-800 dark:bg-[#141210]"
            >
              <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5 dark:border-gray-800">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  Contents
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close table of contents"
                  onClick={() => setTocOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                >
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
              <div
                className="max-h-[calc(75vh-3.75rem)] overflow-y-auto px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4"
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('a')) {
                    setTocOpen(false)
                  }
                }}
              >
                <TableOfContents items={tocItems!} />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default ScrollTopAndComment
