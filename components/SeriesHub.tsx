'use client'

import { useMemo, useState } from 'react'
import Link from '@/components/Link'
import { SeriesCardProgress } from '@/components/SeriesProgress'
import { formatTag } from '@/components/Tag'
import type { SeriesCategory, SeriesMeta } from '@/data/series'

export interface SeriesPostPreview {
  slug: string
  path: string
  title: string
  readingMinutes?: number
  readingTimeText?: string
}

export interface HydratedSeries {
  meta: SeriesMeta
  posts: SeriesPostPreview[]
  totalMinutes: number
}

interface SeriesHubProps {
  items: HydratedSeries[]
  topTopics: Array<{ slug: string; label: string; count: number }>
}

const ALL_CATEGORY = 'All' as const

export default function SeriesHub({ items, topTopics }: SeriesHubProps) {
  const [activeCategory, setActiveCategory] = useState<typeof ALL_CATEGORY | SeriesCategory>(
    ALL_CATEGORY
  )

  const categories = useMemo(() => {
    const counts = new Map<SeriesCategory, number>()
    for (const item of items) {
      counts.set(item.meta.category, (counts.get(item.meta.category) ?? 0) + 1)
    }
    return Array.from(counts.entries())
  }, [items])

  const filtered = useMemo(
    () =>
      activeCategory === ALL_CATEGORY
        ? items
        : items.filter((item) => item.meta.category === activeCategory),
    [activeCategory, items]
  )

  return (
    <div className="space-y-8">
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:gap-2 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0">
        <button
          type="button"
          onClick={() => setActiveCategory(ALL_CATEGORY)}
          aria-pressed={activeCategory === ALL_CATEGORY}
          className={`inline-flex min-h-[40px] shrink-0 touch-manipulation items-center rounded-md border px-3 py-1.5 text-xs font-medium transition sm:min-h-0 ${
            activeCategory === ALL_CATEGORY
              ? 'border-primary-500 bg-primary-500/15 text-primary-700 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
              : 'border-gray-200 bg-white text-gray-700 hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-300'
          }`}
        >
          All ({items.length})
        </button>
        {categories.map(([cat, count]) => {
          const active = activeCategory === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={active}
              className={`inline-flex min-h-[40px] shrink-0 touch-manipulation items-center rounded-md border px-3 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                active
                  ? 'border-primary-500 bg-primary-500/15 text-primary-700 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-300'
              }`}
            >
              {cat} ({count})
            </button>
          )
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map(({ meta, posts, totalMinutes }) => (
          <article
            key={meta.slug}
            className="group relative flex flex-col justify-between rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-5 transition hover:border-primary-500/45 hover:bg-[#f6f3ec] has-[.stretched-link:focus-visible]:ring-2 has-[.stretched-link:focus-visible]:ring-primary-500/70 dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-primary-400/45 dark:hover:bg-gray-900 dark:has-[.stretched-link:focus-visible]:ring-primary-400/70 sm:p-6"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2 text-[11px] font-medium">
                <span className="font-mono leading-snug text-primary-700 dark:text-primary-300">
                  {meta.category}
                </span>
                <span className="shrink-0 whitespace-nowrap rounded border border-gray-200 bg-white/80 px-2 py-0.5 font-mono text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
                  {meta.level}
                </span>
              </div>

              <h2 className="font-display text-xl font-extrabold leading-snug tracking-tight text-gray-900 dark:text-gray-100">
                <Link
                  href={`/series/${meta.slug}`}
                  className="stretched-link after:absolute after:inset-0 focus-visible:outline-none group-hover:text-primary-600 dark:group-hover:text-primary-400"
                >
                  {meta.title}
                </Link>
              </h2>

              <p className="line-clamp-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {meta.description}
              </p>

              <SeriesCardProgress postSlugs={posts.map((p) => p.slug)} />
            </div>

            <div className="mt-5 flex flex-col gap-2.5 border-t border-gray-200/70 pt-3 dark:border-gray-800/80">
              <div className="relative z-10 flex flex-wrap items-center gap-1.5">
                {meta.tags.slice(0, 3).map((tag) => (
                  <Link
                    key={tag}
                    href={`/tags/${tag}`}
                    className="rounded bg-white/80 px-2 py-0.5 font-mono text-[11px] font-medium text-gray-600 transition hover:text-primary-600 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:text-primary-400"
                  >
                    {formatTag(tag)}
                  </Link>
                ))}
              </div>
              <div className="flex items-center justify-between whitespace-nowrap text-xs font-medium text-gray-600 dark:text-gray-400">
                <span>
                  {posts.length} {posts.length === 1 ? 'part' : 'parts'}
                  {totalMinutes > 0 ? ` · ~${totalMinutes} min` : ''}
                </span>
                <span
                  aria-hidden="true"
                  className="text-primary-600 transition-transform group-hover:translate-x-1 dark:text-primary-400"
                >
                  Open series &rarr;
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {topTopics.length > 0 && (
        <section className="border-t border-gray-200 pt-8 dark:border-gray-800">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">
                Browse by related topic
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Prefer exploring freely? Jump into articles grouped by topic tag.
              </p>
            </div>
            <Link
              href="/tags"
              className="text-xs font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
            >
              All tags &rarr;
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {topTopics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/tags/${topic.slug}`}
                className="inline-flex min-h-[38px] items-center rounded-md border border-gray-200 bg-white/80 px-3 py-1 font-mono text-xs font-medium text-gray-700 transition hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-400 sm:min-h-0"
              >
                {topic.label} &middot; {topic.count}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
