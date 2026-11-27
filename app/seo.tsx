import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'

interface PageSEOProps {
  title: string
  description?: string
  image?: string
  canonical?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any
}

export function genPageMetadata({
  title,
  description,
  image,
  canonical,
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
    alternates: {
      canonical: canonical || './',
    },
    openGraph: {
      title: `${title} | ${siteMetadata.title}`,
      description: resolvedDescription,
      url: canonical || './',
      siteName: siteMetadata.title,
      images: resolvedOgImages,
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      title: `${title} | ${siteMetadata.title}`,
      description: resolvedDescription,
      card: 'summary_large_image',
      images: resolvedTwitterImages,
    },
    ...rest,
  }
}
