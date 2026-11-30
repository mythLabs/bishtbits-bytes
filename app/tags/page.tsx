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
      <div className="space-y-2 pb-8 pt-6 md:space-y-5">
        <h1 className="font-display text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-5xl md:leading-[1.15]">
          Tags
        </h1>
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
                  className="rounded-full bg-primary-500/10 px-3 py-1 text-sm font-medium text-primary-600 hover:bg-primary-500/20 dark:text-primary-400"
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
                  className="rounded-full bg-primary-500/10 px-3 py-1 text-sm font-medium text-primary-600 hover:bg-primary-500/20 dark:text-primary-400"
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
