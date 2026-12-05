export type HeadingTick = { deg: number; offset: number; label: string | null }

const CARDINALS: Record<number, string> = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }
const NUMBERED_EVERY = 30

export const wrapDegrees = (deg: number) => ((deg % 360) + 360) % 360

const labelFor = (deg: number) => CARDINALS[deg] ?? (deg % NUMBERED_EVERY === 0 ? String(deg) : null)

export const headingTicks = (headingDeg: number, spanDeg: number, stepDeg: number): HeadingTick[] => {
  const first = Math.ceil((headingDeg - spanDeg / 2) / stepDeg) * stepDeg
  const count = Math.floor((headingDeg + spanDeg / 2 - first) / stepDeg) + 1
  return Array.from({ length: count }, (_, i) => {
    const raw = first + i * stepDeg
    const deg = wrapDegrees(raw)
    return { deg, offset: (raw - headingDeg) / spanDeg, label: labelFor(deg) }
  })
}
