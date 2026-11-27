'use client'

import { useEffect, useId, useState } from 'react'
import { useTheme } from 'next-themes'

interface MermaidProps {
  chart: string
}

export default function Mermaid({ chart }: MermaidProps) {
  const rawId = useId()
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const { resolvedTheme } = useTheme()
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<boolean>(false)

  useEffect(() => {
    let cancelled = false

    async function renderDiagram() {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          theme: resolvedTheme === 'dark' ? 'dark' : 'default',
          securityLevel: 'strict',
        })
        const { svg: renderedSvg } = await mermaid.render(diagramId, chart.trim())
        if (!cancelled) {
          setSvg(renderedSvg)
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
  }, [chart, diagramId, resolvedTheme])

  if (error || !svg) {
    return (
      <pre className="my-6 overflow-x-auto rounded-lg border border-gray-200 p-4 text-sm dark:border-gray-800">
        <code>{chart.trim()}</code>
      </pre>
    )
  }

  return (
    <div
      className="my-6 flex justify-center overflow-x-auto rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900/60"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
