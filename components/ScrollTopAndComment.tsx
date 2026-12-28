'use client'

import { useEffect, useRef, useState } from 'react'
import { attachDialogFocusRestore, bindDialogLightDismiss } from '@/lib/dialog-light-dismiss'
import TableOfContents, { TocItem } from './TableOfContents'

interface ScrollTopAndCommentProps {
  tocItems?: TocItem[]
}

const ScrollTopAndComment = ({ tocItems }: ScrollTopAndCommentProps) => {
  const [show, setShow] = useState(false)
  const [tocOpen, setTocOpen] = useState(false)
  const tocButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const hasMobileToc = Boolean(tocItems && tocItems.length >= 3)

  useEffect(() => {
    const handleWindowScroll = () => {
      setShow(window.scrollY > 50)
    }

    handleWindowScroll()
    window.addEventListener('scroll', handleWindowScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleWindowScroll)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (tocOpen) {
      if (!dialog.open) {
        dialog.showModal()
      }
      const unbindDismiss = bindDialogLightDismiss(dialog, () => dialog.close())

      // Close sheet if user expands viewport to desktop outside Focus Mode.
      const mediaQuery = window.matchMedia('(min-width: 1280px)')
      const onBreakpointChange = (event: MediaQueryListEvent) => {
        const isFocus = document.documentElement.dataset.focus === 'true'
        if (event.matches && !isFocus && dialog.open) {
          dialog.close()
        }
      }
      mediaQuery.addEventListener('change', onBreakpointChange)

      return () => {
        unbindDismiss()
        mediaQuery.removeEventListener('change', onBreakpointChange)
      }
    }

    if (dialog.open) {
      dialog.close()
    }
  }, [tocOpen])

  const handleClose = () => {
    setTocOpen(false)
    attachDialogFocusRestore(tocButtonRef)
  }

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

      {hasMobileToc && (
        <dialog
          ref={dialogRef}
          aria-label="Table of contents"
          onClose={handleClose}
          {...({ closedby: 'any' } as Record<string, string>)}
          className="toc-sheet-dialog print:hidden"
        >
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5 dark:border-gray-800">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
              Contents
            </span>
            <button
              type="button"
              autoFocus
              aria-label="Close table of contents"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
            >
              <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
          <div
            className="toc-scroll-area max-h-[calc(75vh-3.75rem)] overflow-y-auto px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a')) {
                dialogRef.current?.close()
              }
            }}
          >
            <TableOfContents items={tocItems!} />
          </div>
        </dialog>
      )}
    </>
  )
}

export default ScrollTopAndComment
