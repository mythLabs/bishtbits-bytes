'use client'

import { ReactElement, ReactNode, isValidElement, useRef, useState } from 'react'
import Mermaid from './Mermaid'

interface CodeBlockProps {
  children?: ReactNode
}

function getLanguageLabel(children: ReactNode): string | null {
  if (!isValidElement(children)) return null
  const el = children as ReactElement<{ className?: string }>
  const className = el.props?.className || ''
  const match = className.match(/language-([a-zA-Z0-9_-]+)/)
  if (!match) return null
  const lang = match[1].toLowerCase()
  return lang === 'text' || lang === 'plaintext' ? null : lang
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

export default function CodeBlock({ children }: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const language = getLanguageLabel(children)

  if (language === 'mermaid') {
    return <Mermaid chart={extractText(children)} />
  }

  const onCopy = () => {
    const text = preRef.current?.textContent ?? ''
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="group relative">
      <div className="absolute right-2 top-2 z-10 flex items-center gap-1.5">
        {language && (
          <span className="rounded bg-gray-800/90 px-2 py-0.5 font-mono text-xs text-gray-300">
            {language}
          </span>
        )}
        <button
          type="button"
          aria-label="Copy code"
          onClick={onCopy}
          className={`flex h-7 items-center justify-center gap-1 rounded border bg-gray-800/90 px-1.5 text-xs transition focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 ${
            copied
              ? 'border-green-400 text-green-400 opacity-100'
              : 'border-gray-600 text-gray-300 hover:border-gray-400 hover:text-white'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            className="h-4 w-4"
          >
            {copied ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            )}
          </svg>
          {copied && <span className="font-sans font-medium">Copied</span>}
        </button>
      </div>
      <pre ref={preRef} className={language ? '!pr-28' : '!pr-20'}>
        {children}
      </pre>
    </div>
  )
}
