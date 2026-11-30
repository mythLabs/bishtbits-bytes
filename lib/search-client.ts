import type { PostListItem } from './content'

export interface SearchIndexEntry extends PostListItem {
  headings?: string[]
}

const entriesCache = new Map<string, SearchIndexEntry[]>()
const inFlightCache = new Map<string, Promise<SearchIndexEntry[]>>()

/**
 * Fetches and caches the generated search index once per path across SearchProvider and ListLayoutWithTags.
 */
export function loadSearchIndex(searchDocumentsPath = 'search.json'): Promise<SearchIndexEntry[]> {
  const url =
    searchDocumentsPath.includes('://') || searchDocumentsPath.startsWith('//')
      ? searchDocumentsPath
      : new URL(searchDocumentsPath, window.location.origin).toString()

  const cached = entriesCache.get(url)
  if (cached) {
    return Promise.resolve(cached)
  }

  const inFlight = inFlightCache.get(url)
  if (inFlight) {
    return inFlight
  }

  const request = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error('Failed to fetch search index')
      return res.json() as Promise<SearchIndexEntry[]>
    })
    .then((data) => {
      entriesCache.set(url, data)
      return data
    })
    .finally(() => {
      inFlightCache.delete(url)
    })

  inFlightCache.set(url, request)
  return request
}
