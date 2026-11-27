import { MetadataRoute } from 'next'
import { slug } from 'github-slugger'
import { allBlogs } from 'contentlayer2/generated'
import siteMetadata from '@/data/siteMetadata'
import tagData from 'app/tag-data.json'

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = siteMetadata.siteUrl
  const today = new Date().toISOString().split('T')[0]

  const blogRoutes: MetadataRoute.Sitemap = allBlogs
    .filter((post) => !post.draft)
    .map((post) => ({
      url: `${siteUrl}/${post.path}`,
      lastModified: (post.lastmod || post.date).split('T')[0],
      changeFrequency: 'monthly',
      priority: 0.8,
    }))

  const tagRoutes: MetadataRoute.Sitemap = Object.keys(tagData).map((tag) => ({
    url: `${siteUrl}/tags/${slug(tag)}`,
    lastModified: today,
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: today,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: today,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/tags`,
      lastModified: today,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ]

  return [...staticRoutes, ...blogRoutes, ...tagRoutes]
}
