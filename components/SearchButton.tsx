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
      className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-900 dark:text-gray-100 sm:h-auto sm:w-auto sm:gap-2 sm:rounded-md sm:border sm:border-gray-200 sm:px-2.5 sm:py-1 sm:text-sm sm:text-gray-600 sm:hover:border-gray-300 sm:hover:text-gray-900 sm:dark:border-gray-700 sm:dark:text-gray-300 sm:dark:hover:border-gray-600 sm:dark:hover:text-gray-100"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        aria-hidden="true"
        className="h-5 w-5 sm:h-4 sm:w-4"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
        />
      </svg>
      <span className="hidden sm:inline">Search</span>
      <kbd className="hidden rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-xs font-medium text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 sm:inline">
        {shortcutLabel}
      </kbd>
    </button>
  )
}

export default SearchButton
