// What jsdom lacks and the mock-up scene calls: matchMedia, a 2D canvas context, document.fonts.

window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList

// A 2D context whose methods do nothing; plain properties (fillStyle, globalAlpha) are stored as set.
const noop = () => {}
HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy({} as Record<string | symbol, unknown>, {
    get: (target, key) => (key in target ? target[key] : noop),
  })
} as unknown as HTMLCanvasElement['getContext']

Object.defineProperty(document, 'fonts', {
  configurable: true,
  value: { ready: Promise.resolve() },
})
