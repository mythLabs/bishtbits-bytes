import 'css/prism.css'

import { slug as slugTag } from 'github-slugger'
import { components } from '@/components/MDXComponents'
import KatexStyles from '@/components/KatexStyles'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { sortPosts, coreContent, allCoreContent } from 'pliny/utils/contentlayer'
import { allBlogs, allAuthors } from 'contentlayer2/generated'
import type { Authors, Blog } from 'contentlayer2/generated'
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

function getAuthorDetails(authors?: string[]) {
  const defaultAuthor = allAuthors.find((p) => p.slug === 'default') as Authors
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
  const post = allBlogs.find((p) => p.slug === slug)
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
  const paths = allBlogs.map((p) => ({ slug: p.slug.split('/') }))

  return paths
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugParts } = await params
  const slug = decodeURI(slugParts.join('/'))
  // Filter out drafts in production
  const sortedCoreContents = allCoreContent(sortPosts(allBlogs))
  const postIndex = sortedCoreContents.findIndex((p) => p.slug === slug)
  if (postIndex === -1) {
    return notFound()
  }

  const prev = sortedCoreContents[postIndex + 1]
  const next = sortedCoreContents[postIndex - 1]
  const post = allBlogs.find((p) => p.slug === slug) as Blog
  const authorDetails = getAuthorDetails(post?.authors)
  const mainContent = coreContent(post)
  const currentTags = new Set((mainContent.tags || []).map((t) => slugTag(t)))
  const related = sortedCoreContents
    .filter(
      (p) => p.slug !== mainContent.slug && (p.tags || []).some((t) => currentTags.has(slugTag(t)))
    )
    .slice(0, 3)
    .map((p) => ({ path: p.path, title: p.title, readingTime: p.readingTime }))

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
  const mdxContent = (
    <MDXLayoutRenderer code={post.body.code} components={components} toc={post.toc} />
  )

  const hasMath = post.body.code.includes('katex')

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
