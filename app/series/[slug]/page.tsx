import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { posts as allPosts } from '#site/content'
import CopyLinkButton from '@/components/CopyLinkButton'
import Link from '@/components/Link'
import { SeriesOutlineProgress, SeriesStartCta } from '@/components/SeriesProgress'
import Tag, { formatTag } from '@/components/Tag'
import { SERIES, getRelatedSeries, getSeriesBySlug } from '@/data/series'
import siteMetadata from '@/data/siteMetadata'
import { formatDate } from '@/lib/content'
import { DEFAULT_RSS_ALTERNATES, genPageMetadata, serializeJsonLd } from 'app/seo'

export const dynamicParams = false

export async function generateStaticParams() {
  return SERIES.map((item) => ({ slug: item.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata | undefined> {
  const { slug } = await params
  const series = getSeriesBySlug(slug)
  if (!series) return undefined

  return genPageMetadata({
    title: series.title,
    description: series.description,
    image: `/api/og?series=${series.slug}`,
    canonical: `/series/${series.slug}`,
    alternates: {
      canonical: `/series/${series.slug}`,
      types: {
        'application/rss+xml': [
          ...DEFAULT_RSS_ALTERNATES['application/rss+xml'],
          {
            url: `${siteMetadata.siteUrl}/series/${series.slug}/feed.xml`,
            title: `${series.title} | ${siteMetadata.title}`,
          },
        ],
      },
    },
  })
}

export default async function SeriesDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const currentIndex = SERIES.findIndex((item) => item.slug === slug)
  const series = currentIndex >= 0 ? SERIES[currentIndex] : undefined
  if (!series) {
    notFound()
  }

  const publishedBySlug = new Map(
    allPosts.filter((post) => post.draft !== true).map((post) => [post.slug, post])
  )

  const orderedPosts = series.postSlugs.flatMap((postSlug) => {
    const post = publishedBySlug.get(postSlug)
    return post ? [post] : []
  })

  if (orderedPosts.length === 0) {
    notFound()
  }

  const totalMinutes = orderedPosts.reduce((sum, post) => {
    const mins =
      typeof post.readingTime?.minutes === 'number'
        ? Math.max(1, Math.ceil(post.readingTime.minutes))
        : 0
    return sum + mins
  }, 0)

  const relatedSeries = getRelatedSeries(series)
  const relatedSlugSet = new Set(relatedSeries.map((item) => item.slug))
  const otherSeries = SERIES.filter(
    (item) => item.slug !== series.slug && !relatedSlugSet.has(item.slug)
  )
  const prevSeries =
    otherSeries[(currentIndex - 1 + otherSeries.length) % otherSeries.length] ??
    SERIES[(currentIndex - 1 + SERIES.length) % SERIES.length]
  const nextSeries =
    otherSeries.find((item) => item.slug !== prevSeries.slug) ??
    SERIES[(currentIndex + 1) % SERIES.length]

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteMetadata.siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Learning Series',
        item: `${siteMetadata.siteUrl}/series`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: series.title,
        item: `${siteMetadata.siteUrl}/series/${series.slug}`,
      },
    ],
  }

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: series.title,
    description: series.description,
    numberOfItems: orderedPosts.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: orderedPosts.map((post, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: post.title,
      url: `${siteMetadata.siteUrl}/${post.path}`,
    })),
  }

  const outlineItems = orderedPosts.map((post) => ({
    slug: post.slug,
    path: post.path,
    title: post.title,
    dateIso: post.date,
    dateLabel: formatDate(post.date, siteMetadata.locale),
    summary: post.summary,
    readingTimeText: post.readingTime?.text,
  }))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd([breadcrumbJsonLd, itemListJsonLd]) }}
      />
      <div className="space-y-8 pb-12 pt-6">
        <div className="space-y-4 border-b border-gray-200 pb-6 dark:border-gray-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium">
              <Link
                href="/series"
                className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
              >
                &larr; Learning Series
              </Link>
              <span aria-hidden="true" className="text-gray-400 dark:text-gray-600">
                /
              </span>
              <span className="text-gray-600 dark:text-gray-400">{series.category}</span>
            </nav>
            <CopyLinkButton />
          </div>

          <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl md:text-4xl">
            {series.title}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {series.description}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
            <span className="rounded-md border border-gray-200 bg-white/80 px-2.5 py-1 font-mono text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
              {series.level}
            </span>
            <span className="rounded-md border border-gray-200 bg-white/80 px-2.5 py-1 font-mono text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
              {orderedPosts.length} {orderedPosts.length === 1 ? 'part' : 'parts'}
              {totalMinutes > 0 ? ` · ~${totalMinutes} min total` : ''}
            </span>
            <SeriesStartCta
              parts={orderedPosts.map((post, idx) => ({
                slug: post.slug,
                path: post.path,
                partNumber: idx + 1,
              }))}
            />
            <Link
              href={`/series/${series.slug}/feed.xml`}
              aria-label={`${series.title} RSS feed`}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 font-mono text-xs font-medium text-gray-600 transition-colors hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:text-gray-400 dark:hover:border-primary-400/50 dark:hover:text-primary-400 sm:min-h-0"
            >
              RSS
            </Link>
          </div>

          {series.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Related topics:
              </span>
              {series.tags.map((tag) => (
                <Tag key={tag} text={tag} />
              ))}
            </div>
          )}
        </div>

        <section aria-label="Reading order">
          <SeriesOutlineProgress items={outlineItems} />
        </section>

        {relatedSeries.length > 0 && (
          <section
            aria-label="Related learning series"
            className="border-t border-gray-200 pt-8 dark:border-gray-800"
          >
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-600 dark:text-gray-400">
              Continue to a related series
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedSeries.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/series/${rel.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-gray-200 bg-white/80 p-4 transition hover:border-primary-500/45 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-primary-400/45"
                >
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] font-medium text-primary-600 dark:text-primary-400">
                      {rel.category} &middot; {rel.postSlugs.length} parts
                    </div>
                    <div className="font-display text-base font-bold leading-snug text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
                      {rel.title}
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                      {rel.description}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rel.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                      >
                        {formatTag(tag)}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <nav aria-label="More learning series" className="grid gap-3 pt-1 sm:grid-cols-2">
          <Link
            href={`/series/${prevSeries.slug}`}
            className="group min-w-0 touch-manipulation rounded-xl border border-gray-200 bg-white p-4 transition hover:border-primary-500/45 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-primary-400/45"
          >
            <div className="font-mono text-[11px] font-medium text-gray-500 dark:text-gray-400">
              &larr; Previous series
            </div>
            <div className="mt-1 truncate font-display text-sm font-bold text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
              {prevSeries.title}
            </div>
          </Link>
          <Link
            href={`/series/${nextSeries.slug}`}
            className="group min-w-0 touch-manipulation rounded-xl border border-gray-200 bg-white p-4 text-left transition hover:border-primary-500/45 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-primary-400/45 sm:text-right"
          >
            <div className="font-mono text-[11px] font-medium text-gray-500 dark:text-gray-400">
              Next series &rarr;
            </div>
            <div className="mt-1 truncate font-display text-sm font-bold text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
              {nextSeries.title}
            </div>
          </Link>
        </nav>
      </div>
    </>
  )
}
