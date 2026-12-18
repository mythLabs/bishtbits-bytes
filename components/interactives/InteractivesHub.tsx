'use client'

import { useState } from 'react'
import Link from '@/components/Link'
import { INTERACTIVES, InteractiveCategory } from '@/data/interactives'

const CATEGORIES: Array<'All' | InteractiveCategory> = [
  'All',
  'Networking & Edge',
  'Security & TLS',
  'Containers & Data',
  'Git & Linux',
]

function getCategoryStyle(category: InteractiveCategory): string {
  if (category === 'Networking & Edge') {
    return 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/15 dark:text-sky-300'
  }
  if (category === 'Security & TLS') {
    return 'border-amber-500/30 bg-amber-500/15 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300'
  }
  if (category === 'Git & Linux') {
    return 'border-purple-500/30 bg-purple-500/10 text-purple-700 dark:border-purple-400/30 dark:bg-purple-400/15 dark:text-purple-300'
  }
  return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300'
}

export default function InteractivesHub() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | InteractiveCategory>('All')

  const visibleInteractives =
    selectedCategory === 'All'
      ? INTERACTIVES
      : INTERACTIVES.filter((item) => item.category === selectedCategory)

  return (
    <div className="space-y-6 pt-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category
          const count =
            category === 'All'
              ? INTERACTIVES.length
              : INTERACTIVES.filter((item) => item.category === category).length
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(category)}
              className={`inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition sm:min-h-0 ${
                active
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300 dark:hover:border-gray-700'
              }`}
            >
              <span>{category}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-75">({count})</span>
            </button>
          )
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {visibleInteractives.map((item) => (
          <article
            key={item.slug}
            className="group relative flex min-w-0 flex-col justify-between rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-5 transition hover:border-primary-500/40 active:bg-[#f6f3ec] has-[.stretched-link:focus-visible]:ring-2 has-[.stretched-link:focus-visible]:ring-primary-500/70 dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-primary-400/40 dark:active:bg-gray-900 dark:has-[.stretched-link:focus-visible]:ring-primary-400/70 sm:p-6"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryStyle(item.category)}`}
                >
                  {item.category}
                </span>
              </div>

              <h2 className="font-display text-xl font-bold leading-snug tracking-tight sm:text-2xl">
                <Link
                  href={`/interactives/${item.slug}`}
                  className="stretched-link text-gray-900 after:absolute after:inset-0 focus-visible:outline-none group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400"
                >
                  {item.title}
                </Link>
              </h2>

              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {item.description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.highlights.map((highlight) => (
                  <span
                    key={highlight}
                    className="rounded bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-medium text-gray-700 dark:bg-gray-800/80 dark:text-gray-300"
                  >
                    {highlight}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200/80 pt-3.5 dark:border-gray-800">
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary-500 dark:text-primary-400">
                <span>Open interactive</span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  &rarr;
                </span>
              </span>

              <Link
                href={`/blog/${item.articleSlug}`}
                className="relative z-10 inline-flex min-h-[36px] touch-manipulation items-center text-xs font-medium text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-300 sm:min-h-0"
              >
                Read guide &nearr;
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
