import TOCInline from 'pliny/ui/TOCInline'
import BlogNewsletterForm from 'pliny/ui/BlogNewsletterForm'
import type { MDXComponents } from 'mdx/types'
import Callout from './Callout'
import CodeBlock from './CodeBlock'
import { H2, H3, H4 } from './Heading'
import CustomLink from './Link'
import Mermaid from './Mermaid'
import TableWrapper from './TableWrapper'
import ZoomableImage, { ZoomableMarkdownImage } from './ZoomableImage'

export const components: MDXComponents = {
  Image: ZoomableImage,
  img: ZoomableMarkdownImage,
  TOCInline,
  a: CustomLink,
  h2: H2,
  h3: H3,
  h4: H4,
  pre: CodeBlock,
  table: TableWrapper,
  BlogNewsletterForm,
  Callout,
  Mermaid,
}
