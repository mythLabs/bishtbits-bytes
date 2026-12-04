'use client'

import { TableHTMLAttributes, useRef } from 'react'
import { useHorizontalOverflow } from '@/lib/useHorizontalOverflow'

const TableWrapper = ({ children, ...rest }: TableHTMLAttributes<HTMLTableElement>) => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const canScrollRight = useHorizontalOverflow(scrollRef, true, children)

  return (
    <div className="relative my-6">
      <div ref={scrollRef} className="w-full overflow-x-auto">
        <table className="!my-0" {...rest}>
          {children}
        </table>
      </div>
      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#faf9f6] to-transparent dark:from-[#0d1117] print:hidden"
        />
      )}
    </div>
  )
}

export default TableWrapper
