import 'css/prism.css'

import { components } from '@/components/MDXComponents'
import KatexStyles from '@/components/KatexStyles'
import MDXContent from '@/components/MDXContent'
import { sortPosts, coreContent, allCoreContent } from '@/lib/content'
import type { RelatedGraph, RelatedPostSummary } from '@/lib/related'
import relatedData from 'app/related-data.json'
import { posts as allPosts, authors as allAuthors } from '#site/content'
import type { Author, Post } from '#site/content'
import PostSimple from '@/layouts/PostSimple'
import PostLayout from '@/layouts/PostLayout'
import PostBanner from '@/layouts/PostBanner'
import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'
import { notFound } from 'next/navigation'

const defaultLayout = 'PostLayout'
const layouts = {
  PostSimple,
  PostLayout,
  PostBanner,
}

const sortedCoreContents = allCoreContent(sortPosts(allPosts))
const postIndexBySlug = new Map(sortedCoreContents.map((item, idx) => [item.slug, idx]))
const corePostBySlug = new Map(sortedCoreContents.map((item) => [item.slug, item]))
const fullPostBySlug = new Map(allPosts.map((item) => [item.slug, item]))
const relatedGraph = relatedData as RelatedGraph

function getAuthorDetails(authors?: string[]) {
  const defaultAuthor = allAuthors.find((p) => p.slug === 'default') as Author
  const authorList = authors && authors.length > 0 ? authors : ['default']
  return authorList.map((author) => {
    const authorResult = allAuthors.find((p) => p.slug === author) ?? defaultAuthor
    return coreContent(authorResult)
  })
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const { slug: slugParts } = await params
  const slug = decodeURI(slugParts.join('/'))
  const post = fullPostBySlug.get(slug)
  if (!post) {
    return
  }
  const authorDetails = getAuthorDetails(post.authors)

  const publishedAt = new Date(post.date).toISOString()
  const modifiedAt = new Date(post.lastmod || post.date).toISOString()
  const authors = authorDetails.map((author) => author.name)
  const fallbackOgImage = `/api/og?slug=${encodeURIComponent(post.slug)}`
  const imageList = post.images
    ? typeof post.images === 'string'
      ? [post.images]
      : post.images
    : [fallbackOgImage]
  const ogImages = imageList.map((img) => ({
    url: /^https?:\/\//.test(img) ? img : siteMetadata.siteUrl + img,
  }))

  const postUrl = `${siteMetadata.siteUrl}/${post.path}`
  const canonicalUrl = post.canonicalUrl || `/${post.path}`

  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      siteName: siteMetadata.title,
      locale: 'en_US',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: postUrl,
      tags: post.tags,
      images: ogImages,
      authors: authors.length > 0 ? authors : [siteMetadata.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
      images: ogImages.map((img) => img.url),
    },
  }
}

export const generateStaticParams = async () => {
  const paths = allPosts.map((p) => ({ slug: p.slug.split('/') }))

  return paths
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugParts } = await params
  const slug = decodeURI(slugParts.join('/'))
  const postIndex = postIndexBySlug.get(slug)
  if (postIndex === undefined) {
    return notFound()
  }

  const prev = sortedCoreContents[postIndex + 1]
  const next = sortedCoreContents[postIndex - 1]
  const post = fullPostBySlug.get(slug) as Post
  const authorDetails = getAuthorDetails(post?.authors)
  const mainContent = corePostBySlug.get(slug) ?? coreContent(post)
  const related: RelatedPostSummary[] = (relatedGraph[mainContent.slug] || []).flatMap((edge) => {
    const target = corePostBySlug.get(edge.slug)
    if (!target) return []
    return [
      {
        path: target.path,
        title: target.title,
        summary: target.summary,
        tags: target.tags || [],
        sharedTags: edge.sharedTags,
        readingTime: target.readingTime,
      },
    ]
  })

  const ogImagePath = post.images
    ? typeof post.images === 'string'
      ? post.images
      : post.images[0]
    : `/api/og?slug=${encodeURIComponent(post.slug)}`
  const resolvedOgImage = /^https?:\/\//.test(ogImagePath)
    ? ogImagePath
    : `${siteMetadata.siteUrl}${ogImagePath}`

  const jsonLd = {
    ...post.structuredData,
    url: `${siteMetadata.siteUrl}/${post.path}`,
    image: resolvedOgImage,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteMetadata.siteUrl}/${post.path}`,
    },
    keywords: post.tags,
    wordCount: post.readingTime?.words,
    author: authorDetails.map((author) => ({
      '@type': 'Person',
      name: author.name,
      url: `${siteMetadata.siteUrl}/about`,
    })),
    publisher: {
      '@type': 'Person',
      name: siteMetadata.author,
      url: siteMetadata.siteUrl,
    },
  }

  const resolvedLayoutName =
    post.layout && post.layout in layouts ? (post.layout as keyof typeof layouts) : defaultLayout
  const MinimalLayout = resolvedLayoutName === 'PostSimple' ? PostSimple : PostBanner
  const mdxContent = <MDXContent code={post.body} components={components} toc={post.toc} />

  const hasMath = post.body.includes('katex')

  return (
    <>
      {hasMath && <KatexStyles />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {resolvedLayoutName === 'PostLayout' ? (
        <PostLayout
          content={mainContent}
          authorDetails={authorDetails}
          next={next}
          prev={prev}
          related={related}
        >
          {mdxContent}
        </PostLayout>
      ) : (
        <MinimalLayout content={mainContent} next={next} prev={prev}>
          {mdxContent}
        </MinimalLayout>
      )}
    </>
  )
}
