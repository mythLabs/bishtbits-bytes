'use client'

import { ComponentPropsWithoutRef } from 'react'
import { ImageProps } from 'next/image'
import Image from './Image'
import Lightbox from './Lightbox'

export function ZoomableMarkdownImage({
  alt = '',
  className = '',
  src = '',
  ...rest
}: ComponentPropsWithoutRef<'img'>) {
  const imageSrc = typeof src === 'string' ? src : ''

  return (
    <Lightbox
      label={alt ? `Zoom image: ${alt}` : 'Zoom image'}
      modalCaption={alt || undefined}
      buttonClassName="my-2 inline-block max-w-full align-middle"
      renderModalContent={() => (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageSrc} alt={alt} className="max-h-[82vh] w-auto max-w-full object-contain" />
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-auto max-w-full rounded-lg ${className}`.trim()}
        {...rest}
      />
    </Lightbox>
  )
}

const ZoomableImage = ({ alt = '', className = '', src, fill, ...rest }: ImageProps) => {
  const imageSrc = typeof src === 'string' ? src : ''

  return (
    <Lightbox
      label={alt ? `Zoom image: ${alt}` : 'Zoom image'}
      modalCaption={alt || undefined}
      buttonClassName="my-2 inline-block max-w-full align-middle"
      renderModalContent={() =>
        imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageSrc} alt={alt} className="max-h-[82vh] w-auto max-w-full object-contain" />
        ) : (
          <Image
            src={src}
            alt={alt}
            className="max-h-[82vh] w-auto max-w-full object-contain"
            {...rest}
          />
        )
      }
    >
      <Image src={src} alt={alt} fill={fill} className={className} {...rest} />
    </Lightbox>
  )
}

export default ZoomableImage
