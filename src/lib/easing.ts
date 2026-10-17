import { ease } from '@/lib/motion'

type Bezier = readonly [number, number, number, number]

/**
 * GSAP takes an easing function, not a cubic-bezier array. This builds one from the motion
 * tokens, so GSAP and CSS ease along exactly the same curve and no easing plugin is needed.
 */
function cubicBezier([x1, y1, x2, y2]: Bezier): (progress: number) => number {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by

  const x = (t: number) => ((ax * t + bx) * t + cx) * t
  const y = (t: number) => ((ay * t + by) * t + cy) * t
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx

  return (progress) => {
    if (progress <= 0) return 0
    if (progress >= 1) return 1

    // Newton's method finds the curve parameter for this x; bisection covers flat slopes.
    let t = progress
    for (let i = 0; i < 8; i += 1) {
      const error = x(t) - progress
      if (Math.abs(error) < 1e-5) return y(t)
      const slope = dx(t)
      if (Math.abs(slope) < 1e-6) break
      t -= error / slope
    }
    let low = 0
    let high = 1
    t = progress
    while (low < high) {
      const value = x(t)
      if (Math.abs(value - progress) < 1e-5) break
      if (value < progress) low = t
      else high = t
      t = (low + high) / 2
    }
    return y(t)
  }
}

export const easeOut = cubicBezier(ease.out)
export const easeInOut = cubicBezier(ease.inOut)
