import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'

export const DEFAULT_RSS_ALTERNATES = {
  'application/rss+xml': [{ url: `${siteMetadata.siteUrl}/feed.xml`, title: siteMetadata.title }],
}

/**
 * Serializes structured data safely for inline JSON-LD script tags by escaping `<`.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

type PageSEOProps = Omit<Metadata, 'title' | 'description'> & {
  title: string
  description?: string
  image?: string
  canonical?: string
}

export function genPageMetadata({
  title,
  description,
  image,
  canonical,
  alternates,
  openGraph,
  twitter,
  ...rest
}: PageSEOProps): Metadata {
  const resolvedDescription = description || siteMetadata.description
  const resolvedOgImages = image
    ? [image]
    : [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `${title} | ${siteMetadata.title}`,
        },
      ]
  const resolvedTwitterImages = image ? [image] : ['/opengraph-image']

  return {
    title,
    description: resolvedDescription,
    ...rest,
    alternates: {
      canonical: canonical || './',
      ...alternates,
      types: {
        ...DEFAULT_RSS_ALTERNATES,
        ...alternates?.types,
      },
    },
    openGraph: {
      title: `${title} | ${siteMetadata.title}`,
      description: resolvedDescription,
      url: canonical || './',
      siteName: siteMetadata.title,
      images: resolvedOgImages,
      locale: 'en_US',
      type: 'website',
      ...openGraph,
    },
    twitter: {
      title: `${title} | ${siteMetadata.title}`,
      description: resolvedDescription,
      card: 'summary_large_image',
      images: resolvedTwitterImages,
      ...twitter,
    },
  }
}
