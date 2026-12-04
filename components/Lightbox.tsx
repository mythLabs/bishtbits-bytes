'use client'

import { ReactNode, RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

interface LightboxProps {
  label: string
  hintText?: string
  modalCaption?: string
  buttonClassName?: string
  modalBoxClassName?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  returnFocusRef?: RefObject<HTMLElement | null>
  hideTrigger?: boolean
  children?: ReactNode
  renderModalContent: () => ReactNode
}

/**
 * Accessible click-to-zoom wrapper with keyboard focus trapping and return-focus on close.
 */
export default function Lightbox({
  label,
  hintText = 'Click to zoom',
  modalCaption,
  buttonClassName = '',
  modalBoxClassName = 'w-fit max-w-5xl',
  open,
  onOpenChange,
  returnFocusRef,
  hideTrigger = false,
  children,
  renderModalContent,
}: LightboxProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : uncontrolledOpen
  const setIsOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        ;(returnFocusRef?.current ?? triggerRef.current)?.focus()
      }
      return
    }

    wasOpenRef.current = true
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setIsOpen(false)
        return
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null)
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const active = document.activeElement
        if (!dialogRef.current.contains(active)) {
          event.preventDefault()
          first.focus()
          return
        }
        if (event.shiftKey && active === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && active === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, returnFocusRef, setIsOpen])

  const baseBorder = buttonClassName.includes('border-') ? '' : 'border-transparent'

  return (
    <>
      {!hideTrigger && (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={label}
          aria-haspopup="dialog"
          className={`group relative cursor-zoom-in overflow-hidden rounded-lg border ${baseBorder} text-left transition hover:border-primary-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${buttonClassName}`.trim()}
        >
          {children}
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md bg-gray-950/75 px-2 py-1 text-[11px] font-medium text-gray-100 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 print:hidden">
            {hintText}
          </span>
        </button>
      )}

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={modalCaption || label}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950/85 p-4 backdrop-blur-sm sm:p-8 print:hidden"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close expanded preview"
              className="absolute right-4 top-4 rounded-lg border border-white/15 bg-gray-900/90 px-3 py-2 text-xs font-semibold text-gray-100 transition hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              Esc / Close
            </button>
            <div
              role="presentation"
              tabIndex={0}
              onClick={(e) => e.stopPropagation()}
              className={`relative max-h-[85vh] overflow-auto rounded-xl border border-gray-200 bg-[#faf9f6] shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:border-white/10 dark:bg-[#1c1917] ${modalBoxClassName}`.trim()}
            >
              {renderModalContent()}
            </div>
            {modalCaption && (
              <p className="mt-3 max-w-2xl text-center text-sm text-gray-300">{modalCaption}</p>
            )}
          </div>,
          document.body
        )}
    </>
  )
}
