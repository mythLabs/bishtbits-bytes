import rawSeries from './series.json'

export type SeriesCategory =
  'Containers & Orchestration' | 'Networking & Web' | 'Security' | 'Systems & Design' | 'AI & LLMs'

export interface SeriesMeta {
  slug: string
  title: string
  shortTitle: string
  category: SeriesCategory
  level: 'Beginner' | 'Intermediate' | 'Beginner → Advanced'
  description: string
  tags: string[]
  postSlugs: string[]
  relatedSeriesSlugs?: string[]
}

export interface PostSeriesMembership {
  series: SeriesMeta
  partNumber: number
  totalParts: number
  prevSlug?: string
  nextSlug?: string
}

export const SERIES: SeriesMeta[] = rawSeries as SeriesMeta[]

function normalizePostSlug(slugOrPath: string): string {
  return slugOrPath.replace(/^\/+/, '').replace(/^blog\//, '')
}

export function getSeriesBySlug(slug: string): SeriesMeta | undefined {
  return SERIES.find((item) => item.slug === slug)
}

export function getSeriesForPost(slugOrPath: string): PostSeriesMembership | undefined {
  const normalized = normalizePostSlug(slugOrPath)
  for (const series of SERIES) {
    const idx = series.postSlugs.indexOf(normalized)
    if (idx !== -1) {
      return {
        series,
        partNumber: idx + 1,
        totalParts: series.postSlugs.length,
        prevSlug: idx > 0 ? series.postSlugs[idx - 1] : undefined,
        nextSlug: idx < series.postSlugs.length - 1 ? series.postSlugs[idx + 1] : undefined,
      }
    }
  }
  return undefined
}

export function getRelatedSeries(series: SeriesMeta): SeriesMeta[] {
  if (!series.relatedSeriesSlugs?.length) return []
  return series.relatedSeriesSlugs
    .map((slug) => getSeriesBySlug(slug))
    .filter((item): item is SeriesMeta => Boolean(item))
}
