import Link from '@/components/Link'
import { formatTag } from '@/components/Tag'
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
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1 font-mono text-xs font-medium text-gray-600 transition-colors hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:text-gray-400 dark:hover:border-primary-400/50 dark:hover:text-primary-400"
        >
          RSS feed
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
            <summary className="cursor-pointer select-none text-base font-semibold text-gray-700 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400">
              More tags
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
      </div>
    </div>
  )
}
