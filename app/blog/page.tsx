import ListLayout from '@/layouts/ListLayoutWithTags'
import { allCoreContent, sortPosts, toPostListItems } from '@/lib/content'
import { posts as allPosts } from '#site/content'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Blog',
  description:
    'Engineering articles on architecture, Kubernetes, networking, Linux, Docker, Terraform, and system design.',
  canonical: '/blog',
})

export default function BlogPage() {
  const posts = allCoreContent(sortPosts(allPosts))
  const listPosts = toPostListItems(posts)

  return <ListLayout posts={listPosts} totalCount={posts.length} title="All Posts" groupByYear />
}
