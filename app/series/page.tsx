import { posts as allPosts } from '#site/content'
import Link from '@/components/Link'
import SeriesHub, { HydratedSeries } from '@/components/SeriesHub'
import { formatTag } from '@/components/Tag'
import { SERIES } from '@/data/series'
import { genPageMetadata } from 'app/seo'
import tagData from 'app/tag-data.json'

export const metadata = genPageMetadata({
  title: 'Learning Series',
  description:
    'Curated reading paths across Docker, Kubernetes, web networking, TLS security, distributed systems, Linux, Terraform, and Python.',
  canonical: '/series',
})

export default function SeriesPage() {
  const publishedBySlug = new Map(
    allPosts.filter((post) => post.draft !== true).map((post) => [post.slug, post])
  )

  const hydrated: HydratedSeries[] = SERIES.map((meta) => {
    const posts = meta.postSlugs.flatMap((slug) => {
      const post = publishedBySlug.get(slug)
      if (!post) return []
      const minutes =
        typeof post.readingTime?.minutes === 'number'
          ? Math.max(1, Math.ceil(post.readingTime.minutes))
          : 0
      return [
        {
          slug: post.slug,
          path: post.path,
          title: post.title,
          readingMinutes: minutes,
          readingTimeText: post.readingTime?.text,
        },
      ]
    })
    const totalMinutes = posts.reduce((sum, p) => sum + (p.readingMinutes ?? 0), 0)
    return { meta, posts, totalMinutes }
  }).filter((item) => item.posts.length > 0)

  const tagCounts = tagData as Record<string, number>
  const topTopics = Object.keys(tagCounts)
    .filter((t) => tagCounts[t] >= 2)
    .sort((a, b) => tagCounts[b] - tagCounts[a] || formatTag(a).localeCompare(formatTag(b)))
    .map((slug) => ({ slug, label: formatTag(slug), count: tagCounts[slug] }))

  const totalArticles = new Set(hydrated.flatMap((item) => item.posts.map((p) => p.slug))).size

  return (
    <div className="space-y-8 pb-12 pt-6">
      <div className="space-y-3 border-b border-gray-200 pb-6 dark:border-gray-800">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl md:text-5xl">
            Learning Series
          </h1>
          <span className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-0.5 font-mono text-xs font-medium text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            {hydrated.length} paths &middot; {totalArticles} articles
          </span>
          <Link
            href="/feed.xml"
            aria-label="All articles RSS feed"
            className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-0.5 font-mono text-xs font-medium text-gray-600 transition-colors hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:text-gray-400 dark:hover:border-primary-400/50 dark:hover:text-primary-400"
          >
            RSS
          </Link>
        </div>
        <p className="max-w-3xl text-base leading-relaxed text-gray-600 dark:text-gray-300 sm:text-lg">
          Structured, step-by-step reading tracks that take you from fundamentals to production
          trade-offs across containers, networking, security, and systems engineering.
        </p>
      </div>

      <SeriesHub items={hydrated} topTopics={topTopics} />
    </div>
  )
}
