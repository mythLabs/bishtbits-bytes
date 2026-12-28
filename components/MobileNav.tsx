'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { attachDialogFocusRestore } from '@/lib/dialog-light-dismiss'
import Link from './Link'
import headerNavLinks from '@/data/headerNavLinks'

const MobileNav = () => {
  const pathname = usePathname()
  const [navShow, setNavShow] = useState(false)
  const toggleButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    setNavShow(false)
  }, [pathname])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (navShow) {
      const mediaQuery = window.matchMedia('(min-width: 640px)')
      if (mediaQuery.matches) {
        setNavShow(false)
        return
      }
      if (!dialog.open) {
        dialog.showModal()
      }
      const onBreakpointChange = (event: MediaQueryListEvent) => {
        if (event.matches && dialog.open) {
          dialog.close()
        }
      }
      mediaQuery.addEventListener('change', onBreakpointChange)
      return () => mediaQuery.removeEventListener('change', onBreakpointChange)
    }

    if (dialog.open) {
      dialog.close()
    }
  }, [navShow])

  const handleClose = () => {
    setNavShow(false)
    attachDialogFocusRestore(toggleButtonRef)
  }

  if (headerNavLinks.length === 0) {
    return null
  }

  return (
    <>
      <button
        ref={toggleButtonRef}
        type="button"
        aria-label="Toggle Menu"
        aria-expanded={navShow}
        aria-controls="mobile-nav-drawer"
        onClick={() => setNavShow(true)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg sm:hidden"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          className="h-7 w-7 text-gray-900 dark:text-gray-100"
        >
          <path
            fillRule="evenodd"
            d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-nav-drawer"
        aria-label="Site navigation"
        onClose={handleClose}
        className="mobile-nav-dialog print:hidden"
      >
        <div className="flex justify-end px-6 pt-6">
          <button
            type="button"
            autoFocus
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg"
            aria-label="Close Menu"
            onClick={() => dialogRef.current?.close()}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
              className="h-7 w-7 text-gray-900 dark:text-gray-100"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
        <nav
          aria-label="Mobile navigation"
          className="mt-6 pb-[max(2.5rem,env(safe-area-inset-bottom))]"
        >
          {headerNavLinks.map((link) => {
            const isCurrent =
              link.href === '/'
                ? pathname === '/'
                : link.href === '/about'
                  ? pathname === '/about'
                  : pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <div key={link.title} className="px-10 py-3">
                <Link
                  href={link.href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`inline-block py-1 text-2xl font-bold tracking-widest ${
                    isCurrent
                      ? 'text-primary-500 dark:text-primary-400'
                      : 'text-gray-900 dark:text-gray-100'
                  }`}
                  onClick={() => dialogRef.current?.close()}
                >
                  {link.title}
                </Link>
              </div>
            )
          })}
        </nav>
      </dialog>
    </>
  )
}

export default MobileNav
