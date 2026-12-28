'use client'

import {
  Children,
  ComponentPropsWithoutRef,
  ReactElement,
  ReactNode,
  isValidElement,
  useEffect,
  useRef,
  useState,
} from 'react'

type HeadingTag = 'h2' | 'h3' | 'h4'

function stripAutolinkSpan(children: ReactNode): ReactNode {
  return Children.toArray(children).filter((child) => {
    if (!isValidElement(child)) return true
    const props = (child as ReactElement<{ href?: string; 'aria-hidden'?: unknown }>).props
    return !(
      child.type === 'a' &&
      typeof props?.href === 'string' &&
      props.href.startsWith('#') &&
      Boolean(props['aria-hidden'])
    )
  })
}

function createHeading(Tag: HeadingTag) {
  function Heading({
    id,
    className = '',
    children,
    ...rest
  }: ComponentPropsWithoutRef<HeadingTag>) {
    const [copied, setCopied] = useState(false)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const content = stripAutolinkSpan(children)

    useEffect(() => {
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current)
      }
    }, [])

    const onAnchorClick = () => {
      if (!id || typeof window === 'undefined') return
      const url = `${window.location.origin}${window.location.pathname}#${id}`
      navigator.clipboard?.writeText(url).catch(() => {})
      setCopied(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1800)
    }

    return (
      <Tag
        id={id}
        className={`group flex items-baseline gap-2 text-balance ${className}`.trim()}
        {...rest}
      >
        <span className="text-balance">{content}</span>
        {id && (
          <>
            <a
              href={`#${id}`}
              onClick={onAnchorClick}
              aria-label="Copy link to this section"
              title="Copy section link"
              className="not-prose inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-mono text-sm font-medium text-gray-600 no-underline opacity-80 transition hover:text-primary-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-gray-400 dark:hover:text-primary-400 sm:opacity-0 sm:group-hover:opacity-100 print:hidden"
            >
              <span aria-hidden="true">#</span>
              {copied && (
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  Copied
                </span>
              )}
            </a>
            <span className="sr-only" aria-live="polite">
              {copied ? 'Section link copied to clipboard' : ''}
            </span>
          </>
        )}
      </Tag>
    )
  }

  Heading.displayName = `Heading(${Tag})`
  return Heading
}

export const H2 = createHeading('h2')
export const H3 = createHeading('h3')
export const H4 = createHeading('h4')
