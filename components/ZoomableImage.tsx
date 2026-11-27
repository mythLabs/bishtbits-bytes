'use client'

import { ComponentPropsWithoutRef, ReactNode, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ImageProps } from 'next/image'
import Image from './Image'

interface LightboxWrapperProps {
  alt: string
  previewSrc: string
  children: ReactNode
  renderModalMedia: () => ReactNode
}

function LightboxWrapper({ alt, children, renderModalMedia }: LightboxWrapperProps) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={alt ? `Zoom image: ${alt}` : 'Zoom image'}
        className="group relative my-2 inline-block max-w-full cursor-zoom-in overflow-hidden rounded-lg border border-transparent text-left align-middle transition hover:border-primary-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        {children}
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md bg-gray-950/75 px-2 py-1 text-[11px] font-medium text-gray-100 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
          Click to zoom
        </span>
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt || 'Expanded image preview'}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 rounded-lg border border-white/15 bg-gray-900/90 px-3 py-1.5 text-xs font-semibold text-gray-100 transition hover:bg-gray-800"
            >
              Esc / Close
            </button>
            <div
              role="presentation"
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] max-w-5xl overflow-hidden rounded-xl border border-white/10 bg-gray-900 shadow-2xl"
            >
              {renderModalMedia()}
            </div>
            {alt && <p className="mt-3 max-w-2xl text-center text-sm text-gray-300">{alt}</p>}
          </div>,
          document.body
        )}
    </>
  )
}

export function ZoomableMarkdownImage({
  alt = '',
  className = '',
  src = '',
  ...rest
}: ComponentPropsWithoutRef<'img'>) {
  const imageSrc = typeof src === 'string' ? src : ''

  return (
    <LightboxWrapper
      alt={alt}
      previewSrc={imageSrc}
      renderModalMedia={() => (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageSrc} alt={alt} className="max-h-[82vh] w-auto max-w-full object-contain" />
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`rounded-lg ${className}`.trim()}
        {...rest}
      />
    </LightboxWrapper>
  )
}

const ZoomableImage = ({ alt = '', className = '', src, ...rest }: ImageProps) => {
  const imageSrc = typeof src === 'string' ? src : ''

  return (
    <LightboxWrapper
      alt={alt}
      previewSrc={imageSrc}
      renderModalMedia={() =>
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
      <Image src={src} alt={alt} className={className} {...rest} />
    </LightboxWrapper>
  )
}

export default ZoomableImage
