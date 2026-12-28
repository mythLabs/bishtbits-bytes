'use client'

import { useEffect, useRef, useState } from 'react'

export interface TocItem {
  value: string
  url: string
  depth: number
}

interface TableOfContentsProps {
  items: TocItem[]
}

export default function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.url.replace(/^#/, '') ?? '')
  const minDepth = items.length > 0 ? Math.min(...items.map((item) => item.depth)) : 2
  const rafRef = useRef<number | null>(null)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const navEl = navRef.current
    if (!navEl || !activeId) return

    const scrollContainer = navEl.closest<HTMLElement>('.toc-scroll-area')
    if (!scrollContainer || scrollContainer.scrollHeight <= scrollContainer.clientHeight) return

    const activeLink = navEl.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(activeId)}"]`)
    if (!activeLink) return

    const containerRect = scrollContainer.getBoundingClientRect()
    const linkRect = activeLink.getBoundingClientRect()
    const pad = 28
    if (linkRect.top < containerRect.top + pad) {
      scrollContainer.scrollTop -= containerRect.top + pad - linkRect.top
    } else if (linkRect.bottom > containerRect.bottom - pad) {
      scrollContainer.scrollTop += linkRect.bottom - (containerRect.bottom - pad)
    }
  }, [activeId])

  useEffect(() => {
    const headingEls = items
      .map((item) => {
        const id = item.url.replace(/^#/, '')
        const el = id ? document.getElementById(id) : null
        return el ? { id, el } : null
      })
      .filter((entry): entry is { id: string; el: HTMLElement } => entry !== null)

    if (headingEls.length === 0) return

    const updateActiveHeading = () => {
      rafRef.current = null
      const docHeight = document.documentElement.scrollHeight
      const isScrollable = docHeight > window.innerHeight + 24
      const nearBottom =
        isScrollable && window.scrollY > 0 && window.innerHeight + window.scrollY >= docHeight - 24
      if (nearBottom) {
        const lastId = headingEls[headingEls.length - 1].id
        setActiveId((prev) => (prev === lastId ? prev : lastId))
        return
      }
      const offset = 120
      let current = headingEls[0].id
      for (const { id, el } of headingEls) {
        if (el.getBoundingClientRect().top <= offset) {
          current = id
        } else {
          break
        }
      }
      setActiveId((prev) => (prev === current ? prev : current))
    }

    const onScrollOrResize = () => {
      if (rafRef.current !== null) return
      rafRef.current = window.requestAnimationFrame(updateActiveHeading)
    }

    updateActiveHeading()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [items])

  return (
    <nav ref={navRef} aria-label="Table of contents">
      <ul className="space-y-1 text-[13px] leading-snug">
        {items.map((item) => {
          const id = item.url.replace(/^#/, '')
          const isActive = activeId === id
          const indent = Math.max(0, item.depth - minDepth)
          return (
            <li key={`${item.url}-${item.value}`} style={{ paddingLeft: `${indent * 0.65}rem` }}>
              <a
                href={item.url}
                aria-current={isActive ? 'location' : undefined}
                className={`block border-l-2 py-0.5 pl-2.5 ${
                  isActive
                    ? 'border-primary-500 font-semibold text-primary-600 dark:border-primary-400 dark:text-primary-400'
                    : 'border-transparent text-gray-600 [@media(hover:hover)]:hover:border-gray-300 [@media(hover:hover)]:hover:text-primary-600 dark:text-gray-400 dark:[@media(hover:hover)]:hover:border-gray-600 dark:[@media(hover:hover)]:hover:text-primary-400'
                }`}
              >
                {item.value}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
