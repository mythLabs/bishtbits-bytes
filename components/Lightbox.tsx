'use client'

import { ReactNode, RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { attachDialogFocusRestore, bindDialogLightDismiss } from '@/lib/dialog-light-dismiss'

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
 * Accessible click-to-zoom wrapper backed by native <dialog>.showModal().
 * Uses browser-native top layer, inert background, focus containment, and Esc/back dismissal.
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
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal()
      }
      return bindDialogLightDismiss(dialog, () => dialog.close())
    }

    if (dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  const handleClose = () => {
    setIsOpen(false)
    // Native <dialog> restores focus automatically when opened from a visible trigger;
    // returnFocusRef handles controlled triggers like Mermaid's Zoom button.
    if (returnFocusRef?.current) {
      attachDialogFocusRestore(returnFocusRef)
    } else if (!hideTrigger) {
      triggerRef.current?.focus()
    }
  }

  const baseBorder = buttonClassName.includes('border-') ? '' : 'border-transparent'
  const isWideModal = modalBoxClassName.includes('w-full')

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

      <dialog
        ref={dialogRef}
        aria-label={modalCaption || label}
        onClose={handleClose}
        {...({ closedby: 'any' } as Record<string, string>)}
        className={`lightbox-dialog ${isWideModal ? 'lightbox-dialog-wide' : ''} print:hidden`.trim()}
      >
        {isOpen && (
          <>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="Close expanded preview"
              className="fixed right-4 top-4 rounded-lg border border-white/15 bg-gray-900/90 px-3 py-2 text-xs font-semibold text-gray-100 transition hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              Esc / Close
            </button>
            <div
              className={`relative max-h-[82dvh] max-w-full overflow-auto rounded-xl border border-gray-200 bg-[#faf9f6] shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:border-white/10 dark:bg-[#1c1917] ${modalBoxClassName}`.trim()}
            >
              {renderModalContent()}
            </div>
            {modalCaption && (
              <p className="mt-3 max-w-2xl text-center text-sm text-gray-300">{modalCaption}</p>
            )}
          </>
        )}
      </dialog>
    </>
  )
}
