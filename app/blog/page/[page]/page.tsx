import ListLayout from '@/layouts/ListLayoutWithTags'
import { allCoreContent, sortPosts, toPostListItems } from '@/lib/content'
import { posts as allPosts } from '#site/content'
import { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { genPageMetadata } from 'app/seo'

const POSTS_PER_PAGE = 10

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>
}): Promise<Metadata> {
  const { page } = await params
  const totalPages = Math.ceil(allCoreContent(allPosts).length / POSTS_PER_PAGE)
  const pageNumber = /^\d+$/.test(page) ? parseInt(page, 10) : NaN
  if (Number.isNaN(pageNumber) || pageNumber < 2 || pageNumber > totalPages) {
    return {}
  }

  return genPageMetadata({
    title: `Blog - Page ${page}`,
    description: `Page ${page} of engineering articles on architecture, Kubernetes, networking, Linux, and system design.`,
    canonical: `/blog/page/${page}`,
  })
}

export const generateStaticParams = async () => {
  const totalPages = Math.ceil(allCoreContent(allPosts).length / POSTS_PER_PAGE)
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({
    page: (i + 2).toString(),
  }))
}

export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params
  const posts = allCoreContent(sortPosts(allPosts))
  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE)
  const pageNumber = /^\d+$/.test(page) ? parseInt(page, 10) : NaN

  if (pageNumber === 1) {
    redirect('/blog')
  }
  if (Number.isNaN(pageNumber) || pageNumber < 1 || pageNumber > totalPages) {
    notFound()
  }

  const initialDisplayPosts = toPostListItems(
    posts.slice(POSTS_PER_PAGE * (pageNumber - 1), POSTS_PER_PAGE * pageNumber)
  )
  const pagination = {
    currentPage: pageNumber,
    totalPages,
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
