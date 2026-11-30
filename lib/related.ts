import GithubSlugger from 'github-slugger'

const slugTag = (tag: string) => GithubSlugger.slug(tag)

export interface RelatedEdge {
  slug: string
  sharedTags: string[]
}

export type RelatedGraph = Record<string, RelatedEdge[]>

export interface RelatedPostSummary {
  path: string
  title: string
  summary?: string
  tags: string[]
  sharedTags: string[]
  readingTime?: { text?: string }
}

interface IndexablePost {
  slug: string
  title: string
  date: string
  summary?: string
  tags?: string[]
  toc?: { value: string }[]
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'how',
  'why',
  'what',
  'when',
  'you',
  'your',
  'from',
  'into',
  'that',
  'this',
  'over',
  'guide',
  'explained',
  'understanding',
  'basics',
  'using',
  'make',
  'makes',
  'are',
  'not',
  'can',
  'step',
  'steps',
  'example',
  'examples',
  'usage',
  'setup',
  'config',
  'configuration',
  'command',
  'commands',
  'default',
  'value',
  'values',
  'file',
  'files',
  'section',
  'note',
  'work',
  'works',
  'check',
  'verify',
])

function splitTokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !STOP_WORDS.has(word))
}

function tokenizeTagParts(post: IndexablePost): Set<string> {
  return new Set((post.tags || []).flatMap((tag) => splitTokens(tag)))
}

function tokenizeText(post: IndexablePost): Set<string> {
  return new Set([
    ...splitTokens(post.title),
    ...splitTokens(post.summary || ''),
    ...(post.toc || []).flatMap((item) => splitTokens(item.value)),
  ])
}

/**
 * Builds an article-to-article relation map using an inverted index with IDF weighting.
 * Scales linearly with post/topic count instead of O(N^2) pairwise scanning on every route.
 */
export function buildRelatedGraph(posts: IndexablePost[], limit = 3): RelatedGraph {
  const sorted = [...posts].sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))
  const total = sorted.length

  const tagIndex = new Map<string, number[]>()
  const tagPartIndex = new Map<string, number[]>()
  const termIndex = new Map<string, number[]>()
  const postTagSlugs: string[][] = []
  const postTagParts: Set<string>[] = []
  const postTokens: Set<string>[] = []

  for (let i = 0; i < total; i++) {
    const post = sorted[i]
    const seenTags = new Set<string>()
    const slugs: string[] = []
    for (const tag of post.tags || []) {
      const normalized = slugTag(tag)
      if (!normalized || seenTags.has(normalized)) continue
      seenTags.add(normalized)
      slugs.push(normalized)
      const list = tagIndex.get(normalized)
      if (list) list.push(i)
      else tagIndex.set(normalized, [i])
    }
    postTagSlugs.push(slugs)

    const tagParts = tokenizeTagParts(post)
    postTagParts.push(tagParts)
    for (const part of tagParts) {
      const list = tagPartIndex.get(part)
      if (list) list.push(i)
      else tagPartIndex.set(part, [i])
    }

    const tokens = tokenizeText(post)
    postTokens.push(tokens)
    for (const token of tokens) {
      const list = termIndex.get(token)
      if (list) list.push(i)
      else termIndex.set(token, [i])
    }
  }

  const graph: RelatedGraph = {}

  for (let i = 0; i < total; i++) {
    const scores = new Map<number, number>()
    const currentSlugSet = new Set(postTagSlugs[i])

    for (const tagSlug of postTagSlugs[i]) {
      const postingList = tagIndex.get(tagSlug)
      if (!postingList) continue

      const weight = 3 + 3 * Math.log(1 + total / postingList.length)
      for (const j of postingList) {
        if (j === i) continue
        scores.set(j, (scores.get(j) || 0) + weight)
      }
    }

    for (const part of postTagParts[i]) {
      const postingList = tagPartIndex.get(part)
      if (!postingList) continue

      const weight = 1.2 * Math.log(1 + total / postingList.length)
      for (const j of postingList) {
        if (j === i) continue
        scores.set(j, (scores.get(j) || 0) + weight)
      }
    }

    for (const token of postTokens[i]) {
      const postingList = termIndex.get(token)
      if (!postingList) continue
      if (total >= 10 && postingList.length / total > 0.45) continue

      const weight = 0.2 * Math.log(1 + total / postingList.length)
      for (const j of postingList) {
        if (j === i) continue
        scores.set(j, (scores.get(j) || 0) + weight)
      }
    }

    const ranked = Array.from(scores.entries())
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .slice(0, limit)
      .map(([j]) => {
        const candidateTags = sorted[j].tags || []
        return {
          slug: sorted[j].slug,
          sharedTags: candidateTags.filter((tag) => currentSlugSet.has(slugTag(tag))),
        }
      })

    graph[sorted[i].slug] = ranked
  }

  return graph
}
