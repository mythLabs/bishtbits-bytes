import { slug } from 'github-slugger'
import { allCoreContent, sortPosts, toPostListItems } from '@/lib/content'
import siteMetadata from '@/data/siteMetadata'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { formatTag } from '@/components/Tag'
import { posts as allPosts } from '#site/content'
import tagData from 'app/tag-data.json'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const { tag: rawTag } = await params
  const tag = decodeURI(rawTag)
  const displayTag = formatTag(tag)
  return genPageMetadata({
    title: displayTag,
    description: `Articles tagged "${displayTag}" on ${siteMetadata.title} — engineering concepts, architecture, and practical guides.`,
    canonical: `/tags/${rawTag}`,
    alternates: {
      canonical: `/tags/${rawTag}`,
      types: {
        'application/rss+xml': `${siteMetadata.siteUrl}/tags/${rawTag}/feed.xml`,
      },
    },
  })
}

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
  const tag = decodeURI(rawTag)
  const filteredPosts = allCoreContent(
    sortPosts(allPosts.filter((post) => post.tags && post.tags.map((t) => slug(t)).includes(tag)))
  )

  if (filteredPosts.length === 0) {
    notFound()
  }

  return <ListLayout posts={toPostListItems(filteredPosts)} title={formatTag(tag)} />
}
