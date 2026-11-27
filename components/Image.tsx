import NextImage, { ImageProps } from 'next/image'

const Image = ({ sizes, width, ...rest }: ImageProps) => {
  const numericWidth = typeof width === 'number' ? width : Number(width)
  const isSmallFixed = !Number.isNaN(numericWidth) && numericWidth > 0 && numericWidth <= 128
  const resolvedSizes = sizes ?? (isSmallFixed ? undefined : '(max-width: 768px) 100vw, 768px')

  return <NextImage width={width} sizes={resolvedSizes} {...rest} />
}

export default Image
