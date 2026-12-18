'use client'

import { useEffect, useState } from 'react'
import { useKBar } from 'kbar'
import siteMetadata from '@/data/siteMetadata'

const SearchButton = () => {
  const { query } = useKBar()
  const [shortcutLabel, setShortcutLabel] = useState('⌘K')

  useEffect(() => {
    if (typeof navigator !== 'undefined' && !/mac|iphone|ipad|ipod/i.test(navigator.userAgent)) {
      setShortcutLabel('Ctrl K')
    }
  }, [])

  if (siteMetadata.search?.provider !== 'kbar') {
    return null
  }

  return (
    <button
      type="button"
      aria-label="Search"
      onClick={() => query.toggle()}
      className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-900 transition-colors hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-800 md:h-auto md:w-auto md:gap-2 md:rounded-md md:border md:border-gray-200 md:px-2.5 md:py-1 md:text-sm md:text-gray-600 md:hover:border-gray-300 md:hover:bg-transparent md:hover:text-gray-900 md:dark:border-gray-700 md:dark:text-gray-300 md:dark:hover:border-gray-600 md:dark:hover:bg-transparent md:dark:hover:text-gray-100"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        aria-hidden="true"
        className="h-5 w-5 md:h-4 md:w-4"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
        />
      </svg>
      <span className="hidden md:inline">Search</span>
      <kbd className="hidden rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-xs font-medium text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 md:inline">
        {shortcutLabel}
      </kbd>
    </button>
  )
}

export default SearchButton
