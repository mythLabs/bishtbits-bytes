import { Author, authors } from '#site/content'
import { components } from '@/components/MDXComponents'
import MDXContent from '@/components/MDXContent'
import AuthorLayout from '@/layouts/AuthorLayout'
import siteMetadata from '@/data/siteMetadata'
import { coreContent } from '@/lib/content'
import { genPageMetadata, serializeJsonLd } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'About',
  description:
    'About Amit Bisht — software engineer since 2016, writing about Kubernetes, networking, Linux, Terraform, and system architecture.',
  canonical: '/about',
})

export default function Page() {
  const author = authors.find((p) => p.slug === 'default') as Author
  const mainContent = coreContent(author)
  const sameAs = [author.github, author.linkedin, author.twitter].filter((url): url is string =>
    Boolean(url)
  )
  const profileJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${siteMetadata.siteUrl}/about`,
    mainEntity: {
      '@type': 'Person',
      name: author.name,
      ...(author.occupation ? { jobTitle: author.occupation } : {}),
      ...(author.avatar ? { image: `${siteMetadata.siteUrl}${author.avatar}` } : {}),
      url: `${siteMetadata.siteUrl}/about`,
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(profileJsonLd) }}
      />
      <AuthorLayout content={mainContent}>
        <MDXContent code={author.body} components={components} />
      </AuthorLayout>
    </>
  )
}
