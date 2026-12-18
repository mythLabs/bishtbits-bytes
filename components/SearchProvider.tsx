'use client'

import { ReactNode, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { slug } from 'github-slugger'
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
import { loadSearchIndex } from '@/lib/search-client'
import { formatTag } from '@/components/Tag'
import { INTERACTIVES } from '@/data/interactives'
import siteMetadata from '@/data/siteMetadata'
import tagData from 'app/tag-data.json'

export interface SearchConfig {
  provider: string
  kbarConfig: {
    searchDocumentsPath: string
  }
}

function RenderResults() {
  const { results } = useMatches()

  if (!results.length) {
    return (
      <div
        role="status"
        className="block border-t border-gray-100 px-4 py-8 text-center text-gray-600 dark:border-gray-800 dark:text-gray-400"
      >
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
              <div className="block border-t border-gray-100 px-4 pb-2 pt-6 text-xs font-semibold uppercase text-primary-600 dark:border-gray-800 dark:text-primary-400">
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
                    <div
                      className={`${active ? 'text-gray-200' : 'text-gray-600 dark:text-gray-400'} text-xs`}
                    >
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
                        active
                          ? 'border-gray-200 text-gray-200'
                          : 'border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-300'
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
  const pathname = usePathname()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { isOpen, query } = useKBar((state) => ({
    isOpen: state.visualState !== VisualState.hidden,
  }))
  const [postActions, setPostActions] = useState<Action[]>([])
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)

  const isDark = theme === 'dark' || resolvedTheme === 'dark'

  const isArticlePage = Boolean(
    pathname?.startsWith('/blog/') && !pathname.startsWith('/blog/page')
  )

  const baseActions = useMemo<Action[]>(() => {
    const tagCounts = tagData as Record<string, number>
    const topicActions: Action[] = Object.keys(tagCounts)
      .filter((t) => tagCounts[t] >= 2)
      .sort((a, b) => tagCounts[b] - tagCounts[a] || formatTag(a).localeCompare(formatTag(b)))
      .map((t) => {
        const label = formatTag(t)
        const count = tagCounts[t]
        return {
          id: `tag:${t}`,
          name: label,
          keywords: `tag topic ${t} ${label}`,
          section: 'Topics',
          subtitle: `${count} ${count === 1 ? 'post' : 'posts'}`,
          perform: () => router.push(`/tags/${slug(t)}`),
        }
      })

    return [
      {
        id: 'nav:home',
        name: 'Home',
        keywords: 'home index landing',
        section: 'Navigation',
        shortcut: ['g', 'h'],
        perform: () => router.push('/'),
      },
      {
        id: 'nav:blog',
        name: 'All Posts',
        keywords: 'blog articles archive posts',
        section: 'Navigation',
        shortcut: ['g', 'b'],
        perform: () => router.push('/blog'),
      },
      {
        id: 'nav:interactives',
        name: 'Interactives',
        keywords: 'interactives interactive playground lab visualizers checkers',
        section: 'Navigation',
        shortcut: ['g', 'i'],
        perform: () => router.push('/interactives'),
      },
      {
        id: 'nav:tags',
        name: 'Tags',
        keywords: 'tags topics categories',
        section: 'Navigation',
        shortcut: ['g', 't'],
        perform: () => router.push('/tags'),
      },
      {
        id: 'nav:about',
        name: 'About',
        keywords: 'about author bio',
        section: 'Navigation',
        shortcut: ['g', 'a'],
        perform: () => router.push('/about'),
      },
      {
        id: 'action:copy-url',
        name: 'Copy current page URL',
        keywords: 'copy link share url clipboard',
        section: 'Actions',
        perform: () => {
          if (typeof window !== 'undefined') {
            navigator.clipboard?.writeText(window.location.href).catch(() => {})
          }
        },
      },
      {
        id: 'action:print',
        name: 'Print / Save as PDF',
        keywords: 'print pdf export save',
        section: 'Actions',
        perform: () => {
          if (typeof window !== 'undefined') {
            window.print()
          }
        },
      },
      ...(isArticlePage
        ? [
            {
              id: 'action:focus-mode',
              name: 'Toggle focus mode',
              keywords: 'focus reader mode distraction free zen',
              section: 'Actions',
              shortcut: ['g', 'f'],
              perform: () => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('toggle-reader-focus'))
                }
              },
            },
          ]
        : []),
      {
        id: 'action:theme',
        name: isDark ? 'Switch to light mode' : 'Switch to dark mode',
        keywords: 'theme dark light appearance mode',
        section: 'Preferences',
        perform: () => setTheme(isDark ? 'light' : 'dark'),
      },
      ...(theme !== 'system'
        ? [
            {
              id: 'action:theme-system',
              name: 'Use system theme',
              keywords: 'theme system auto default appearance',
              section: 'Preferences',
              perform: () => setTheme('system'),
            },
          ]
        : []),
      ...INTERACTIVES.map((item) => ({
        id: `interactive:${item.slug}`,
        name: item.title,
        keywords: `interactives interactive ${item.category} ${item.description} ${item.highlights.join(' ')}`,
        section: 'Interactives',
        subtitle: item.category,
        perform: () => router.push(`/interactives/${item.slug}`),
      })),
      ...topicActions,
    ]
  }, [isArticlePage, isDark, router, setTheme, theme])

  const allActions = useMemo(() => [...postActions, ...baseActions], [postActions, baseActions])

  useRegisterActions(allActions, [allActions])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.defaultPrevented ||
        isOpen
      ) {
        return
      }
      const activeEl = document.activeElement as HTMLElement | null
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.isContentEditable)
      ) {
        return
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]:not([aria-hidden="true"])')) {
        return
      }
      event.preventDefault()
      query.toggle()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, query])

  useEffect(() => {
    if (!isOpen || hasLoaded || !searchDocumentsPath) return

    let cancelled = false
    setIsLoading(true)
    setLoadError(false)

    async function fetchData() {
      try {
        const posts = await loadSearchIndex(searchDocumentsPath)
        if (cancelled) return

        const mapped: Action[] = posts.map((post) => ({
          id: post.path,
          name: post.title,
          keywords: [post.summary || '', ...(post.tags || []), ...(post.headings || [])].join(' '),
          section: 'Articles',
          subtitle: formatDate(post.date, siteMetadata.locale),
          perform: () => router.push(`/${post.path}`),
        }))
        setPostActions(mapped)
        setHasLoaded(true)
      } catch {
        if (!cancelled) setLoadError(true)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchData()
    return () => {
      cancelled = true
    }
  }, [hasLoaded, isOpen, router, searchDocumentsPath])

  const showLoading = isLoading || (isOpen && !hasLoaded && !loadError)

  return (
    <KBarPortal>
      <KBarPositioner className="z-50 overflow-y-auto bg-gray-300/50 !p-4 !pt-[max(2rem,10vh)] backdrop-blur backdrop-filter dark:bg-black/50">
        <KBarAnimator className="w-full max-w-xl">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette and search"
            className="overflow-hidden rounded-2xl border border-gray-200 bg-[#faf9f6] dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center space-x-3 p-4">
              <span className="block w-5 shrink-0">
                <svg
                  className="text-gray-600 dark:text-gray-300"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
              <KBarSearch
                defaultPlaceholder="Search articles & topics..."
                aria-label="Search articles and topics"
                className="h-9 w-full border-0 bg-transparent p-0 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-0 dark:text-gray-200 dark:placeholder-gray-400 sm:h-8"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => query.toggle()}
                className="inline-flex h-9 shrink-0 items-center justify-center rounded border border-gray-300 px-2.5 text-xs font-medium tracking-wide text-gray-600 hover:bg-gray-100 hover:text-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 sm:h-8 sm:px-2"
              >
                ESC
              </button>
            </div>
            {showLoading ? (
              <div
                role="status"
                className="block border-t border-gray-100 px-4 py-8 text-center text-gray-600 dark:border-gray-800 dark:text-gray-400"
              >
                Loading...
              </div>
            ) : loadError ? (
              <div
                role="alert"
                className="block border-t border-gray-100 px-4 py-8 text-center text-gray-600 dark:border-gray-800 dark:text-gray-400"
              >
                Unable to load search index. Close and reopen to try again.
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
