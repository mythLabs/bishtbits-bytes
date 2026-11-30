'use client'

import { ReactNode, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Action,
  KBarAnimator,
  KBarPortal,
  KBarPositioner,
  KBarProvider,
  KBarResults,
  KBarSearch,
  VisualState,
  useKBar,
  useMatches,
  useRegisterActions,
} from 'kbar'
import { formatDate } from '@/lib/content'
import siteMetadata from '@/data/siteMetadata'

export interface SearchConfig {
  provider: string
  kbarConfig: {
    searchDocumentsPath: string
  }
}

interface SearchPost {
  path: string
  title: string
  summary?: string
  tags?: string[]
  headings?: string[]
  date: string
}

function RenderResults() {
  const { results } = useMatches()

  if (!results.length) {
    return (
      <div className="block border-t border-gray-100 px-4 py-8 text-center text-gray-400 dark:border-gray-800 dark:text-gray-600">
        No results for your search...
      </div>
    )
  }

  return (
    <KBarResults
      items={results}
      onRender={({ item, active }) => (
        <div>
          {typeof item === 'string' ? (
            <div className="pt-3">
              <div className="block border-t border-gray-100 px-4 pb-2 pt-6 text-xs font-semibold uppercase text-primary-600 dark:border-gray-800">
                {item}
              </div>
            </div>
          ) : (
            <div
              className={`flex cursor-pointer justify-between px-4 py-2 ${
                active
                  ? 'bg-primary-600 text-gray-100'
                  : 'bg-transparent text-gray-700 dark:text-gray-100'
              }`}
            >
              <div className="flex space-x-2">
                {item.icon && <div className="self-center">{item.icon}</div>}
                <div className="block">
                  {item.subtitle && (
                    <div className={`${active ? 'text-gray-200' : 'text-gray-400'} text-xs`}>
                      {item.subtitle}
                    </div>
                  )}
                  <div>{item.name}</div>
                </div>
              </div>
              {item.shortcut?.length ? (
                <div
                  aria-hidden="true"
                  className="flex flex-row items-center justify-center gap-x-2"
                >
                  {item.shortcut.map((sc) => (
                    <kbd
                      key={sc}
                      className={`flex h-7 w-6 items-center justify-center rounded border text-xs font-medium ${
                        active ? 'border-gray-200 text-gray-200' : 'border-gray-400 text-gray-400'
                      }`}
                    >
                      {sc}
                    </kbd>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    />
  )
}

function KBarModal({ searchDocumentsPath }: { searchDocumentsPath?: string }) {
  const router = useRouter()
  const { isOpen } = useKBar((state) => ({
    isOpen: state.visualState !== VisualState.hidden,
  }))
  const [actions, setActions] = useState<Action[]>([])
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useRegisterActions(actions, [actions])

  useEffect(() => {
    if (!isOpen || hasLoaded || !searchDocumentsPath) return

    let cancelled = false
    setIsLoading(true)

    async function fetchData() {
      try {
        const url =
          searchDocumentsPath!.includes('://') || searchDocumentsPath!.startsWith('//')
            ? searchDocumentsPath!
            : new URL(searchDocumentsPath!, window.location.origin).toString()
        const res = await fetch(url)
        if (!res.ok) throw new Error('Failed to fetch search index')
        const posts: SearchPost[] = await res.json()
        if (cancelled) return

        const mapped: Action[] = posts.map((post) => ({
          id: post.path,
          name: post.title,
          keywords: [post.summary || '', ...(post.tags || []), ...(post.headings || [])].join(' '),
          section: 'Content',
          subtitle: formatDate(post.date, siteMetadata.locale),
          perform: () => router.push(`/${post.path}`),
        }))
        setActions(mapped)
        setHasLoaded(true)
      } catch {
        // Allow retry the next time the user opens search
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchData()
    return () => {
      cancelled = true
    }
  }, [hasLoaded, isOpen, router, searchDocumentsPath])

  return (
    <KBarPortal>
      <KBarPositioner className="z-50 bg-gray-300/50 p-4 backdrop-blur backdrop-filter dark:bg-black/50">
        <KBarAnimator className="w-full max-w-xl">
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center space-x-4 p-4">
              <span className="block w-5">
                <svg
                  className="text-gray-400 dark:text-gray-300"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
              <KBarSearch className="h-8 w-full bg-transparent text-gray-600 placeholder-gray-400 focus:outline-none dark:text-gray-200 dark:placeholder-gray-500" />
              <kbd className="inline-block whitespace-nowrap rounded border border-gray-400 px-1.5 align-middle text-xs font-medium leading-4 tracking-wide text-gray-400">
                ESC
              </kbd>
            </div>
            {isLoading ? (
              <div className="block border-t border-gray-100 px-4 py-8 text-center text-gray-400 dark:border-gray-800 dark:text-gray-600">
                Loading...
              </div>
            ) : (
              <RenderResults />
            )}
          </div>
        </KBarAnimator>
      </KBarPositioner>
    </KBarPortal>
  )
}

export function SearchProvider({
  searchConfig,
  children,
}: {
  searchConfig: SearchConfig
  children: ReactNode
}) {
  const searchDocumentsPath = searchConfig?.kbarConfig?.searchDocumentsPath

  return (
    <KBarProvider actions={[]}>
      <KBarModal searchDocumentsPath={searchDocumentsPath} />
      {children}
    </KBarProvider>
  )
}
