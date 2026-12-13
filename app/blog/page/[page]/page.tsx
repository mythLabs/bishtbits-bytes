import { allCoreContent } from '@/lib/content'
import { posts as allPosts } from '#site/content'
import { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

const POSTS_PER_PAGE = 10

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
  },
}

export const generateStaticParams = async () => {
  const totalPages = Math.ceil(allCoreContent(allPosts).length / POSTS_PER_PAGE)
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({
    page: (i + 2).toString(),
  }))
}

export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params
  const totalPages = Math.ceil(allCoreContent(allPosts).length / POSTS_PER_PAGE)
  const pageNumber = /^\d+$/.test(page) ? parseInt(page, 10) : NaN

  if (Number.isNaN(pageNumber) || pageNumber < 1 || pageNumber > totalPages) {
    notFound()
  }

  redirect('/blog')
}
