import type { PostListItem } from './content'

export interface SearchIndexEntry extends PostListItem {
  headings?: string[]
}

let cachedEntries: SearchIndexEntry[] | null = null
let inFlightPromise: Promise<SearchIndexEntry[]> | null = null

/**
 * Fetches and caches the generated search index once across SearchProvider and ListLayoutWithTags.
 */
export function loadSearchIndex(searchDocumentsPath = 'search.json'): Promise<SearchIndexEntry[]> {
  if (cachedEntries) {
    return Promise.resolve(cachedEntries)
  }
  if (inFlightPromise) {
    return inFlightPromise
  }

  const url =
    searchDocumentsPath.includes('://') || searchDocumentsPath.startsWith('//')
      ? searchDocumentsPath
      : new URL(searchDocumentsPath, window.location.origin).toString()

  inFlightPromise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error('Failed to fetch search index')
      return res.json() as Promise<SearchIndexEntry[]>
    })
    .then((data) => {
      cachedEntries = data
      return data
    })
    .finally(() => {
      inFlightPromise = null
    })

  return inFlightPromise
}
