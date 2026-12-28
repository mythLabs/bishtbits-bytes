import { ReactNode } from 'react'
import { CoreContent, formatDate, hasUpdatedDate } from '@/lib/content'
import type { RelatedPostSummary } from '@/lib/related'
import type { Post } from '#site/content'
import TOCInline from '@/components/TOCInline'
import Link from '@/components/Link'
import PageTitle from '@/components/PageTitle'
import Tag, { formatTag } from '@/components/Tag'
import SeriesBadge from '@/components/SeriesBadge'
import {
  SeriesBannerProgressBar,
  SeriesJumpOutline,
  SeriesReadToggle,
} from '@/components/SeriesProgress'
import siteMetadata from '@/data/siteMetadata'
import type { PostSeriesMembership } from '@/data/series'
import ScrollTopAndComment from '@/components/ScrollTopAndComment'
import ReadingProgress from '@/components/ReadingProgress'
import ReadingTimeLeft from '@/components/ReadingTimeLeft'
import TableOfContents, { TocItem } from '@/components/TableOfContents'
import CopyLinkButton from '@/components/CopyLinkButton'
import ReaderControls from '@/components/ReaderControls'

const editUrl = (path) => `${siteMetadata.siteRepo}/blob/master/data/${path}`

const POST_DATE_OPTIONS: Intl.DateTimeFormatOptions = { weekday: 'long' }

interface PostLink {
  path: string
  title: string
  summary?: string
  tags?: string[]
  readingTime?: { text?: string }
}

interface SeriesPostLink extends PostLink {
  partNumber: number
}

export interface SeriesNavContext {
  membership: PostSeriesMembership
  prevPost?: SeriesPostLink
  nextPost?: SeriesPostLink
  followingPost?: SeriesPostLink
  allParts: Array<{ slug: string; path: string; title: string; partNumber: number }>
  relatedSeries?: {
    slug: string
    title: string
    category: string
    description: string
    partCount: number
  }
}

interface LayoutProps {
  content: CoreContent<Post>
  next?: PostLink
  prev?: PostLink
  related?: RelatedPostSummary[]
  seriesContext?: SeriesNavContext
  children: ReactNode
}

