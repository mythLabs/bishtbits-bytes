'use client'

import Link from '@/components/Link'
import { useSeriesProgress } from '@/lib/series-progress'

export interface ResumeSeriesItem {
  slug: string
  title: string
  parts: Array<{ slug: string; path: string; title: string; partNumber: number }>
}

export default function ContinueSeriesBanner({ seriesList }: { seriesList: ResumeSeriesItem[] }) {
  const { readSlugs, hydrated } = useSeriesProgress()
  if (!hydrated) return null

  const active = seriesList.find((item) => {
    const readCount = item.parts.filter((part) => readSlugs.has(part.slug)).length
    return readCount > 0 && readCount < item.parts.length
  })

  if (!active) return null

  const readCount = active.parts.filter((part) => readSlugs.has(part.slug)).length
  const nextPart = active.parts.find((part) => !readSlugs.has(part.slug)) ?? active.parts[0]
  const pct = Math.round((readCount / active.parts.length) * 100)

  return (
    <aside
      aria-label="Pick up where you left off"
      className="mt-6 rounded-xl border border-emerald-600/25 bg-emerald-500/[0.06] p-4 dark:border-emerald-400/25 dark:bg-emerald-400/[0.07] sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <span>Pick up where you left off</span>
            <span aria-hidden="true">&middot;</span>
            <span>
              {readCount}/{active.parts.length} read
            </span>
          </div>
          <div className="font-display text-base font-bold leading-snug text-gray-900 dark:text-gray-100">
            {active.title}
          </div>
          <p className="truncate text-xs text-gray-600 dark:text-gray-300">
            Next up: Part {nextPart.partNumber} &mdash; {nextPart.title}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/${nextPart.path}`}
            className="inline-flex min-h-[40px] touch-manipulation items-center gap-1 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-400 dark:text-gray-950 dark:hover:bg-emerald-300 sm:min-h-0"
          >
            <span>Continue Part {nextPart.partNumber}</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
          <Link
            href={`/series/${active.slug}`}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-gray-300/80 bg-white/70 px-3 py-2 text-xs font-medium text-gray-700 transition hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-700 dark:bg-gray-900/60 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-300 sm:min-h-0"
          >
            Series
          </Link>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="mt-3 h-1 w-full overflow-hidden rounded-full bg-emerald-600/15 dark:bg-emerald-400/15"
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
          style={{ width: `${pct}%` }}
        />
      </div>
    </aside>
  )
}
