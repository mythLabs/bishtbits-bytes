'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import Lightbox from './Lightbox'

interface MermaidProps {
  chart: string
}

const svgCache = new Map<string, string>()

export default function Mermaid({ chart }: MermaidProps) {
  const rawId = useId()
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const { resolvedTheme } = useTheme()
  const mermaidTheme = resolvedTheme === 'dark' ? 'dark' : 'default'
  const trimmedChart = chart.trim()
  const cacheKey = `${mermaidTheme}:${trimmedChart}`

  const containerRef = useRef<HTMLDivElement>(null)
  const [shouldRender, setShouldRender] = useState<boolean>(() => Boolean(svgCache.get(cacheKey)))
  const [svgState, setSvgState] = useState<{ key: string; html: string }>(() => {
    const initial = svgCache.get(cacheKey)
    return initial ? { key: cacheKey, html: initial } : { key: '', html: '' }
  })
  const [error, setError] = useState<boolean>(false)
  const svg = svgState.key === cacheKey ? svgState.html : (svgCache.get(cacheKey) ?? svgState.html)
  const isStaleTheme = Boolean(svg) && svgState.key !== cacheKey && !svgCache.has(cacheKey)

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
    if (!shouldRender) return

    const cached = svgCache.get(cacheKey)
    if (cached) {
      setSvgState({ key: cacheKey, html: cached })
      setError(false)
      return
    }

    let cancelled = false

    async function renderDiagram() {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          theme: mermaidTheme,
          securityLevel: 'strict',
        })
        const { svg: renderedSvg } = await mermaid.render(diagramId, trimmedChart)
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
  }, [cacheKey, diagramId, mermaidTheme, shouldRender, trimmedChart])

  if (error) {
    return (
      <pre className="my-6 overflow-x-auto rounded-lg border border-gray-200 p-4 text-sm dark:border-gray-800">
        <code>{trimmedChart}</code>
      </pre>
    )
  }

  if (!svg) {
    return (
      <div
        ref={containerRef}
        role="status"
        aria-label="Rendering diagram"
        className="my-6 flex min-h-[180px] items-center justify-center rounded-lg border border-gray-200 bg-gray-50/70 p-6 text-xs font-medium text-gray-500 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-400"
      >
        <span className="motion-safe:animate-pulse">Rendering diagram…</span>
      </div>
    )
  }

  return (
    <div className="my-6">
      <Lightbox
        label="Zoom diagram"
        buttonClassName="mermaid-card flex w-full justify-center border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900/60"
        modalBoxClassName="w-full max-w-5xl p-6"
        renderModalContent={() => (
          <div
            data-mermaid-theme={mermaidTheme}
            className="flex min-h-[240px] w-full items-center justify-center overflow-auto [&_svg]:max-h-[78vh] [&_svg]:w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        )}
      >
        <div
          data-mermaid-theme={mermaidTheme}
          className={`flex w-full justify-center overflow-x-auto transition-opacity ${isStaleTheme ? 'opacity-50' : ''}`.trim()}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </Lightbox>
    </div>
  )
}
