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

function DiagramHeader({
  title,
  copied,
  onCopy,
}: {
  title?: string
  copied: boolean
  onCopy: () => void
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
          <span className="font-mono font-medium text-gray-500 dark:text-gray-400">mermaid</span>
        )}
      </div>
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? 'Copied diagram source' : 'Copy diagram source'}
        className={`flex h-6 shrink-0 items-center gap-1 rounded border px-2 font-sans text-xs font-medium transition print:hidden ${
          copied
            ? 'border-emerald-500/70 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/70 dark:text-emerald-300'
            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:text-white'
        }`}
      >
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  )
}

export default function Mermaid({ chart, title }: MermaidProps) {
  const rawId = useId()
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const { resolvedTheme } = useTheme()
  const themeReady = resolvedTheme === 'light' || resolvedTheme === 'dark'
  const mermaidTheme = resolvedTheme === 'dark' ? 'dark' : 'default'
  const trimmedChart = chart.trim()
  const cacheKey = `${mermaidTheme}:${trimmedChart}`

  const containerRef = useRef<HTMLDivElement>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [copied, setCopied] = useState(false)
  const [shouldRender, setShouldRender] = useState<boolean>(() => Boolean(svgCache.get(cacheKey)))
  const [svgState, setSvgState] = useState<{ key: string; html: string }>(() => {
    const initial = svgCache.get(cacheKey)
    return initial ? { key: cacheKey, html: initial } : { key: '', html: '' }
  })
  const [error, setError] = useState<boolean>(false)
  const svg = svgState.key === cacheKey ? svgState.html : (svgCache.get(cacheKey) ?? svgState.html)
  const isStaleTheme = Boolean(svg) && svgState.key !== cacheKey && !svgCache.has(cacheKey)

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
    if (!shouldRender || !themeReady) return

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
            theme: mermaidTheme === 'dark' ? 'dark' : 'base',
            themeVariables:
              mermaidTheme === 'dark'
                ? {
                    background: '#1c1917',
                    primaryColor: '#292524',
                    primaryBorderColor: '#57534e',
                    primaryTextColor: '#f5f5f4',
                    lineColor: '#a8a29e',
                    edgeLabelBackground: '#1c1917',
                  }
                : {
                    background: '#fcfbf8',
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
          const { svg: output } = await mermaid.render(`${diagramId}-${mermaidTheme}`, trimmedChart)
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
  }, [cacheKey, diagramId, mermaidTheme, shouldRender, themeReady, trimmedChart])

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
        <div className="flex min-h-[180px] items-center justify-center p-6 text-xs font-medium text-gray-500 dark:text-gray-400">
          <span className="motion-safe:animate-pulse">Rendering diagram…</span>
        </div>
      </div>
    )
  }

  return (
    <div
      data-mermaid-theme={mermaidTheme}
      className="mermaid-card my-6 overflow-hidden rounded-lg border border-gray-200 bg-[#fcfbf8] dark:border-gray-800 dark:bg-gray-900/70"
    >
      <DiagramHeader title={title} copied={copied} onCopy={onCopySource} />
      <Lightbox
        label={title ? `Zoom diagram: ${title}` : 'Zoom diagram'}
        modalCaption={title}
        buttonClassName="flex w-full flex-col items-stretch rounded-none border-0 bg-transparent"
        modalBoxClassName="w-full max-w-5xl p-6"
        renderModalContent={() => (
          <div className="space-y-2">
            <div
              data-mermaid-theme={mermaidTheme}
              className="flex min-h-[240px] w-full items-center justify-start overflow-auto p-2 sm:justify-center sm:p-0 [&_svg]:h-auto [&_svg]:max-h-[74vh] [&_svg]:min-w-[480px] sm:[&_svg]:min-w-0 sm:[&_svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
            <p className="text-center font-mono text-[11px] text-gray-500 dark:text-gray-400 sm:hidden">
              Swipe sideways to inspect diagram &rarr;
            </p>
          </div>
        )}
      >
        <div
          data-mermaid-theme={mermaidTheme}
          className={`flex w-full justify-center overflow-x-auto p-4 transition-opacity ${isStaleTheme ? 'opacity-50' : ''}`.trim()}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </Lightbox>
    </div>
  )
}
