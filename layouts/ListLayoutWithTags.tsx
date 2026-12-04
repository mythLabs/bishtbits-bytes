'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { slug } from 'github-slugger'
import { PostListItem, formatDate, hasUpdatedDate, safeDecodeURI } from '@/lib/content'
import { SearchIndexEntry, loadSearchIndex } from '@/lib/search-client'
import Link from '@/components/Link'
import Tag, { formatTag } from '@/components/Tag'
import Pagination, { PaginationProps } from '@/components/Pagination'
import siteMetadata from '@/data/siteMetadata'
import tagData from 'app/tag-data.json'

interface ListLayoutProps {
  posts: PostListItem[]
  title: string
  totalCount?: number
  pagination?: PaginationProps
  rssHref?: string
  rssLabel?: string
}

export default function ListLayoutWithTags({
  posts,
  title,
  totalCount,
  pagination,
  rssHref,
  rssLabel = 'RSS feed',
}: ListLayoutProps) {
  const pathname = usePathname()
  const [searchValue, setSearchValue] = useState('')
  const [shouldLoadIndex, setShouldLoadIndex] = useState(false)
  const [indexedPosts, setIndexedPosts] = useState<SearchIndexEntry[] | null>(null)
  const [isLoadingIndex, setIsLoadingIndex] = useState(false)
  const [indexError, setIndexError] = useState(false)
  const tagCounts = tagData as Record<string, number>
  const sortedTopicTags = Object.keys(tagCounts)
    .filter((t) => tagCounts[t] >= 2)
    .sort((a, b) => tagCounts[b] - tagCounts[a] || formatTag(a).localeCompare(formatTag(b)))

  const listTotal = totalCount ?? posts.length
  const needsRemoteIndex = listTotal > posts.length

  useEffect(() => {
    if (
      !needsRemoteIndex ||
      indexedPosts ||
      indexError ||
      (!shouldLoadIndex && !searchValue.trim())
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
  }, [indexError, indexedPosts, needsRemoteIndex, searchValue, shouldLoadIndex])

  const trimmedQuery = searchValue.trim().toLowerCase()
  const searchPool: SearchIndexEntry[] = indexedPosts ?? posts
  const filteredPosts = trimmedQuery
    ? searchPool.filter((post) => {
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
    : posts

  const displayPosts = trimmedQuery ? filteredPosts : posts
  const searchedTotal = indexedPosts ? listTotal : posts.length
  const isBlogIndex = pathname === '/blog'
  const isAnyBlogRoute = pathname.startsWith('/blog')
  const currentTagSlug = safeDecodeURI((pathname.split('/tags/')[1] || '').replace(/\/$/, '')) ?? ''

  return (
    <div>
      <div className="pb-6 pt-6">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="font-display text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10">
            {title}
          </h1>
          <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-xs font-medium text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            {listTotal} {listTotal === 1 ? 'post' : 'posts'}
          </span>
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
          <div className="mt-4 max-w-md">
            <div className="relative">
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
                placeholder="Filter posts by title, tag, or topic..."
                className="block w-full rounded-lg border border-gray-200 bg-white/80 py-2 pl-9 pr-16 text-sm text-gray-900 placeholder-gray-500 transition focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-800 dark:bg-gray-900/80 dark:text-gray-100 dark:placeholder-gray-400 dark:focus:border-primary-400 dark:focus:ring-primary-400"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => setSearchValue('')}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                >
                  Clear
                </button>
              )}
            </div>
            {trimmedQuery && (
              <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                {needsRemoteIndex && !indexedPosts && isLoadingIndex
                  ? `Searching all ${listTotal} posts…`
                  : needsRemoteIndex && !indexedPosts && indexError
                    ? `Showing ${filteredPosts.length} of ${posts.length} posts on this page (full search index unavailable)`
                    : `Showing ${filteredPosts.length} of ${searchedTotal} ${searchedTotal === 1 ? 'post' : 'posts'}`}
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 md:hidden">
          <Link
            href="/blog"
            className={`shrink-0 rounded-md border px-3 py-1 text-xs font-medium ${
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
                className={`shrink-0 rounded-md border px-3 py-1 text-xs font-medium ${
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
            className="shrink-0 rounded-md border border-gray-200 px-3 py-1 text-xs font-medium text-primary-600 dark:border-gray-700 dark:text-primary-400"
          >
            All tags &rarr;
          </Link>
        </div>
      </div>
      <div className="flex md:space-x-8 lg:space-x-12 xl:space-x-16">
        <div className="hidden h-full max-h-screen min-w-[230px] max-w-[230px] flex-wrap overflow-auto rounded bg-gray-50 pt-5 shadow-md dark:bg-gray-900/70 dark:shadow-gray-800/40 md:flex lg:min-w-[260px] lg:max-w-[260px]">
          <div className="w-full px-6 py-4">
            {isBlogIndex ? (
              <h3 className="font-bold uppercase text-primary-600 dark:text-primary-400">
                All Posts
              </h3>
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
                      <h3 className="block rounded-md bg-primary-500/10 px-3 py-2 text-sm font-bold text-primary-600 dark:text-primary-400">
                        {`${formatTag(t)} (${tagCounts[t]})`}
                      </h3>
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
                All tags &rarr;
              </Link>
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          {displayPosts.length === 0 ? (
            <div className="py-10 text-sm text-gray-600 dark:text-gray-400">
              No articles match &ldquo;{searchValue.trim()}&rdquo;.{' '}
              <button
                type="button"
                onClick={() => setSearchValue('')}
                className="font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                Reset filter
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {displayPosts.map((post) => {
                const { path, date, lastmod, title, summary, tags, readingTime } = post
                const isUpdated = hasUpdatedDate(date, lastmod)
                return (
                  <li key={path} className="py-5">
                    <article className="flex flex-col space-y-2 xl:space-y-0">
                      <dl>
                        <dt className="sr-only">Published on</dt>
                        <dd className="flex flex-wrap items-center gap-x-2 text-sm font-medium leading-6 text-gray-600 dark:text-gray-400">
                          <time dateTime={date}>{formatDate(date, siteMetadata.locale)}</time>
                          {isUpdated && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                Updated{' '}
                                <time dateTime={lastmod}>
                                  {formatDate(lastmod, siteMetadata.locale)}
                                </time>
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
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <h2 className="font-display text-xl font-bold leading-7 tracking-tight sm:text-2xl sm:leading-8">
                            <Link
                              href={`/${path}`}
                              className="text-gray-900 hover:text-primary-600 dark:text-gray-100 dark:hover:text-primary-400"
                            >
                              {title}
                            </Link>
                          </h2>
                          <div className="flex flex-wrap gap-2">
                            {tags?.map((tag) => (
                              <Tag key={tag} text={tag} />
                            ))}
                          </div>
                        </div>
                        <div className="prose max-w-none text-gray-600 dark:text-gray-400">
                          {summary}
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          )}
          {!trimmedQuery && pagination && pagination.totalPages > 1 && (
            <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
          )}
        </div>
      </div>
    </div>
  )
}
