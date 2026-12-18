import Link from '@/components/Link'
import type { InteractiveMeta } from '@/data/interactives'

interface InteractiveBadgeProps {
  interactive: InteractiveMeta
  variant?: 'compact' | 'header'
}

function SlidersIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h8m4 0h4" />
      <circle cx="14" cy="7" r="2" />
      <path d="M4 17h4m4 0h8" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  )
}

export default function InteractiveBadge({
  interactive,
  variant = 'compact',
}: InteractiveBadgeProps) {
  if (variant === 'header') {
    return (
      <div className="mt-4 flex justify-center print:hidden">
        <Link
          href={`/interactives/${interactive.slug}`}
          className="group inline-flex max-w-full touch-manipulation items-center gap-2 rounded-lg border border-primary-500/25 bg-primary-500/10 px-3.5 py-1.5 text-xs font-medium text-primary-800 transition hover:border-primary-500/45 hover:bg-primary-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/70 dark:border-primary-400/25 dark:bg-primary-400/10 dark:text-primary-200 dark:hover:border-primary-400/45 dark:hover:bg-primary-400/15 sm:text-sm"
        >
          <SlidersIcon className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
          <span className="truncate">
            Interactive:{' '}
            <strong className="font-semibold text-primary-900 dark:text-primary-100">
              {interactive.title}
            </strong>
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-primary-600 transition-transform group-hover:translate-x-0.5 dark:text-primary-400"
          >
            →
          </span>
        </Link>
      </div>
    )
  }

  return (
    <Link
      href={`/interactives/${interactive.slug}`}
      title={`Open interactive: ${interactive.title}`}
      aria-label={`Interactive: ${interactive.title}`}
      className="relative z-10 inline-flex touch-manipulation items-center gap-1.5 rounded border border-primary-500/30 bg-primary-500/10 px-2.5 py-1 font-mono text-xs font-medium text-primary-700 transition-colors hover:border-primary-500/50 hover:bg-primary-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/70 dark:border-primary-400/30 dark:bg-primary-400/10 dark:text-primary-300 dark:hover:border-primary-400/50 dark:hover:bg-primary-400/20 sm:px-2 sm:py-0.5"
    >
      <SlidersIcon className="h-3.5 w-3.5 shrink-0" />
      <span>Interactive</span>
    </Link>
  )
}
