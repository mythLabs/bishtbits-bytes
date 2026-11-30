import { readFile } from 'fs/promises'
import path from 'path'

type OgFontOption = {
  name: string
  data: ArrayBuffer
  weight: 500 | 700
  style: 'normal'
}

let cachedFontsPromise: Promise<OgFontOption[]> | null = null
let cachedLogoPromise: Promise<string> | null = null

async function loadOgFonts(): Promise<OgFontOption[]> {
  const fontsDir = path.join(process.cwd(), 'app', 'fonts')
  const [mediumBuf, boldBuf] = await Promise.all([
    readFile(path.join(fontsDir, 'SpaceGrotesk-Medium.ttf')),
    readFile(path.join(fontsDir, 'SpaceGrotesk-Bold.ttf')),
  ])

  const toArrayBuffer = (buf: Buffer): ArrayBuffer =>
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer

  return [
    {
      name: 'Space Grotesk',
      data: toArrayBuffer(mediumBuf),
      weight: 500,
      style: 'normal',
    },
    {
      name: 'Space Grotesk',
      data: toArrayBuffer(boldBuf),
      weight: 700,
      style: 'normal',
    },
  ]
}

/**
 * Loads bundled Space Grotesk fonts for Open Graph image generation, caching in memory.
 */
export function getOgFonts(): Promise<OgFontOption[]> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = loadOgFonts()
  }
  return cachedFontsPromise
}

/**
 * Loads the brand logo PNG as a cached base64 data URI for Open Graph cards.
 */
export function getBrandLogoDataUri(): Promise<string> {
  if (!cachedLogoPromise) {
    const logoPath = path.join(process.cwd(), 'public', 'static', 'images', 'logo.png')
    cachedLogoPromise = readFile(logoPath).then(
      (buf) => `data:image/png;base64,${buf.toString('base64')}`
    )
  }
  return cachedLogoPromise
}
