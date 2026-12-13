import { Metadata } from 'next'
import { sortPosts, allCoreContent } from '@/lib/content'
import { posts as allPosts } from '#site/content'
import siteMetadata from '@/data/siteMetadata'
import { DEFAULT_RSS_ALTERNATES, serializeJsonLd } from 'app/seo'
import Main from './Main'

const homeDescription =
  'Deep dives into architecture, system design, networking, Kubernetes, Linux, and the fundamentals underneath.'

export const metadata: Metadata = {
  description: homeDescription,
  alternates: {
    canonical: '/',
    types: DEFAULT_RSS_ALTERNATES,
  },
  openGraph: {
    title: siteMetadata.title,
    description: homeDescription,
    url: siteMetadata.siteUrl,
    siteName: siteMetadata.title,
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: siteMetadata.title,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteMetadata.title,
    description: homeDescription,
    images: ['/opengraph-image'],
  },
}

export default async function Page() {
  const sortedPosts = sortPosts(allPosts)
  const posts = allCoreContent(sortedPosts)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteMetadata.title,
    description: homeDescription,
    url: siteMetadata.siteUrl,
    inLanguage: siteMetadata.locale,
    author: {
      '@type': 'Person',
      name: siteMetadata.author,
      url: `${siteMetadata.siteUrl}/about`,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Main posts={posts} />
    </>
  )
}
