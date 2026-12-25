import Link from '@/components/Link'
import type { PostSeriesMembership } from '@/data/series'

interface SeriesBadgeProps {
  membership: PostSeriesMembership
  variant?: 'inline' | 'header'
}

export default function SeriesBadge({ membership, variant = 'inline' }: SeriesBadgeProps) {
  const { series, partNumber, totalParts } = membership

  if (variant === 'header') {
    return (
      <div className="pt-2">
        <Link
          href={`/series/${series.slug}`}
          className="inline-flex min-h-[36px] touch-manipulation items-center gap-2 rounded-full border border-primary-500/30 bg-primary-500/10 px-3.5 py-1 text-xs font-semibold text-primary-700 transition hover:border-primary-500/60 hover:bg-primary-500/15 dark:border-primary-400/30 dark:bg-primary-400/10 dark:text-primary-300 dark:hover:border-primary-400/60 dark:hover:bg-primary-400/20 sm:min-h-0"
        >
          <svg
            className="h-3.5 w-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          </svg>
          <span>
            {series.shortTitle} &middot; Part {partNumber} of {totalParts}
          </span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    )
  }

  return (
    <Link
      href={`/series/${series.slug}`}
      title={`${series.title} (Part ${partNumber} of ${totalParts})`}
      className="inline-flex min-h-[28px] touch-manipulation items-center gap-1 rounded-md border border-primary-500/30 bg-primary-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary-700 transition hover:border-primary-500/60 hover:bg-primary-500/15 dark:border-primary-400/30 dark:bg-primary-400/10 dark:text-primary-300 dark:hover:border-primary-400/60 dark:hover:bg-primary-400/20 sm:min-h-0"
    >
      <svg
        className="h-3 w-3 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      </svg>
      <span>
        {series.shortTitle} {partNumber}/{totalParts}
      </span>
    </Link>
  )
}
