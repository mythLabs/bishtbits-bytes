'use client'

import { usePathname } from 'next/navigation'
import Link from '@/components/Link'

export interface PaginationProps {
  totalPages: number
  currentPage: number
}

const buttonClasses =
  'inline-flex min-h-[44px] items-center rounded-md border border-gray-300 px-3.5 py-2 text-sm dark:border-gray-700 sm:min-h-0'

export default function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const basePath = pathname.split('/')[1]
  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages

  return (
    <div className="space-y-2 pb-8 pt-6 md:space-y-5">
      <nav aria-label="Pagination" className="flex items-center justify-between">
        {!prevPage ? (
          <button className={`${buttonClasses} cursor-auto opacity-50`} disabled>
            Previous
          </button>
        ) : (
          <Link
            href={currentPage - 1 === 1 ? `/${basePath}` : `/${basePath}/page/${currentPage - 1}`}
            rel="prev"
            className={`${buttonClasses} text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-800`}
          >
            Previous
          </Link>
        )}
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {currentPage} of {totalPages}
        </span>
        {!nextPage ? (
          <button className={`${buttonClasses} cursor-auto opacity-50`} disabled>
            Next
          </button>
        ) : (
          <Link
            href={`/${basePath}/page/${currentPage + 1}`}
            rel="next"
            className={`${buttonClasses} text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-800`}
          >
            Next
          </Link>
        )}
      </nav>
    </div>
  )
}
