import { createElement } from 'react'
import type { ComponentType } from 'react'
import * as runtime from 'react/jsx-runtime'
import type { MDXComponents } from 'mdx/types'

interface MDXContentProps {
  code: string
  components?: MDXComponents
  [key: string]: unknown
}

type MDXComponent = ComponentType<{ components?: MDXComponents; [key: string]: unknown }>

const componentCache = new Map<string, MDXComponent>()

function getMDXComponent(code: string): MDXComponent {
  const cached = componentCache.get(code)
  if (cached) return cached

  const fn = new Function(code)
  const component = fn({ ...runtime }).default as MDXComponent
  componentCache.set(code, component)
  return component
}

/**
 * Evaluates and renders a Velite-compiled MDX function-body string.
 */
export default function MDXContent({ code, components, ...rest }: MDXContentProps) {
  return createElement(getMDXComponent(code), { components, ...rest })
}
