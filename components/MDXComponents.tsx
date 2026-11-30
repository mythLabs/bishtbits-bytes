import type { MDXComponents } from 'mdx/types'
import BlogNewsletterForm from './BlogNewsletterForm'
import Callout from './Callout'
import { H2, H3, H4 } from './Heading'
import CustomLink from './Link'
import Mermaid from './Mermaid'
import Pre from './Pre'
import TOCInline from './TOCInline'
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
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
  Callout,
  Mermaid,
}
