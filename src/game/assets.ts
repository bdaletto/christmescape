// The images already in design/assets/, by their path from there ('doudou-0.webp', 'portraits/mimoune-fiere.webp').
const urls = import.meta.glob<string>('../../design/assets/**/*.{png,webp,jpg}', { query: '?url', import: 'default', eager: true })

/** The URL of an image of design/assets/, or undefined while it is not in the repo (no request lost). */
export function assetUrl(name: string): string | undefined {
  return urls[`../../design/assets/${name}`]
}

/** Asks the browser for an image before it shows, so that it is in the cache by then; nothing for a missing one. */
export function preload(url: string | undefined): void {
  if (url) new Image().src = url
}
