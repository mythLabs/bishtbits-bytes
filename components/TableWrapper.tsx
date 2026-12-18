'use client'

import { TableHTMLAttributes, useRef } from 'react'
import { useHorizontalOverflow } from '@/lib/useHorizontalOverflow'

const TableWrapper = ({ children, ...rest }: TableHTMLAttributes<HTMLTableElement>) => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const canScrollRight = useHorizontalOverflow(scrollRef, true, children)

  return (
    <div className="my-6">
      <div className="relative">
        <div
          ref={scrollRef}
          tabIndex={canScrollRight ? 0 : undefined}
          role={canScrollRight ? 'region' : undefined}
          aria-label={canScrollRight ? 'Scrollable data table' : undefined}
          className="w-full overflow-x-auto"
        >
          <table
            className="!my-0 [&_td]:min-w-[9rem] [&_td_code]:whitespace-nowrap [&_th]:whitespace-nowrap"
            {...rest}
          >
            {children}
          </table>
        </div>
        {canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#faf9f6] to-transparent dark:from-[#141210] print:hidden"
          />
        )}
      </div>
      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none mt-1.5 flex justify-end font-mono text-[11px] font-medium text-gray-500 dark:text-gray-400 sm:hidden print:hidden"
        >
          Swipe &rarr;
        </div>
      )}
    </div>
  )
}

export default TableWrapper
