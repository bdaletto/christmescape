import { useEffect, useRef } from 'react'

const COUNT = 170
const DURATION = 5000

/**
 * One burst of confetti over the screen, on mount, for 5 s (confetti() of design/mockups/ui.js); stopped on unmount,
 * nothing under prefers-reduced-motion, nothing drawn without a 2d context (jsdom).
 */
export function Confetti() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvas.current
    if (!cv || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const W = innerWidth
    const H = innerHeight
    const dpr = Math.min(devicePixelRatio || 1, 2)
    cv.width = W * dpr
    cv.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const root = getComputedStyle(document.documentElement)
    const colours = ['--color-primary', '--decor-red-light', '--decor-green-light', '--color-text', '--color-accent']
      .map(name => root.getPropertyValue(name).trim())
      .filter(Boolean)
    const bits = Array.from({ length: COUNT }, () => {
      const a = Math.random() * Math.PI * 2
      const v = 6 + Math.random() * 10
      return {
        x: W / 2,
        y: H * 0.45,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 6,
        r: 4 + Math.random() * 6,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.4,
        c: colours[Math.floor(Math.random() * colours.length)],
      }
    })
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      ctx.clearRect(0, 0, W, H)
      if (now - t0 >= DURATION) return
      for (const b of bits) {
        b.vy += 0.25
        b.vx *= 0.99
        b.x += b.vx
        b.y += b.vy
        b.rot += b.vr
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.rot)
        ctx.fillStyle = b.c
        ctx.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2)
        ctx.restore()
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      ctx.clearRect(0, 0, W, H)
    }
  }, [])

  return <canvas id="confetti" ref={canvas} aria-hidden="true" />
}