export default function PostLayout({
  content,
  next,
  prev,
  related,
  seriesContext,
  children,
}: LayoutProps) {
  const { filePath, path, date, lastmod, title, tags, readingTime, toc } = content
  const basePath = path.split('/')[0]
  const tocItems: TocItem[] = Array.isArray(toc) ? (toc as unknown as TocItem[]) : []
  const showLastMod = hasUpdatedDate(date, lastmod)
  const totalMinutes =
    typeof readingTime?.minutes === 'number' ? Math.max(1, Math.ceil(readingTime.minutes)) : 0

  return (
    <>
      <ReadingProgress />
      <ScrollTopAndComment tocItems={tocItems} />
      <article>
        <div className="reader-shell xl:divide-y xl:divide-gray-200 xl:dark:divide-gray-700">
          <header className="pt-6 xl:pb-6">
            <div className="space-y-1 text-center">
              <dl className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-medium leading-6 text-gray-600 dark:text-gray-400 sm:text-base">
                <div>
                  <dt className="sr-only">Published on</dt>
                  <dd>
                    <time dateTime={date}>
                      {formatDate(date, siteMetadata.locale, POST_DATE_OPTIONS)}
                    </time>
                  </dd>
                </div>
                {readingTime?.text && (
                  <div className="inline-flex items-center gap-x-2 whitespace-nowrap">
                    <span aria-hidden="true">&middot;</span>
                    <span>{readingTime.text}</span>
                  </div>
                )}
                {showLastMod && (
                  <div className="inline-flex items-center gap-x-2 whitespace-nowrap">
                    <span aria-hidden="true">&middot;</span>
                    <span>
                      Updated{' '}
                      <time dateTime={lastmod}>
                        {formatDate(lastmod as string, siteMetadata.locale, POST_DATE_OPTIONS)}
                      </time>
                    </span>
                  </div>
                )}
              </dl>
              <div>
                <PageTitle>{title}</PageTitle>
              </div>
              <ReaderControls />
              {seriesContext && (
                <SeriesBadge membership={seriesContext.membership} variant="header" />
              )}
            </div>
          </header>
          <div className="reader-grid divide-y divide-gray-200 pb-8 dark:divide-gray-700 xl:grid xl:grid-cols-4 xl:gap-x-6 xl:divide-y-0">
            <div className="reader-main min-w-0 divide-y divide-gray-200 dark:divide-gray-700 xl:col-span-3 xl:col-start-2 xl:pb-0">
              {tocItems.length >= 3 && (
                <div className="pt-6 xl:hidden print:hidden">
                  <details className="group rounded-lg border border-gray-200 bg-[#f6f3ec]/60 px-4 py-1.5 dark:border-gray-800 dark:bg-gray-900/50">
                    <summary className="flex min-h-[44px] cursor-pointer select-none list-none items-center justify-between gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200 [&::-webkit-details-marker]:hidden">
                      <span>
                        Contents{' '}
                        <span className="font-mono text-xs font-normal text-gray-500 dark:text-gray-400">
                          &middot; {tocItems.length} sections
                        </span>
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
                    <div className="mt-2 border-t border-gray-200/80 pb-2 pt-2 dark:border-gray-800">
                      <TOCInline
                        toc={tocItems}
                        ulClassName="space-y-0.5 text-sm text-gray-600 dark:text-gray-400 [&_a]:block [&_a]:py-1.5 [&_a:hover]:text-primary-600 dark:[&_a:hover]:text-primary-400 [&_ul]:ml-3 [&_ul]:mt-0.5 [&_ul]:space-y-0.5"
                      />
                    </div>
                  </details>
                </div>
              )}
              <div className="reader-prose prose max-w-none !border-t-0 pb-8 pt-6 text-base leading-[1.7] dark:prose-invert md:pt-10 md:text-[1.09375rem] md:leading-[1.75] [&>:first-child]:mt-0 [&>blockquote]:max-w-[68ch] [&>h2]:max-w-[68ch] [&>h3]:max-w-[68ch] [&>h4]:max-w-[68ch] [&>ol]:max-w-[68ch] [&>p]:max-w-[68ch] [&>ul]:max-w-[68ch]">
                {children}
              </div>
              <div className="reader-post-extras space-y-4 py-6 print:hidden">
                {seriesContext && (
                  <div className="space-y-3 rounded-xl border border-primary-500/25 bg-primary-500/10 p-4 dark:border-primary-400/25 dark:bg-primary-400/10 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-0.5">
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-300">
                          Learning Series &middot; Part {seriesContext.membership.partNumber} of{' '}
                          {seriesContext.membership.totalParts}
                        </div>
                        <div className="font-display text-sm font-bold text-gray-900 dark:text-gray-100 sm:text-base">
                          {seriesContext.membership.series.title}
                        </div>
                      </div>
                      <Link
                        href={`/series/${seriesContext.membership.series.slug}`}
                        className="inline-flex min-h-[38px] shrink-0 touch-manipulation items-center justify-center gap-1 rounded-lg bg-primary-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-600 dark:bg-primary-400 dark:text-gray-950 dark:hover:bg-primary-300 sm:min-h-0"
                      >
                        <span>View series</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    </div>
                    <SeriesReadToggle
                      currentSlug={content.slug}
                      allPartSlugs={seriesContext.allParts.map((part) => part.slug)}
                      nextPost={
                        seriesContext.nextPost
                          ? {
                              path: seriesContext.nextPost.path,
                              title: seriesContext.nextPost.title,
                              partNumber: seriesContext.nextPost.partNumber,
                            }
                          : undefined
                      }
                    />
                    <SeriesBannerProgressBar
                      partNumber={seriesContext.membership.partNumber}
                      totalParts={seriesContext.membership.totalParts}
                      allPartSlugs={seriesContext.allParts.map((part) => part.slug)}
                    />
                    {seriesContext.allParts.length > 1 && (
                      <SeriesJumpOutline
                        currentSlug={content.slug}
                        parts={seriesContext.allParts}
                      />
                    )}
                  </div>
                )}
                <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-4 dark:border-gray-800 dark:bg-gray-900/60 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    <p className="font-mono text-[11px] font-medium text-gray-600 dark:text-gray-400">
                      Written by {siteMetadata.author}
                      {showLastMod && (
                        <>
                          {' '}
                          &middot; Updated{' '}
                          <time dateTime={lastmod}>
                            {formatDate(lastmod as string, siteMetadata.locale)}
                          </time>
                        </>
                      )}{' '}
                      &middot;{' '}
                      <Link
                        href="/feed.xml"
                        className="font-semibold text-primary-600 hover:underline dark:text-primary-400"
                      >
                        Follow via RSS
                      </Link>
                    </p>
                    <p>
                      Spotted an edge case or want to chat systems?{' '}
                      <Link
                        href={`mailto:${siteMetadata.email}`}
                        className="font-medium text-primary-600 hover:underline dark:text-primary-400"
                      >
                        Say hi by email
                      </Link>{' '}
                      or open an issue on{' '}
                      <Link
                        href={editUrl(filePath)}
                        className="font-medium text-primary-600 hover:underline dark:text-primary-400"
                      >
                        GitHub
                      </Link>
                      .
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <CopyLinkButton title={title} url={`${siteMetadata.siteUrl}/${path}`} />
                  </div>
                </div>
              </div>
              {(() => {
                type Suggestion = PostLink & {
                  sharedTags?: string[]
                  eyebrow?: string
                  isPrimary?: boolean
                }
                const suggestions: Suggestion[] = []
                const seenPaths = new Set<string>([path])

                const addSuggestion = (item: Suggestion | undefined) => {
                  if (!item?.path || suggestions.length >= 2 || seenPaths.has(item.path)) return
                  seenPaths.add(item.path)
                  suggestions.push(item)
                }

                const hasSeriesNext = Boolean(seriesContext?.nextPost)
                if (seriesContext && hasSeriesNext) {
                  const total = seriesContext.membership.totalParts
                  if (seriesContext.nextPost) {
                    addSuggestion({
                      ...seriesContext.nextPost,
                      eyebrow: `Up next · Part ${seriesContext.nextPost.partNumber} of ${total}`,
                      isPrimary: true,
                    })
                  }
                  if (seriesContext.followingPost) {
                    addSuggestion({
                      ...seriesContext.followingPost,
                      eyebrow: `Then · Part ${seriesContext.followingPost.partNumber} of ${total}`,
                    })
                  }
                }

                if (!hasSeriesNext && seriesContext?.relatedSeries) {
                  addSuggestion({
                    path: `series/${seriesContext.relatedSeries.slug}`,
                    title: seriesContext.relatedSeries.title,
                    summary: seriesContext.relatedSeries.description,
                    eyebrow: `Next series · ${seriesContext.relatedSeries.partCount} parts`,
                    readingTime: { text: 'Explore series' },
                    isPrimary: true,
                  })
                }
                for (const item of related || []) {
                  const firstTag =
                    item.sharedTags && item.sharedTags.length > 0
                      ? item.sharedTags[0]
                      : item.tags?.[0]
                  addSuggestion({
                    ...item,
                    ...(hasSeriesNext
                      ? {
                          eyebrow: firstTag
                            ? `Related read · ${formatTag(firstTag)}`
                            : 'Related read',
                        }
                      : {}),
                  })
                }
                if (seriesContext?.prevPost) {
                  addSuggestion({
                    ...seriesContext.prevPost,
                    eyebrow: `Previous · Part ${seriesContext.prevPost.partNumber} of ${seriesContext.membership.totalParts}`,
                  })
                }
                for (const fallback of [next, prev]) {
                  addSuggestion(fallback)
                }

                if (suggestions.length === 0) return null
                const heading = hasSeriesNext ? 'Continue the series' : 'Continue reading'
                return (
                  <section aria-label={heading} className="reader-post-extras py-8 print:hidden">
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-600 dark:text-gray-400">
                        {heading}
                      </h2>
                      {hasSeriesNext && seriesContext && (
                        <Link
                          href={`/series/${seriesContext.membership.series.slug}`}
                          className="text-xs font-medium text-primary-600 hover:underline dark:text-primary-400"
                        >
                          {seriesContext.membership.series.shortTitle} &rarr;
                        </Link>
                      )}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {suggestions.map((item) => {
                        const badgeTags =
                          item.sharedTags && item.sharedTags.length > 0
                            ? item.sharedTags.slice(0, 2)
                            : (item.tags || []).slice(0, 2)
                        return (
                          <Link
                            key={item.path}
                            href={`/${item.path}`}
                            className={`group flex flex-col justify-between rounded-xl border p-4 transition ${
                              item.isPrimary
                                ? 'border-primary-500/35 bg-primary-500/5 hover:border-primary-500/60 dark:border-primary-400/35 dark:bg-primary-400/5 dark:hover:border-primary-400/60'
                                : 'border-gray-200 bg-[#f6f3ec]/70 hover:border-amber-500/40 dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-amber-400/40'
                            }`}
                          >
                            <div className="space-y-2">
                              {item.eyebrow ? (
                                <div
                                  className={`font-mono text-[11px] font-semibold ${
                                    item.isPrimary
                                      ? 'text-primary-700 dark:text-primary-300'
                                      : 'text-gray-600 dark:text-gray-400'
                                  }`}
                                >
                                  {item.eyebrow}
                                </div>
                              ) : (
                                badgeTags.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {badgeTags.map((tag) => (
                                      <span
                                        key={tag}
                                        className="rounded bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-medium text-gray-700 dark:bg-gray-800/80 dark:text-gray-300"
                                      >
                                        {formatTag(tag)}
                                      </span>
                                    ))}
                                  </div>
                                )
                              )}
                              <div className="font-display font-semibold leading-snug text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
                                {item.title}
                              </div>
                              {item.summary && (
                                <p className="line-clamp-2 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                  {item.summary}
                                </p>
                              )}
                            </div>
                            <span className="mt-3 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                              <span>{item.readingTime?.text || 'Read article'}</span>
                              <span
                                aria-hidden="true"
                                className="transition-transform group-hover:translate-x-1"
                              >
                                &rarr;
                              </span>
                            </span>
                          </Link>
                        )
                      })}
                    </div>
                  </section>
                )
              })()}
            </div>
            <footer className="reader-sidebar xl:col-start-1 xl:row-start-1 print:hidden">
              <div className="relative xl:sticky xl:top-24">
                <div className="toc-scroll-area xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto xl:pb-12 xl:pr-2">
                  <div className="divide-gray-200 text-sm font-medium leading-5 dark:divide-gray-700 xl:divide-y">
                    {tocItems.length >= 3 && (
                      <div className="hidden py-4 xl:block xl:pb-8 xl:pt-10">
                        <div className="mb-3 flex items-baseline justify-between gap-2">
                          <h2 className="text-xs uppercase tracking-wide text-gray-600 dark:text-gray-400">
                            Contents
                          </h2>
                          {totalMinutes > 0 && <ReadingTimeLeft totalMinutes={totalMinutes} />}
                        </div>
                        <TableOfContents items={tocItems} />
                      </div>
                    )}
                    {tags && tags.length > 0 && (
                      <div className="py-4 xl:py-8">
                        <h2 className="text-xs uppercase tracking-wide text-gray-600 dark:text-gray-400">
                          Tags
                        </h2>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {tags.map((tag) => (
                            <Tag key={tag} text={tag} />
                          ))}
                        </div>
                      </div>
                    )}
                    {!seriesContext && (next || prev) && (
                      <div className="flex flex-col gap-6 py-4 sm:flex-row sm:justify-between xl:block xl:space-y-8 xl:py-8">
                        {prev && prev.path && (
                          <div>
                            <h2 className="text-xs uppercase tracking-wide text-gray-600 dark:text-gray-400">
                              Previous Article
                            </h2>
                            <div className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300">
                              <Link href={`/${prev.path}`}>{prev.title}</Link>
                            </div>
                          </div>
                        )}
                        {next && next.path && (
                          <div>
                            <h2 className="text-xs uppercase tracking-wide text-gray-600 dark:text-gray-400">
                              Next Article
                            </h2>
                            <div className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300">
                              <Link href={`/${next.path}`}>{next.title}</Link>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    {related && related.length > 0 && (
                      <div className="py-4 xl:py-8">
                        <h2 className="text-xs uppercase tracking-wide text-gray-600 dark:text-gray-400">
                          Related
                        </h2>
                        <ul className="mt-2 space-y-2">
                          {related.map((item) => (
                            <li key={item.path}>
                              <Link
                                href={`/${item.path}`}
                                className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
                              >
                                {item.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="pt-4 xl:pt-8">
                    <Link
                      href={`/${basePath}`}
                      className="inline-flex items-center gap-1 text-primary-500 transition-colors hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
                      aria-label="Back to the blog"
                    >
                      &larr; Back to the blog
                    </Link>
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-10 bg-gradient-to-t from-[#faf9f6] to-transparent dark:from-[#141210] xl:block"
                />
              </div>
            </footer>
          </div>
        </div>
      </article>
    </>
  )
}
