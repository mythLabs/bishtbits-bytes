import type { MDXComponents } from 'mdx/types'
import Callout from './Callout'
import DatabasePicker from './DatabasePicker'
import DeepDive from './DeepDive'
import { H2, H3, H4 } from './Heading'
import CustomLink from './Link'
import Mermaid from './Mermaid'
import Pre from './Pre'
import TOCInline from './TOCInline'
import TableWrapper from './TableWrapper'
import TlsReadinessChecker from './TlsReadinessChecker'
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
  Callout,
  DeepDive,
  Mermaid,
  DatabasePicker,
  TlsReadinessChecker,
}
