import ListLayout from '@/layouts/ListLayoutWithTags'
import { allCoreContent, sortPosts, toPostListItems } from '@/lib/content'
import { posts as allPosts } from '#site/content'
import { genPageMetadata } from 'app/seo'

const POSTS_PER_PAGE = 10

export const metadata = genPageMetadata({
  title: 'Blog',
  description:
    'Engineering articles on architecture, Kubernetes, networking, Linux, Docker, Terraform, and system design.',
  canonical: '/blog',
})

export default function BlogPage() {
  const posts = allCoreContent(sortPosts(allPosts))
  const pageNumber = 1
  const initialDisplayPosts = toPostListItems(
    posts.slice(POSTS_PER_PAGE * (pageNumber - 1), POSTS_PER_PAGE * pageNumber)
  )
  const pagination = {
    currentPage: pageNumber,
    totalPages: Math.ceil(posts.length / POSTS_PER_PAGE),
  }

  return (
    <ListLayout
      posts={initialDisplayPosts}
      totalCount={posts.length}
      pagination={pagination}
      title="All Posts"
    />
  )
}
