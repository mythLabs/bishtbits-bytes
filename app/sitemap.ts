import { MetadataRoute } from 'next'
import { slug } from 'github-slugger'
import { posts as allPosts } from '#site/content'
import { INTERACTIVES } from '@/data/interactives'
import siteMetadata from '@/data/siteMetadata'

const MIN_POSTS_FOR_INDEXED_TAG = 2

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = siteMetadata.siteUrl
  const publishedPosts = allPosts.filter((post) => !post.draft)
  let latestSiteDate = ''
  const tagStats = new Map<string, { count: number; lastModified: string }>()

  const blogRoutes: MetadataRoute.Sitemap = publishedPosts.map((post) => {
    const postDate = (post.lastmod || post.date).split('T')[0]
    if (postDate > latestSiteDate) latestSiteDate = postDate

    for (const tag of post.tags || []) {
      const tagSlug = slug(tag)
      const prev = tagStats.get(tagSlug)
      if (!prev) {
        tagStats.set(tagSlug, { count: 1, lastModified: postDate })
      } else {
        prev.count += 1
        if (postDate > prev.lastModified) prev.lastModified = postDate
      }
    }

    return {
      url: `${siteUrl}/${post.path}`,
      lastModified: postDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    }
  })

  const fallbackDate = latestSiteDate || new Date().toISOString().split('T')[0]

  const tagRoutes: MetadataRoute.Sitemap = Array.from(tagStats.entries())
    .filter(([, stat]) => stat.count >= MIN_POSTS_FOR_INDEXED_TAG)
    .map(([tagSlug, stat]) => ({
      url: `${siteUrl}/tags/${tagSlug}`,
      lastModified: stat.lastModified,
      changeFrequency: 'weekly',
      priority: 0.5,
    }))

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/interactives`,
      lastModified: fallbackDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...INTERACTIVES.map((item) => ({
      url: `${siteUrl}/interactives/${item.slug}`,
      lastModified: fallbackDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    {
      url: `${siteUrl}/tags`,
      lastModified: fallbackDate,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${siteUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ]

  return [...staticRoutes, ...blogRoutes, ...tagRoutes]
}
