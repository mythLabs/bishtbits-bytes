import { ReactNode } from 'react'

interface DeepDiveProps {
  title?: string
  defaultOpen?: boolean
  children: ReactNode
}

export default function DeepDive({
  title = 'Go deeper',
  defaultOpen = false,
  children,
}: DeepDiveProps) {
  return (
    <details
      data-deep-dive
      open={defaultOpen || undefined}
      className="bg-surface/60 group my-5 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 dark:bg-gray-900/60"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-100/70 dark:text-gray-200 dark:hover:bg-gray-800/60 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 rounded bg-primary-500/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:bg-primary-400/15 dark:text-primary-300">
            Deep Dive
          </span>
          <span className="truncate">{title}</span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4 shrink-0 text-gray-500 transition-transform duration-200 group-open:rotate-180 dark:text-gray-400"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </summary>
      <div className="border-t border-gray-200/80 px-4 py-3 text-sm leading-relaxed text-gray-700 dark:border-gray-800/80 dark:text-gray-300 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&>pre:last-child]:mb-0 [&>ul:first-child]:mt-0 [&>ul:last-child]:mb-0">
        {children}
      </div>
    </details>
  )
}
