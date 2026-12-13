import ListLayout from '@/layouts/ListLayoutWithTags'
import siteMetadata from '@/data/siteMetadata'
import { allCoreContent, sortPosts, toPostListItems } from '@/lib/content'
import { posts as allPosts } from '#site/content'
import { genPageMetadata, serializeJsonLd } from 'app/seo'

const blogDescription =
  'Engineering articles on architecture, Kubernetes, networking, Linux, Docker, Terraform, and system design.'

export const metadata = genPageMetadata({
  title: 'Blog',
  description: blogDescription,
  canonical: '/blog',
})

export default function BlogPage() {
  const posts = allCoreContent(sortPosts(allPosts))
  const listPosts = toPostListItems(posts)

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `All Posts | ${siteMetadata.title}`,
    description: blogDescription,
    url: `${siteMetadata.siteUrl}/blog`,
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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionJsonLd) }}
      />
      <ListLayout posts={listPosts} totalCount={posts.length} title="All Posts" groupByYear />
    </>
  )
}
