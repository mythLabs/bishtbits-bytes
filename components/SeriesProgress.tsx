'use client'

import Link from '@/components/Link'
import { useSeriesProgress } from '@/lib/series-progress'

interface SeriesOutlineItem {
  slug: string
  path: string
  title: string
  dateLabel: string
  dateIso: string
  summary?: string
  readingTimeText?: string
}

export function SeriesStartCta({
  parts,
}: {
  parts: Array<{ slug: string; path: string; partNumber: number }>
}) {
  const { readSlugs, hydrated } = useSeriesProgress()
  const firstUnread = hydrated ? parts.find((part) => !readSlugs.has(part.slug)) : parts[0]
  const completedCount = hydrated ? parts.filter((part) => readSlugs.has(part.slug)).length : 0

  let href = `/${parts[0].path}`
  let label = 'Start Part 1'

  if (hydrated && completedCount > 0) {
    if (firstUnread) {
      href = `/${firstUnread.path}`
      label = `Continue Part ${firstUnread.partNumber}`
    } else {
      href = `/${parts[0].path}`
      label = 'Revisit Part 1'
    }
  }

  return (
    <Link
      href={href}
      className="inline-flex min-h-[38px] items-center gap-1 rounded-md bg-primary-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-600 dark:bg-primary-400 dark:text-gray-950 dark:hover:bg-primary-300 sm:min-h-0"
    >
      <span>{label}</span>
      <span aria-hidden="true">&rarr;</span>
    </Link>
  )
}

