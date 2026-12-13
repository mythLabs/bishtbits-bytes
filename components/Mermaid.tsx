'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import Lightbox from './Lightbox'

interface MermaidProps {
  chart: string
  title?: string
}

const svgCache = new Map<string, string>()
let renderQueue: Promise<unknown> = Promise.resolve()

function enqueueMermaidRender<T>(task: () => Promise<T>): Promise<T> {
  const next = renderQueue.then(task, task)
  renderQueue = next.catch(() => {})
  return next
}

function adaptChartForViewport(chart: string, isMobile: boolean): string {
  if (!isMobile) return chart
  // Stack horizontal flowcharts vertically on narrow mobile screens for legibility.
  return chart.replace(/^((?:\s*%%.*\n)*\s*(?:flowchart|graph)\s+)(?:LR|RL)\b/i, '$1TD')
}

function getSvgNaturalWidth(svgHtml: string): number | null {
  const viewBoxMatch = svgHtml.match(/viewBox=["'][\d.\s-]+\s+[\d.\s-]+\s+([\d.]+)\s+[\d.]+["']/i)
  if (viewBoxMatch) {
    const width = Number(viewBoxMatch[1])
    if (!Number.isNaN(width) && width > 0) return width
  }
  const maxWidthMatch = svgHtml.match(/max-width:\s*([\d.]+)px/i)
  if (maxWidthMatch) {
    const width = Number(maxWidthMatch[1])
    if (!Number.isNaN(width) && width > 0) return width
  }
  return null
}

function DiagramHeader({
  title,
  copied,
  onCopy,
  onZoom,
  zoomButtonRef,
}: {
  title?: string
  copied: boolean
  onCopy: () => void
  onZoom?: () => void
  zoomButtonRef?: React.RefObject<HTMLButtonElement | null>
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-gray-50/80 px-4 py-1.5 text-xs dark:border-gray-800 dark:bg-gray-900/90 print:bg-white">
      <div className="flex min-w-0 items-center gap-2">
        {title ? (
          <>
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400 print:hidden" />
            <span className="truncate font-semibold tracking-wide text-gray-700 dark:text-gray-200">
              {title}
            </span>
          </>
        ) : (
          <span className="font-mono font-medium text-gray-600 dark:text-gray-400">mermaid</span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 print:hidden">
        {onZoom && (
          <button
            ref={zoomButtonRef}
            type="button"
            onClick={onZoom}
            aria-label={title ? `Zoom diagram: ${title}` : 'Zoom diagram'}
            aria-haspopup="dialog"
            className="flex h-8 shrink-0 items-center gap-1 rounded border border-gray-200 bg-white px-2.5 font-sans text-xs font-medium text-gray-700 transition hover:border-gray-300 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:text-white sm:h-6 sm:px-2"
          >
            <span>Zoom</span>
          </button>
        )}
        <button
          type="button"
          onClick={onCopy}
          aria-label={copied ? 'Copied diagram source' : 'Copy diagram source'}
          className={`flex h-8 shrink-0 items-center gap-1 rounded border px-2.5 font-sans text-xs font-medium transition sm:h-6 sm:px-2 ${
            copied
              ? 'border-emerald-500/70 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/70 dark:text-emerald-300'
              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:text-white'
          }`}
        >
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Diagram source copied to clipboard' : ''}
        </span>
      </div>
    </div>
  )
}

export default function Mermaid({ chart, title }: MermaidProps) {
  const rawId = useId()
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const { resolvedTheme } = useTheme()
  const [viewportMode, setViewportMode] = useState<'mobile' | 'desktop' | null>(null)
  const themeReady = resolvedTheme === 'light' || resolvedTheme === 'dark'
  const isMobile = viewportMode === 'mobile'
  const mermaidTheme = resolvedTheme === 'dark' ? 'dark' : 'default'
  const trimmedChart = chart.trim()
  const effectiveChart = adaptChartForViewport(trimmedChart, isMobile)
  const cacheKey = `${mermaidTheme}:${viewportMode ?? 'pending'}:${effectiveChart}`

  const containerRef = useRef<HTMLDivElement>(null)
  const zoomButtonRef = useRef<HTMLButtonElement>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [copied, setCopied] = useState(false)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [shouldRender, setShouldRender] = useState<boolean>(false)
  const [svgState, setSvgState] = useState<{ key: string; html: string }>({ key: '', html: '' })
  const [error, setError] = useState<boolean>(false)
  const svg = svgState.key === cacheKey ? svgState.html : (svgCache.get(cacheKey) ?? svgState.html)
  const isStaleTheme = Boolean(svg) && svgState.key !== cacheKey && !svgCache.has(cacheKey)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 639px)')
    const syncViewport = () => {
      setViewportMode(mediaQuery.matches ? 'mobile' : 'desktop')
    }
    syncViewport()
    mediaQuery.addEventListener('change', syncViewport)
    return () => mediaQuery.removeEventListener('change', syncViewport)
  }, [])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const onCopySource = () => {
    if (!trimmedChart) return
    navigator.clipboard?.writeText(trimmedChart).catch(() => {})
    setCopied(true)
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    if (shouldRender) return

    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldRender(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true)
          observer.disconnect()
        }
      },
      { rootMargin: '250px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [shouldRender])

  useEffect(() => {
    if (!shouldRender || !themeReady || !viewportMode) return

    const cached = svgCache.get(cacheKey)
    if (cached) {
      setSvgState({ key: cacheKey, html: cached })
      setError(false)
      return
    }

    let cancelled = false

    async function renderDiagram() {
      try {
        const renderedSvg = await enqueueMermaidRender(async () => {
          const mermaid = (await import('mermaid')).default
          mermaid.initialize({
            startOnLoad: false,
            htmlLabels: false,
            flowchart: {
              htmlLabels: false,
              useMaxWidth: true,
              nodeSpacing: 36,
              rankSpacing: 44,
              padding: 14,
            },
            sequence: {
              useMaxWidth: true,
            },
            theme: 'base',
            themeVariables:
              mermaidTheme === 'dark'
                ? {
                    darkMode: true,
                    background: '#1c1917',
                    fontFamily:
                      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                    fontSize: '15px',
                    primaryColor: '#292524',
                    primaryBorderColor: '#a8a29e',
                    primaryTextColor: '#f5f5f4',
                    secondaryColor: '#3a2312',
                    secondaryBorderColor: '#de9b52',
                    secondaryTextColor: '#fef3c7',
                    tertiaryColor: '#1c1917',
                    tertiaryBorderColor: '#78716c',
                    tertiaryTextColor: '#f5f5f4',
                    lineColor: '#d6d3d1',
                    arrowheadColor: '#d6d3d1',
                    nodeBkg: '#292524',
                    nodeBorder: '#a8a29e',
                    nodeTextColor: '#f5f5f4',
                    clusterBkg: '#1c1917',
                    clusterBorder: '#78716c',
                    edgeLabelBackground: '#1c1917',
                    actorBkg: '#292524',
                    actorBorder: '#a8a29e',
                    actorTextColor: '#f5f5f4',
                    actorLineColor: '#78716c',
                    signalColor: '#d6d3d1',
                    signalTextColor: '#f5f5f4',
                    labelBoxBkgColor: '#292524',
                    labelBoxBorderColor: '#a8a29e',
                    labelTextColor: '#f5f5f4',
                    loopTextColor: '#f5f5f4',
                    noteBkgColor: '#422006',
                    noteBorderColor: '#de9b52',
                    noteTextColor: '#fef3c7',
                  }
                : {
                    darkMode: false,
                    background: '#fcfbf8',
                    fontFamily:
                      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                    fontSize: '15px',
                    primaryColor: '#f5efe6',
                    primaryBorderColor: '#a8a29e',
                    primaryTextColor: '#1c1917',
                    lineColor: '#78716c',
                    secondaryColor: '#fef3c7',
                    tertiaryColor: '#faf9f6',
                    actorBkg: '#f5efe6',
                    actorBorder: '#a8a29e',
                    actorTextColor: '#1c1917',
                    signalColor: '#57534e',
                    signalTextColor: '#1c1917',
                    noteBkgColor: '#fef3c7',
                    noteBorderColor: '#d97706',
                    noteTextColor: '#1c1917',
                    edgeLabelBackground: '#fcfbf8',
                  },
            securityLevel: 'strict',
          })
          const renderId = `${diagramId}-${mermaidTheme}-${viewportMode}`
          const { svg: output } = await mermaid.render(renderId, effectiveChart)
          return output
        })
        svgCache.set(cacheKey, renderedSvg)
        if (!cancelled) {
          setSvgState({ key: cacheKey, html: renderedSvg })
          setError(false)
        }
      } catch {
        if (!cancelled) {
          setError(true)
        }
      }
    }

    renderDiagram()
    return () => {
      cancelled = true
    }
  }, [cacheKey, diagramId, effectiveChart, mermaidTheme, shouldRender, themeReady, viewportMode])

  if (error) {
    return (
      <div className="my-6 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
        <DiagramHeader title={title} copied={copied} onCopy={onCopySource} />
        <pre className="overflow-x-auto p-4 text-sm">
          <code>{trimmedChart}</code>
        </pre>
      </div>
    )
  }

  if (!svg) {
    return (
      <div
        ref={containerRef}
        role="status"
        aria-label={title ? `Rendering diagram: ${title}` : 'Rendering diagram'}
        className="my-6 overflow-hidden rounded-lg border border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-gray-900/60"
      >
        <DiagramHeader title={title} copied={copied} onCopy={onCopySource} />
        <div className="flex min-h-[180px] items-center justify-center p-6 text-xs font-medium text-gray-600 dark:text-gray-400">
          <span className="motion-safe:animate-pulse">Rendering diagram…</span>
        </div>
      </div>
    )
  }

  const naturalWidth = getSvgNaturalWidth(svg)
  const mobileMinWidth =
    isMobile && naturalWidth && naturalWidth > 360
      ? Math.min(Math.round(naturalWidth * 0.88), 640)
      : undefined

  return (
    <div
      data-mermaid-theme={mermaidTheme}
      className="mermaid-card my-6 overflow-hidden rounded-lg border border-gray-200 bg-[#fcfbf8] dark:border-gray-800 dark:bg-gray-900/70"
    >
      <DiagramHeader
        title={title}
        copied={copied}
        onCopy={onCopySource}
        onZoom={() => setZoomOpen(true)}
        zoomButtonRef={zoomButtonRef}
      />
      <div
        data-mermaid-theme={mermaidTheme}
        onClick={() => {
          if (window.getSelection()?.toString()) return
          setZoomOpen(true)
        }}
        role="presentation"
        className={`w-full cursor-zoom-in overflow-x-auto p-4 transition-opacity ${isStaleTheme ? 'opacity-50' : ''}`.trim()}
      >
        <div
          style={mobileMinWidth ? { minWidth: `${mobileMinWidth}px` } : undefined}
          className="mx-auto [&_svg]:mx-auto [&_svg]:block"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
      {mobileMinWidth && (
        <p className="border-t border-gray-200/70 py-1.5 text-center font-mono text-[11px] text-gray-600 dark:border-gray-800/70 dark:text-gray-400 sm:hidden print:hidden">
          Swipe diagram sideways or tap Zoom &rarr;
        </p>
      )}
      <Lightbox
        open={zoomOpen}
        onOpenChange={setZoomOpen}
        returnFocusRef={zoomButtonRef}
        hideTrigger
        label={title ? `Zoom diagram: ${title}` : 'Zoom diagram'}
        modalCaption={title}
        modalBoxClassName="w-full max-w-5xl p-4 sm:p-6"
        renderModalContent={() => (
          <div className="space-y-2">
            <div data-mermaid-theme={mermaidTheme} className="w-full overflow-auto p-1 sm:p-0">
              <div
                style={mobileMinWidth ? { minWidth: `${mobileMinWidth}px` } : undefined}
                className="mx-auto [&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-h-[76vh] [&_svg]:max-w-full"
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            </div>
            {mobileMinWidth && (
              <p className="text-center font-mono text-[11px] text-gray-600 dark:text-gray-400 sm:hidden">
                Swipe sideways to inspect diagram &rarr;
              </p>
            )}
          </div>
        )}
      />
    </div>
  )
}
