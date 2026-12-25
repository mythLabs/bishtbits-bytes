import 'css/prism.css'

import { components } from '@/components/MDXComponents'
import KatexStyles from '@/components/KatexStyles'
import MDXContent from '@/components/MDXContent'
import { sortPosts, coreContent, allCoreContent, safeDecodeURI } from '@/lib/content'
import type { RelatedGraph, RelatedPostSummary } from '@/lib/related'
import relatedData from 'app/related-data.json'
import { posts as allPosts, authors as allAuthors } from '#site/content'
import type { Author, Post } from '#site/content'
import { getRelatedSeries, getSeriesForPost } from '@/data/series'
import PostLayout, { SeriesNavContext } from '@/layouts/PostLayout'
import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'
import { notFound } from 'next/navigation'
import { DEFAULT_RSS_ALTERNATES, serializeJsonLd } from 'app/seo'

const sortedCoreContents = allCoreContent(sortPosts(allPosts))
const postIndexBySlug = new Map(sortedCoreContents.map((item, idx) => [item.slug, idx]))
const corePostBySlug = new Map(sortedCoreContents.map((item) => [item.slug, item]))
const fullPostBySlug = new Map(
  allPosts.filter((item) => item.draft !== true).map((item) => [item.slug, item])
)
const relatedGraph = relatedData as RelatedGraph

function getAuthorDetails(authors?: string[]) {
  const defaultAuthor = allAuthors.find((p) => p.slug === 'default') as Author
  const authorList = authors && authors.length > 0 ? authors : ['default']
  return authorList.map((author) => {
    const authorResult = allAuthors.find((p) => p.slug === author) ?? defaultAuthor
    return coreContent(authorResult)
  })
}

const normalizePath = (p: string) => (p.startsWith('/') ? p : `/${p}`)
const resolveImageUrl = (img: string) =>
  /^https?:\/\//.test(img) ? img : `${siteMetadata.siteUrl}${normalizePath(img)}`

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const { slug: slugParts } = await params
  const slug = safeDecodeURI(slugParts.join('/'))
  const post = slug ? corePostBySlug.get(slug) : undefined
  if (!post) {
    return
  }
  const authorDetails = getAuthorDetails(post.authors)

  const publishedAt = new Date(post.date).toISOString()
  const modifiedAt = new Date(post.lastmod || post.date).toISOString()
  const authors = authorDetails.map((author) => author.name)
  const explicitImages = (
    typeof post.images === 'string' ? [post.images] : (post.images ?? [])
  ).filter(Boolean)
  const ogImages =
    explicitImages.length > 0
      ? explicitImages.map((img) => ({
          url: resolveImageUrl(img),
          alt: post.title,
        }))
      : [
          {
            url: resolveImageUrl(`/api/og?slug=${encodeURIComponent(post.slug)}`),
            width: 1200,
            height: 630,
            alt: post.title,
          },
        ]

  const postUrl = `${siteMetadata.siteUrl}/${post.path}`
  const canonicalUrl = post.canonicalUrl || `/${post.path}`

  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    alternates: {
      canonical: canonicalUrl,
      types: DEFAULT_RSS_ALTERNATES,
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

export const dynamicParams = false

export const generateStaticParams = async () => {
  return sortedCoreContents.map((p) => ({ slug: p.slug.split('/') }))
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugParts } = await params
  const slug = safeDecodeURI(slugParts.join('/'))
  const postIndex = slug ? postIndexBySlug.get(slug) : undefined
  if (!slug || postIndex === undefined) {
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

  const explicitImages = (
    typeof post.images === 'string' ? [post.images] : (post.images ?? [])
  ).filter(Boolean)
  const ogImagePath = explicitImages[0] ?? `/api/og?slug=${encodeURIComponent(post.slug)}`
  const resolvedOgImage = resolveImageUrl(ogImagePath)

  const postUrl = `${siteMetadata.siteUrl}/${post.path}`
  const minutes = post.readingTime?.minutes
  const jsonLd = {
    ...post.structuredData,
    url: postUrl,
    image: resolvedOgImage,
    inLanguage: siteMetadata.locale,
    isAccessibleForFree: true,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    ...(post.tags && post.tags.length > 0 ? { articleSection: post.tags[0] } : {}),
    keywords: post.tags,
    wordCount: post.readingTime?.words,
    ...(typeof minutes === 'number' && minutes > 0
      ? { timeRequired: `PT${Math.max(1, Math.round(minutes))}M` }
      : {}),
    author: authorDetails.map((author) => {
      const sameAs = [author.github, author.linkedin, author.twitter].filter((url): url is string =>
        Boolean(url)
      )
      return {
        '@type': 'Person',
        name: author.name,
        url: `${siteMetadata.siteUrl}/about`,
        ...(author.occupation ? { jobTitle: author.occupation } : {}),
        ...(author.avatar ? { image: resolveImageUrl(author.avatar) } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      }
    }),
    publisher: {
      '@type': 'Organization',
      name: siteMetadata.title,
      url: siteMetadata.siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: resolveImageUrl(siteMetadata.siteLogo),
      },
    },
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteMetadata.siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${siteMetadata.siteUrl}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: postUrl,
      },
    ],
  }

  const mdxContent = <MDXContent code={post.body} components={components} toc={post.toc} />
  const hasMath = /className:"[^"]*\bkatex\b/.test(post.body)

  const seriesMembership = getSeriesForPost(mainContent.slug)
  const toSeriesLink = (targetSlug: string | undefined, partNumber: number) => {
    if (!targetSlug) return undefined
    const target = corePostBySlug.get(targetSlug)
    if (!target) return undefined
    return {
      path: target.path,
      title: target.title,
      summary: target.summary,
      tags: target.tags || [],
      readingTime: target.readingTime,
      partNumber,
    }
  }

  const seriesContext: SeriesNavContext | undefined = seriesMembership
    ? {
        membership: seriesMembership,
        prevPost: toSeriesLink(seriesMembership.prevSlug, seriesMembership.partNumber - 1),
        nextPost: toSeriesLink(seriesMembership.nextSlug, seriesMembership.partNumber + 1),
        followingPost: toSeriesLink(
          seriesMembership.series.postSlugs[seriesMembership.partNumber + 1],
          seriesMembership.partNumber + 2
        ),
        allParts: seriesMembership.series.postSlugs.flatMap((partSlug, idx) => {
          const target = corePostBySlug.get(partSlug)
          return target
            ? [{ slug: target.slug, path: target.path, title: target.title, partNumber: idx + 1 }]
            : []
        }),
        relatedSeries: getRelatedSeries(seriesMembership.series)
          .slice(0, 1)
          .map((item) => ({
            slug: item.slug,
            title: item.title,
            category: item.category,
            description: item.description,
            partCount: item.postSlugs.length,
          }))[0],
      }
    : undefined

  return (
    <>
      {hasMath && <KatexStyles />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd([jsonLd, breadcrumbJsonLd]) }}
      />
      <PostLayout
        content={mainContent}
        next={next}
        prev={prev}
        related={related}
        seriesContext={seriesContext}
      >
        {mdxContent}
      </PostLayout>
    </>
  )
}
