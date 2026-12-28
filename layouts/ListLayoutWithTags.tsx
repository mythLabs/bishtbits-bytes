'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { slug } from 'github-slugger'
import {
  PostListItem,
  formatDate,
  formatMonthDay,
  hasUpdatedDate,
  safeDecodeURI,
} from '@/lib/content'
import { SearchIndexEntry, loadSearchIndex } from '@/lib/search-client'
import { useHorizontalOverflow } from '@/lib/useHorizontalOverflow'
import Link from '@/components/Link'
import SeriesBadge from '@/components/SeriesBadge'
import Tag, { formatTag } from '@/components/Tag'
import Pagination, { PaginationProps } from '@/components/Pagination'
import WritingTimelineChart, { YearStat } from '@/components/WritingTimelineChart'
import siteMetadata from '@/data/siteMetadata'
import { getSeriesForPost } from '@/data/series'
import tagData from 'app/tag-data.json'

interface ListLayoutProps {
  posts: PostListItem[]
  title: string
  totalCount?: number
  pagination?: PaginationProps
  rssHref?: string
  rssLabel?: string
  groupByYear?: boolean
}

function getPostYear(date: string): string {
  return date.slice(0, 4)
}

export default function ListLayoutWithTags({
  posts,
  title,
  totalCount,
  pagination,
  rssHref,
  rssLabel = 'RSS feed',
  groupByYear = false,
}: ListLayoutProps) {
  const pathname = usePathname()
  const [searchValue, setSearchValue] = useState('')
  const [seriesOnly, setSeriesOnly] = useState(false)
  const [selectedYear, setSelectedYear] = useState<string>('all')
  const [shouldLoadIndex, setShouldLoadIndex] = useState(false)
  const [indexedPosts, setIndexedPosts] = useState<SearchIndexEntry[] | null>(null)
  const [isLoadingIndex, setIsLoadingIndex] = useState(false)
  const [indexError, setIndexError] = useState(false)
  const tagCounts = tagData as Record<string, number>
  const sortedTopicTags = Object.keys(tagCounts)
    .filter((t) => tagCounts[t] >= 2)
    .sort((a, b) => tagCounts[b] - tagCounts[a] || formatTag(a).localeCompare(formatTag(b)))
  const tagScrollRef = useRef<HTMLDivElement>(null)
  const canScrollTagsRight = useHorizontalOverflow(tagScrollRef, true, sortedTopicTags.length)

  const listTotal = totalCount ?? posts.length
  const needsRemoteIndex = listTotal > posts.length

  useEffect(() => {
    setSelectedYear('all')
    setSeriesOnly(false)
  }, [pathname])

  useEffect(() => {
    if (
      !needsRemoteIndex ||
      indexedPosts ||
      indexError ||
      (!shouldLoadIndex && !searchValue.trim() && !seriesOnly)
    )
      return

    let cancelled = false
    setIsLoadingIndex(true)
    setIndexError(false)
    const searchPath = siteMetadata.search?.kbarConfig?.searchDocumentsPath
    loadSearchIndex(searchPath)
      .then((entries) => {
        if (!cancelled) {
          setIndexedPosts(entries)
        }
      })
      .catch(() => {
        if (!cancelled) setIndexError(true)
      })
      .finally(() => {
        if (!cancelled) setIsLoadingIndex(false)
      })

    return () => {
      cancelled = true
    }
  }, [indexError, indexedPosts, seriesOnly, needsRemoteIndex, searchValue, shouldLoadIndex])

  const yearCounts = new Map<string, number>()
  for (const post of posts) {
    const yr = getPostYear(post.date)
    yearCounts.set(yr, (yearCounts.get(yr) ?? 0) + 1)
  }
  const availableYears = [...yearCounts.keys()].sort((a, b) => b.localeCompare(a))
  const chronologicalYears = availableYears.toReversed()
  const yearStats = chronologicalYears.reduce<YearStat[]>((acc, yr) => {
    const count = yearCounts.get(yr) ?? 0
    const prevCumulative = acc.length > 0 ? acc[acc.length - 1].cumulative : 0
    acc.push({ year: yr, count, cumulative: prevCumulative + count })
    return acc
  }, [])
  const oldestYear = availableYears[availableYears.length - 1]
  const newestYear = availableYears[0]

  const trimmedQuery = searchValue.trim().toLowerCase()
  const searchPool: SearchIndexEntry[] = indexedPosts ?? posts
  const basePool: SearchIndexEntry[] = trimmedQuery || seriesOnly ? searchPool : posts
  const queryFilteredPosts = basePool.filter((post) => {
    if (seriesOnly && !getSeriesForPost(post.path)) return false
    if (!trimmedQuery) return true
    const searchable = [
      post.title,
      post.summary || '',
      ...(post.tags || []),
      ...(post.headings || []),
    ]
      .join(' ')
      .toLowerCase()
    return searchable.includes(trimmedQuery)
  })

  const displayPosts =
    groupByYear && selectedYear !== 'all'
      ? queryFilteredPosts.filter((post) => getPostYear(post.date) === selectedYear)
      : queryFilteredPosts

  const groupedByYear: Array<{ year: string; items: SearchIndexEntry[] }> = []
  if (groupByYear) {
    const groups = new Map<string, SearchIndexEntry[]>()
    for (const post of displayPosts) {
      const yr = getPostYear(post.date)
      const bucket = groups.get(yr)
      if (bucket) {
        bucket.push(post)
      } else {
        groups.set(yr, [post])
      }
    }
    for (const year of [...groups.keys()].sort((a, b) => b.localeCompare(a))) {
      groupedByYear.push({ year, items: groups.get(year) ?? [] })
    }
  }

  const searchedTotal = indexedPosts ? listTotal : posts.length
  const isBlogIndex = pathname === '/blog'
  const isAnyBlogRoute = pathname.startsWith('/blog')
  const currentTagSlug = safeDecodeURI((pathname.split('/tags/')[1] || '').replace(/\/$/, '')) ?? ''

  const renderPostCardContent = (post: SearchIndexEntry, compactDate: boolean) => {
    const { path, date, lastmod, title: postTitle, summary, tags, readingTime } = post
    const isUpdated = hasUpdatedDate(date, lastmod)
    const seriesMembership = getSeriesForPost(path)
    const TitleTag = compactDate ? 'h3' : 'h2'
    return (
      <article className="group relative -mx-2 flex flex-col space-y-2 rounded-xl px-2 py-2.5 transition hover:bg-[#f6f3ec]/60 active:bg-[#f6f3ec] has-[.stretched-link:focus-visible]:ring-2 has-[.stretched-link:focus-visible]:ring-primary-500/70 dark:hover:bg-gray-900/50 dark:active:bg-gray-900 dark:has-[.stretched-link:focus-visible]:ring-primary-400/70 sm:-mx-3 sm:px-3 xl:space-y-0">
        <dl>
          <dt className="sr-only">Published on</dt>
          <dd className="flex flex-wrap items-center gap-x-2 text-sm font-medium leading-6 text-gray-600 dark:text-gray-400">
            <time dateTime={date}>
              {compactDate
                ? formatMonthDay(date, siteMetadata.locale)
                : formatDate(date, siteMetadata.locale)}
            </time>
            {isUpdated && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={lastmod}>{formatDate(lastmod, siteMetadata.locale)}</time>
                </span>
              </>
            )}
            {readingTime?.text && (
              <>
                <span aria-hidden="true">·</span>
                <span>{readingTime.text}</span>
              </>
            )}
          </dd>
        </dl>
        <div className="space-y-2">
          <div className="space-y-2">
            <TitleTag className="font-display text-xl font-bold leading-7 tracking-tight sm:text-2xl sm:leading-8">
              <Link
                href={`/${path}`}
                className="stretched-link text-gray-900 after:absolute after:inset-0 focus-visible:outline-none group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400"
              >
                {postTitle}
              </Link>
            </TitleTag>
            <div className="relative z-10 flex flex-wrap items-center gap-2">
              {tags?.slice(0, 2).map((tag) => (
                <Tag key={tag} text={tag} />
              ))}
              {seriesMembership && <SeriesBadge membership={seriesMembership} />}
            </div>
          </div>
          <p className="line-clamp-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400 sm:text-base">
            {summary}
          </p>
        </div>
      </article>
    )
  }

  return (
    <div>
      <div className="pb-6 pt-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10">
            {title}
          </h1>
          <span className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-0.5 font-mono text-xs font-medium text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            {listTotal} {listTotal === 1 ? 'post' : 'posts'}
          </span>
          {groupByYear && availableYears.length > 1 && (
            <span className="rounded-md border border-amber-500/30 bg-[#f6f3ec] px-2.5 py-0.5 font-mono text-xs font-medium text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
              {oldestYear}&ndash;{newestYear} &middot; {availableYears.length} years
            </span>
          )}
          {rssHref && (
            <Link
              href={rssHref}
              aria-label={rssLabel}
              className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-0.5 font-mono text-xs font-medium text-gray-600 transition-colors hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:text-gray-400 dark:hover:border-primary-400/50 dark:hover:text-primary-400"
            >
              RSS
            </Link>
          )}
        </div>

        {listTotal > 1 && (
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
              <div className="relative min-w-0 flex-1 sm:max-w-xl">
                <label htmlFor="blog-filter-input" className="sr-only">
                  Filter articles
                </label>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  id="blog-filter-input"
                  type="text"
                  inputMode="search"
                  value={searchValue}
                  onFocus={() => setShouldLoadIndex(true)}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Filter posts…"
                  className="block w-full rounded-lg border border-gray-200 bg-white/80 py-2 pl-9 pr-16 text-base text-gray-900 placeholder-gray-500 transition focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-800 dark:bg-gray-900/80 dark:text-gray-100 dark:placeholder-gray-400 dark:focus:border-primary-400 dark:focus:ring-primary-400 sm:text-sm"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={() => setSearchValue('')}
                    aria-label="Clear filter"
                    className="absolute right-2 top-1/2 inline-flex min-h-[36px] -translate-y-1/2 items-center rounded px-2 py-0.5 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 sm:min-h-0 sm:px-1.5"
                  >
                    Clear
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-pressed={seriesOnly}
                onClick={() => {
                  setShouldLoadIndex(true)
                  setSeriesOnly((prev) => !prev)
                }}
                className={`inline-flex min-h-[40px] w-fit shrink-0 touch-manipulation items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition sm:min-h-[38px] ${
                  seriesOnly
                    ? 'border-primary-500 bg-primary-500/15 text-primary-700 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                    : 'border-gray-200 bg-white/80 text-gray-700 hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-800 dark:bg-gray-900/80 dark:text-gray-300 dark:hover:border-primary-400/50 dark:hover:text-primary-300'
                }`}
              >
                <svg
                  className="h-3.5 w-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
                <span>In a series</span>
              </button>
            </div>
            {(trimmedQuery || seriesOnly) && (
              <p aria-live="polite" className="text-xs text-gray-600 dark:text-gray-400">
                {needsRemoteIndex && !indexedPosts && isLoadingIndex
                  ? `Searching all ${listTotal} posts…`
                  : needsRemoteIndex && !indexedPosts && indexError
                    ? `Showing ${displayPosts.length} of ${posts.length} posts on this page (full search index unavailable)`
                    : `Showing ${displayPosts.length} of ${searchedTotal} ${searchedTotal === 1 ? 'post' : 'posts'}${seriesOnly ? ' in learning series' : ''}${trimmedQuery ? ` matching “${searchValue.trim()}”` : ''}`}
              </p>
            )}
          </div>
        )}

        {groupByYear && availableYears.length > 1 && !trimmedQuery && (
          <div className="hidden sm:block">
            <WritingTimelineChart
              stats={yearStats}
              totalCount={posts.length}
              selectedYear={selectedYear}
              onSelectYear={setSelectedYear}
            />
          </div>
        )}

        <nav aria-label="Topics" className="relative mt-4 lg:hidden">
          <div ref={tagScrollRef} className="flex gap-2 overflow-x-auto pb-2 pr-6">
            <Link
              href="/blog"
              aria-current={isBlogIndex ? 'page' : undefined}
              className={`inline-flex min-h-[36px] shrink-0 items-center rounded-md border px-3 py-1.5 text-xs font-medium ${
                isAnyBlogRoute
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:text-primary-400'
                  : 'border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300'
              }`}
            >
              All posts
            </Link>
            {sortedTopicTags.map((t) => {
              const isSelected = currentTagSlug === slug(t)
              return (
                <Link
                  key={t}
                  href={`/tags/${slug(t)}`}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`inline-flex min-h-[36px] shrink-0 items-center rounded-md border px-3 py-1.5 text-xs font-medium ${
                    isSelected
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:text-primary-400'
                      : 'border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300'
                  }`}
                >
                  {`${formatTag(t)} (${tagCounts[t]})`}
                </Link>
              )
            })}
            <Link
              href="/tags"
              className="inline-flex min-h-[36px] shrink-0 items-center rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-primary-600 dark:border-gray-700 dark:text-primary-400"
            >
              All tags <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          {canScrollTagsRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#faf9f6] to-transparent dark:from-[#141210]"
            />
          )}
        </nav>
      </div>

      <div className="flex lg:space-x-8 xl:space-x-12">
        <nav
          aria-label="Browse by topic"
          className="hidden h-full max-h-screen min-w-[230px] max-w-[230px] flex-wrap overflow-auto rounded bg-gray-50 pt-5 shadow-md dark:bg-gray-900/70 dark:shadow-gray-800/40 lg:flex xl:min-w-[250px] xl:max-w-[250px]"
        >
          <div className="w-full px-6 py-4">
            {isBlogIndex ? (
              <span
                aria-current="page"
                className="font-bold uppercase text-primary-600 dark:text-primary-400"
              >
                All Posts
              </span>
            ) : (
              <Link
                href="/blog"
                className={`font-bold uppercase ${
                  isAnyBlogRoute
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-700 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400'
                }`}
              >
                All Posts
              </Link>
            )}
            <ul className="mt-3 space-y-1">
              {sortedTopicTags.map((t) => {
                const isSelected = currentTagSlug === slug(t)
                return (
                  <li key={t}>
                    {isSelected ? (
                      <span
                        aria-current="page"
                        className="block rounded-md bg-primary-500/10 px-3 py-2 text-sm font-bold text-primary-600 dark:text-primary-400"
                      >
                        {`${formatTag(t)} (${tagCounts[t]})`}
                      </span>
                    ) : (
                      <Link
                        href={`/tags/${slug(t)}`}
                        className="block rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-primary-400"
                        aria-label={`View posts tagged ${formatTag(t)}`}
                      >
                        {`${formatTag(t)} (${tagCounts[t]})`}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
            <div className="mt-4 border-t border-gray-200 pt-3 dark:border-gray-800">
              <Link
                href="/tags"
                className="inline-block px-3 py-1 text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
              >
                All tags <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </nav>

        <div className="min-w-0 flex-1">
          {displayPosts.length === 0 ? (
            <div className="py-10 text-sm text-gray-600 dark:text-gray-400">
              No articles match
              {trimmedQuery ? <> &ldquo;{searchValue.trim()}&rdquo;</> : null}
              {selectedYear !== 'all' ? <> in {selectedYear}</> : null}.{' '}
              <button
                type="button"
                onClick={() => {
                  setSearchValue('')
                  setSeriesOnly(false)
                  setSelectedYear('all')
                }}
                className="font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                Reset filters
              </button>
            </div>
          ) : groupByYear ? (
            <div className="space-y-10 pb-8 pt-2">
              {(() => {
                let cardIndex = 0
                return groupedByYear.map(({ year, items }) => (
                  <section key={year} aria-labelledby={`year-heading-${year}`}>
                    <div className="mb-5 flex items-center gap-3">
                      <h2
                        id={`year-heading-${year}`}
                        className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100"
                      >
                        {year}
                      </h2>
                      <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
                      <span className="rounded-md border border-gray-200 bg-[#f6f3ec]/80 px-2.5 py-0.5 font-mono text-xs font-medium text-gray-600 dark:border-gray-800 dark:bg-gray-900/80 dark:text-gray-400">
                        {items.length} {items.length === 1 ? 'article' : 'articles'}
                      </span>
                    </div>
                    <ul className="ml-1.5 space-y-4 border-l-2 border-gray-200 pl-4 dark:border-gray-800 sm:pl-6">
                      {items.map((post) => {
                        const isDeferred = cardIndex++ >= 5
                        return (
                          <li key={post.path} className="relative">
                            <span
                              aria-hidden="true"
                              className="absolute -left-[22px] top-[18px] h-2.5 w-2.5 rounded-full border-2 border-[#faf9f6] bg-primary-500 dark:border-[#141210] dark:bg-primary-400 sm:-left-[30px]"
                            />
                            {isDeferred ? (
                              <div className="blog-list-item-deferred -mx-2 px-2 sm:-mx-3 sm:px-3">
                                {renderPostCardContent(post, true)}
                              </div>
                            ) : (
                              renderPostCardContent(post, true)
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                ))
              })()}
            </div>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {displayPosts.map((post, index) => (
                <li
                  key={post.path}
                  className={
                    index >= 5
                      ? 'blog-list-item-deferred -mx-2 px-2 py-2.5 sm:-mx-3 sm:px-3'
                      : 'py-2.5'
                  }
                >
                  {renderPostCardContent(post, false)}
                </li>
              ))}
            </ul>
          )}
          {!trimmedQuery &&
            !seriesOnly &&
            selectedYear === 'all' &&
            pagination &&
            pagination.totalPages > 1 && (
              <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
            )}
        </div>
      </div>
    </div>
  )
}
