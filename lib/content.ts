export type CoreContent<T> = Omit<T, 'body'>

export interface PostListItem {
  path: string
  date: string
  lastmod?: string
  title: string
  summary?: string
  tags: string[]
  readingTime?: { text?: string }
}

/**
 * Sorts posts in descending order by date (newest first).
 */
export function sortPosts<T extends { date: string }>(posts: T[]): T[] {
  return [...posts].sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))
}

/**
 * Strips the compiled MDX body string before passing document metadata to Client Components.
 */
export function coreContent<T extends { body?: unknown }>(content: T): CoreContent<T> {
  const clone = { ...content }
  delete clone.body
  return clone as CoreContent<T>
}

/**
 * Strips compiled MDX bodies and excludes draft posts in production builds.
 */
export function allCoreContent<T extends { body?: unknown; draft?: boolean }>(
  contents: T[]
): CoreContent<T>[] {
  const isProduction = process.env.NODE_ENV === 'production'
  return contents
    .filter((item) => !isProduction || item.draft !== true)
    .map((item) => coreContent(item))
}

/**
 * Projects full post records into minimal list-card objects so client payloads stay tiny.
 */
export function toPostListItems(
  posts: Array<{
    path: string
    date: string
    lastmod?: string
    title: string
    summary?: string
    tags?: string[]
    readingTime?: { text?: string }
  }>
): PostListItem[] {
  return posts.map((post) => ({
    path: post.path,
    date: post.date,
    lastmod: post.lastmod,
    title: post.title,
    summary: post.summary,
    tags: post.tags || [],
    readingTime: post.readingTime?.text ? { text: post.readingTime.text } : undefined,
  }))
}

/**
 * Returns true when a post's lastmod date differs from its published date.
 */
export function hasUpdatedDate(date: string, lastmod?: string): lastmod is string {
  return Boolean(lastmod) && lastmod!.split('T')[0] !== date.split('T')[0]
}

/**
 * Decodes a URI string safely, returning null when percent-encoding is malformed.
 */
export function safeDecodeURI(value: string): string | null {
  try {
    return decodeURI(value)
  } catch {
    return null
  }
}

/**
 * Formats an ISO date string into a localized human-readable date (pinned to UTC to avoid off-by-one shifts).
 */
export function formatDate(
  date: string,
  locale = 'en-US',
  options: Intl.DateTimeFormatOptions = {}
): string {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
    ...options,
  })
}

/**
 * Formats an ISO date string as short month + day (e.g. "Dec 13") for year-grouped timelines.
 */
export function formatMonthDay(date: string, locale = 'en-US'): string {
  return new Date(date).toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