export function SeriesBannerProgressBar({
  partNumber,
  totalParts,
  allPartSlugs,
}: {
  partNumber: number
  totalParts: number
  allPartSlugs: string[]
}) {
  const { readSlugs, hydrated } = useSeriesProgress()
  const completedCount = hydrated ? allPartSlugs.filter((s) => readSlugs.has(s)).length : 0
  const useReadProgress = completedCount > 0
  const pct = useReadProgress
    ? Math.round((completedCount / allPartSlugs.length) * 100)
    : Math.round((partNumber / totalParts) * 100)

  return (
    <div
      aria-hidden="true"
      className="h-1.5 w-full overflow-hidden rounded-full bg-primary-500/15 dark:bg-primary-400/15"
    >
      <div
        className={`h-full rounded-full transition-all ${
          useReadProgress
            ? 'bg-emerald-600 dark:bg-emerald-400'
            : 'bg-primary-500 dark:bg-primary-400'
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export function SeriesCardProgress({ postSlugs }: { postSlugs: string[] }) {
  const { readSlugs, hydrated } = useSeriesProgress()
  if (!hydrated) return null

  const completed = postSlugs.filter((slug) => readSlugs.has(slug)).length
  if (completed === 0) return null

  const pct = Math.round((completed / postSlugs.length) * 100)
  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between font-mono text-[11px] font-medium text-primary-700 dark:text-primary-300">
        <span>
          {completed === postSlugs.length
            ? 'Series completed'
            : `${completed} of ${postSlugs.length} read`}
        </span>
        <span>{pct}%</span>
      </div>
      <div
        aria-hidden="true"
        className="h-1 w-full overflow-hidden rounded-full bg-emerald-500/15 dark:bg-emerald-400/15"
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function SeriesReadToggle({
  currentSlug,
  allPartSlugs,
  nextPost,
}: {
  currentSlug: string
  allPartSlugs: string[]
  nextPost?: { path: string; title: string; partNumber: number }
}) {
  const { readSlugs, hydrated, toggleRead } = useSeriesProgress()
  const isRead = hydrated && readSlugs.has(currentSlug)
  const completedCount = hydrated ? allPartSlugs.filter((s) => readSlugs.has(s)).length : 0
  const isComplete = completedCount === allPartSlugs.length

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        aria-pressed={isRead}
        onClick={() => toggleRead(currentSlug)}
        className={`inline-flex min-h-[38px] touch-manipulation items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition sm:min-h-0 ${
          isRead
            ? 'border-emerald-600/40 bg-emerald-500/15 text-emerald-800 hover:bg-emerald-500/20 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-300'
            : 'border-primary-500/35 bg-white/80 text-gray-800 hover:border-primary-500/60 hover:text-primary-700 dark:border-primary-400/30 dark:bg-gray-900/60 dark:text-gray-200 dark:hover:border-primary-400/60 dark:hover:text-primary-300'
        }`}
      >
        <svg
          className="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {isRead ? <path d="m5 12 5 5L20 7" /> : <circle cx="12" cy="12" r="9" />}
        </svg>
        <span>{isRead ? 'Read' : 'Mark as read'}</span>
      </button>
      {hydrated && isRead ? (
        <p
          aria-live="polite"
          className="text-xs font-medium text-emerald-800 dark:text-emerald-300"
        >
          {isComplete ? (
            'Series complete — nicely done!'
          ) : nextPost ? (
            <>
              Nice — {completedCount}/{allPartSlugs.length} done.{' '}
              <Link
                href={`/${nextPost.path}`}
                className="font-semibold underline decoration-emerald-600/50 underline-offset-2 hover:text-emerald-900 dark:decoration-emerald-400/50 dark:hover:text-emerald-200"
              >
                Ready for Part {nextPost.partNumber}? &rarr;
              </Link>
            </>
          ) : (
            `${completedCount}/${allPartSlugs.length} done`
          )}
        </p>
      ) : (
        hydrated &&
        completedCount > 0 && (
          <span className="font-mono text-[11px] font-medium text-primary-700 dark:text-primary-300">
            {completedCount}/{allPartSlugs.length} done
          </span>
        )
      )}
    </div>
  )
}

export function SeriesJumpOutline({
  currentSlug,
  parts,
}: {
  currentSlug: string
  parts: Array<{ slug: string; path: string; title: string; partNumber: number }>
}) {
  const { readSlugs, hydrated } = useSeriesProgress()
  const completedCount = hydrated ? parts.filter((p) => readSlugs.has(p.slug)).length : 0

  return (
    <details className="group border-t border-primary-500/20 pt-2.5 dark:border-primary-400/20">
      <summary className="flex cursor-pointer select-none list-none items-center justify-between gap-2 text-xs font-semibold text-primary-800 hover:text-primary-600 dark:text-primary-200 dark:hover:text-primary-300 [&::-webkit-details-marker]:hidden">
        <span>
          Jump to any part ({parts.length} total
          {hydrated && completedCount > 0 ? ` · ${completedCount} read` : ''})
        </span>
        <svg
          className="h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-180"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <ol className="mt-2.5 space-y-1">
        {parts.map((part) => {
          const isCurrent = part.slug === currentSlug
          const isRead = hydrated && readSlugs.has(part.slug)
          return (
            <li key={part.slug}>
              <Link
                href={`/${part.path}`}
                aria-current={isCurrent ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${
                  isCurrent
                    ? 'bg-primary-500/15 font-semibold text-primary-800 dark:bg-primary-400/20 dark:text-primary-200'
                    : 'text-gray-700 hover:bg-white/70 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-900/50 dark:hover:text-primary-400'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                    isRead
                      ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-gray-950'
                      : isCurrent
                        ? 'bg-primary-500 text-white dark:bg-primary-400 dark:text-gray-950'
                        : 'bg-white/90 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {isRead ? '✓' : part.partNumber}
                </span>
                <span className="min-w-0 truncate">{part.title}</span>
                {isCurrent && (
                  <span className="ml-auto shrink-0 font-mono text-[10px] font-semibold uppercase text-primary-700 dark:text-primary-300">
                    Current
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ol>
    </details>
  )
}

export function SeriesOutlineProgress({ items }: { items: SeriesOutlineItem[] }) {
  const { readSlugs, hydrated, toggleRead, clearSeries } = useSeriesProgress()
  const postSlugs = items.map((item) => item.slug)
  const completedCount = hydrated ? postSlugs.filter((s) => readSlugs.has(s)).length : 0
  const pct = postSlugs.length > 0 ? Math.round((completedCount / postSlugs.length) * 100) : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-600 dark:text-gray-400">
          Recommended reading order
        </h2>
        {hydrated && completedCount > 0 && (
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono font-medium text-primary-700 dark:text-primary-300">
              {completedCount}/{postSlugs.length} read ({pct}%)
            </span>
            <button
              type="button"
              onClick={() => clearSeries(postSlugs)}
              className="font-medium text-gray-500 underline-offset-2 hover:text-gray-800 hover:underline dark:text-gray-400 dark:hover:text-gray-200"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {hydrated && completedCount > 0 && (
        <div
          aria-hidden="true"
          className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <ol className="ml-2 space-y-4 pl-5 sm:pl-7">
        {items.map((post, idx) => {
          const isRead = hydrated && readSlugs.has(post.slug)
          const isLast = idx === items.length - 1
          return (
            <li key={post.slug} className="relative">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] bottom-[-2rem] top-7 w-0.5 bg-gray-200 dark:bg-gray-800 sm:-left-[30px]"
                />
              )}
              <span
                aria-hidden="true"
                className={`absolute -left-[33px] top-4 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#faf9f6] font-mono text-[11px] font-bold transition dark:border-[#141210] sm:-left-[41px] ${
                  isRead
                    ? 'bg-emerald-700 text-white dark:bg-emerald-400 dark:text-gray-950'
                    : 'bg-primary-500 text-white dark:bg-primary-400 dark:text-gray-950'
                }`}
              >
                {isRead ? '✓' : idx + 1}
              </span>
              <article className="group relative rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-4 transition hover:border-amber-500/40 active:bg-[#f6f3ec] has-[.stretched-link:focus-visible]:ring-2 has-[.stretched-link:focus-visible]:ring-primary-500/70 dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-amber-400/40 dark:active:bg-gray-900 dark:has-[.stretched-link:focus-visible]:ring-primary-400/70 sm:p-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                      <span className="font-mono font-semibold text-primary-700 dark:text-primary-300">
                        Part {idx + 1} of {items.length}
                      </span>
                      <span aria-hidden="true">&middot;</span>
                      <time dateTime={post.dateIso}>{post.dateLabel}</time>
                      {post.readingTimeText && (
                        <>
                          <span aria-hidden="true">&middot;</span>
                          <span>{post.readingTimeText}</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-pressed={isRead}
                      aria-label={
                        isRead ? `Mark "${post.title}" as unread` : `Mark "${post.title}" as read`
                      }
                      onClick={() => toggleRead(post.slug)}
                      className={`relative z-10 inline-flex min-h-[30px] touch-manipulation items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium transition sm:min-h-0 ${
                        isRead
                          ? 'border-emerald-600/35 bg-emerald-500/15 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/15 dark:text-emerald-300'
                          : 'border-gray-200 bg-white/80 text-gray-600 hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-300'
                      }`}
                    >
                      {isRead ? 'Read ✓' : 'Mark read'}
                    </button>
                  </div>
                  <h3 className="font-display text-lg font-bold leading-snug tracking-tight sm:text-xl">
                    <Link
                      href={`/${post.path}`}
                      className="stretched-link text-gray-900 after:absolute after:inset-0 focus-visible:outline-none group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  {post.summary && (
                    <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                      {post.summary}
                    </p>
                  )}
                  <div className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-primary-600 dark:text-primary-400">
                    <span>{isRead ? `Re-read Part ${idx + 1}` : `Read Part ${idx + 1}`}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-1"
                    >
                      &rarr;
                    </span>
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
