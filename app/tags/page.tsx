import Link from '@/components/Link'
import { formatTag } from '@/components/Tag'
import { SERIES } from '@/data/series'
import { slug } from 'github-slugger'
import tagData from 'app/tag-data.json'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Tags',
  description:
    'Browse engineering articles by topic: Kubernetes, Docker, Linux, Terraform, networking, security, and system design.',
  canonical: '/tags',
})

export default async function Page() {
  const tagCounts = tagData as Record<string, number>
  const sortedTags = Object.keys(tagCounts).sort(
    (a, b) => tagCounts[b] - tagCounts[a] || formatTag(a).localeCompare(formatTag(b))
  )
  const topicTags = sortedTags.filter((t) => tagCounts[t] >= 2)
  const singleTags = sortedTags.filter((t) => tagCounts[t] === 1)

  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-8 pt-6">
        <h1 className="font-display text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-5xl md:leading-[1.15]">
          Tags
        </h1>
        <Link
          href="/feed.xml"
          aria-label="All articles RSS feed"
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1 font-mono text-xs font-medium text-gray-600 transition-colors hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:text-gray-400 dark:hover:border-primary-400/50 dark:hover:text-primary-400"
        >
          RSS
        </Link>
      </div>

      <div className="space-y-10 py-8">
        {sortedTags.length === 0 && <p>No tags found.</p>}

        {topicTags.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Topics
            </h2>
            <div className="flex flex-wrap gap-3">
              {topicTags.map((t) => (
                <Link
                  key={t}
                  href={`/tags/${slug(t)}`}
                  className="rounded-md border border-gray-200 bg-gray-50/70 px-3 py-1 font-mono text-xs font-medium text-gray-700 transition-colors hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-400"
                  aria-label={`View posts tagged ${formatTag(t)}`}
                >
                  {`${formatTag(t)} · ${tagCounts[t]}`}
                </Link>
              ))}
            </div>
          </section>
        )}

        {singleTags.length > 0 && (
          <details className="group">
            <summary className="flex w-fit cursor-pointer select-none list-none items-center gap-2 text-base font-semibold text-gray-700 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400 [&::-webkit-details-marker]:hidden">
              <span>More tags</span>
              <span className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
                {singleTags.length}
              </span>
              <svg
                className="h-4 w-4 shrink-0 text-gray-500 transition-transform duration-150 group-open:rotate-180 dark:text-gray-400"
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
            <div className="mt-4 flex flex-wrap gap-3">
              {singleTags.map((t) => (
                <Link
                  key={t}
                  href={`/tags/${slug(t)}`}
                  className="rounded-md border border-gray-200 bg-gray-50/70 px-3 py-1 font-mono text-xs font-medium text-gray-700 transition-colors hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-400"
                  aria-label={`View posts tagged ${formatTag(t)}`}
                >
                  {`${formatTag(t)} · ${tagCounts[t]}`}
                </Link>
              ))}
            </div>
          </details>
        )}

        <section className="space-y-4 border-t border-gray-200 pt-8 dark:border-gray-800">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Learning Series
            </h2>
            <Link
              href="/series"
              className="text-xs font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
            >
              View all ({SERIES.length}) &rarr;
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {SERIES.slice(0, 4).map((series) => (
              <Link
                key={series.slug}
                href={`/series/${series.slug}`}
                className="group rounded-xl border border-gray-200 bg-[#f6f3ec]/60 p-4 transition hover:border-primary-500/45 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-primary-400/45"
              >
                <div className="font-mono text-[11px] font-medium text-primary-600 dark:text-primary-400">
                  {series.category} &middot; {series.postSlugs.length} parts
                </div>
                <div className="mt-1 font-display text-base font-bold text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
                  {series.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
