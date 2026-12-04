import { ReactElement, ReactNode, isValidElement } from 'react'
import CodeBlock from './CodeBlock'
import Mermaid from './Mermaid'

interface PreProps {
  children?: ReactNode
  className?: string
  'data-title'?: string
}

function getLanguageFromClassName(className = ''): string | null {
  const match = className.match(/language-([a-zA-Z0-9_-]+)/)
  if (!match) return null
  const lang = match[1].toLowerCase()
  return lang === 'text' || lang === 'plaintext' ? null : lang
}

function getLanguageLabel(preClassName: string | undefined, children: ReactNode): string | null {
  const fromPre = getLanguageFromClassName(preClassName)
  if (fromPre) return fromPre
  if (!isValidElement(children)) return null
  const el = children as ReactElement<{ className?: string }>
  return getLanguageFromClassName(el.props?.className)
}

function getTitle(preTitle: string | undefined, children: ReactNode): string | null {
  if (preTitle) return preTitle
  if (!isValidElement(children)) return null
  const el = children as ReactElement<{ 'data-title'?: string }>
  return el.props?.['data-title'] ?? null
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>
    return extractText(el.props?.children)
  }
  return ''
}

export default function Pre({ children, className, 'data-title': dataTitle }: PreProps) {
  const language = getLanguageLabel(className, children)
  const title = getTitle(dataTitle, children)

  if (language === 'mermaid') {
    return <Mermaid title={title ?? undefined} chart={extractText(children)} />
  }

  return (
    <CodeBlock language={language} title={title}>
      {children}
    </CodeBlock>
  )
}
