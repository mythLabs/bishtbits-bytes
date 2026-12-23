import { slug } from 'github-slugger'
import { allCoreContent, safeDecodeURI, sortPosts, toPostListItems } from '@/lib/content'
import siteMetadata from '@/data/siteMetadata'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { formatTag } from '@/components/Tag'
import { posts as allPosts } from '#site/content'
import tagData from 'app/tag-data.json'
import { genPageMetadata, DEFAULT_RSS_ALTERNATES } from 'app/seo'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const { tag: rawTag } = await params
  const tag = safeDecodeURI(rawTag)
  const postCount = tag ? (tagData as Record<string, number>)[tag] || 0 : 0
  if (!tag || postCount === 0) {
    return {}
  }

  const displayTag = formatTag(tag)
  const encodedTag = encodeURI(tag)
  return genPageMetadata({
    title: displayTag,
    description: `Articles tagged "${displayTag}" on ${siteMetadata.title} — engineering concepts, architecture, and practical guides.`,
    canonical: `/tags/${encodedTag}`,
    ...(postCount < 2 ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: `/tags/${encodedTag}`,
      types: {
        'application/rss+xml': [
          ...DEFAULT_RSS_ALTERNATES['application/rss+xml'],
          {
            url: `${siteMetadata.siteUrl}/tags/${encodedTag}/feed.xml`,
            title: `${displayTag} | ${siteMetadata.title}`,
          },
        ],
      },
    },
  })
}

export const dynamicParams = false

export const generateStaticParams = async () => {
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const paths = tagKeys.map((tag) => ({
    tag: encodeURI(tag),
  }))
  return paths
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag: rawTag } = await params
  const tag = safeDecodeURI(rawTag)
  if (!tag) {
    notFound()
  }
  const filteredPosts = allCoreContent(
    sortPosts(allPosts.filter((post) => post.tags && post.tags.map((t) => slug(t)).includes(tag)))
  )

  if (filteredPosts.length === 0) {
    notFound()
  }

  const displayTag = formatTag(tag)
  return (
    <ListLayout
      posts={toPostListItems(filteredPosts)}
      title={displayTag}
      rssHref={`/tags/${encodeURI(tag)}/feed.xml`}
      rssLabel={`${displayTag} RSS feed`}
      groupByYear
    />
  )
}
