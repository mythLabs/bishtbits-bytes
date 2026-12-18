'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import Link from './Link'
import headerNavLinks from '@/data/headerNavLinks'

const MobileNav = () => {
  const pathname = usePathname()
  const [navShow, setNavShow] = useState(false)
  const [mounted, setMounted] = useState(false)
  const toggleButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    setNavShow(false)
  }, [pathname])

  useEffect(() => {
    if (!navShow) return
    const mediaQuery = window.matchMedia('(min-width: 640px)')
    const onBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) setNavShow(false)
    }
    if (mediaQuery.matches) {
      setNavShow(false)
      return
    }
    mediaQuery.addEventListener('change', onBreakpointChange)
    return () => mediaQuery.removeEventListener('change', onBreakpointChange)
  }, [navShow])

  useEffect(() => {
    if (!navShow) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        toggleButtonRef.current?.focus()
      }
      return
    }

    wasOpenRef.current = true
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNavShow(false)
        return
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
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
  }, [navShow])

  const onToggleNav = () => {
    setNavShow((status) => !status)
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
        onClick={onToggleNav}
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
      {mounted &&
        createPortal(
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            aria-hidden={!navShow}
            inert={!navShow}
            className={`fixed left-0 top-0 z-50 h-full w-full overflow-y-auto bg-[#faf9f6] transition-transform duration-300 ease-in-out dark:bg-[#141210] sm:hidden ${
              navShow ? 'translate-x-0' : 'pointer-events-none translate-x-full'
            }`}
          >
            <div className="flex justify-end px-6 pt-6">
              <button
                ref={closeButtonRef}
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg"
                aria-label="Close Menu"
                onClick={onToggleNav}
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
                      onClick={() => setNavShow(false)}
                    >
                      {link.title}
                    </Link>
                  </div>
                )
              })}
            </nav>
          </div>,
          document.body
        )}
    </>
  )
}

export default MobileNav
