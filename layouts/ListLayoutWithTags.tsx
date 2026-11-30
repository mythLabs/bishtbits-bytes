'use client'

import { usePathname } from 'next/navigation'
import { slug } from 'github-slugger'
import { formatDate } from 'pliny/utils/formatDate'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer2/generated'
import Link from '@/components/Link'
import Tag, { formatTag } from '@/components/Tag'
import Pagination, { PaginationProps } from '@/components/Pagination'
import siteMetadata from '@/data/siteMetadata'
import tagData from 'app/tag-data.json'

interface ListLayoutProps {
  posts: CoreContent<Blog>[]
  title: string
  initialDisplayPosts?: CoreContent<Blog>[]
  pagination?: PaginationProps
}

export default function ListLayoutWithTags({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const pathname = usePathname()
  const tagCounts = tagData as Record<string, number>
  const sortedTopicTags = Object.keys(tagCounts)
    .filter((t) => tagCounts[t] >= 2)
    .sort((a, b) => tagCounts[b] - tagCounts[a] || formatTag(a).localeCompare(formatTag(b)))

  const displayPosts = initialDisplayPosts.length > 0 ? initialDisplayPosts : posts
  const isBlogIndex = pathname.startsWith('/blog')
  const currentTagSlug = decodeURI((pathname.split('/tags/')[1] || '').replace(/\/$/, ''))

  return (
    <div>
      <div className="pb-6 pt-6">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10">
            {title}
          </h1>
          <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-semibold text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            {posts.length} {posts.length === 1 ? 'post' : 'posts'}
          </span>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 sm:hidden">
          <Link
            href="/blog"
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${
              isBlogIndex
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
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${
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
            className="shrink-0 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-primary-600 dark:border-gray-700 dark:text-primary-400"
          >
            All tags &rarr;
          </Link>
        </div>
      </div>
      <div className="flex sm:space-x-12 lg:space-x-16">
        <div className="hidden h-full max-h-screen min-w-[260px] max-w-[260px] flex-wrap overflow-auto rounded bg-gray-50 pt-5 shadow-md dark:bg-gray-900/70 dark:shadow-gray-800/40 sm:flex">
          <div className="w-full px-6 py-4">
            {isBlogIndex ? (
              <h3 className="font-bold uppercase text-primary-500 dark:text-primary-400">
                All Posts
              </h3>
            ) : (
              <Link
                href="/blog"
                className="font-bold uppercase text-gray-700 hover:text-primary-500 dark:text-gray-300 dark:hover:text-primary-400"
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
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {displayPosts.map((post) => {
              const { path, date, title, summary, tags, readingTime } = post
              return (
                <li key={path} className="py-5">
                  <article className="flex flex-col space-y-2 xl:space-y-0">
                    <dl>
                      <dt className="sr-only">Published on</dt>
                      <dd className="flex flex-wrap items-center gap-x-2 text-sm font-medium leading-6 text-gray-500 dark:text-gray-400">
                        <time dateTime={date}>{formatDate(date, siteMetadata.locale)}</time>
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
                        <h2 className="text-2xl font-bold leading-8 tracking-tight">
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
          {pagination && pagination.totalPages > 1 && (
            <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
          )}
        </div>
      </div>
    </div>
  )
}
