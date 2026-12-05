import { seededRandom } from './random'

export type Rock = { x: number; z: number; scale: number; rotation: number }

const CLEAR_RADIUS = 6

export const scatterRocks = (seed: number, count: number, area: number): Rock[] => {
  const random = seededRandom(seed)
  return Array.from({ length: count }, () => ({
    x: (random() - 0.5) * area,
    z: (random() - 0.5) * area,
    scale: 0.15 + random() ** 3 * 1.2,
    rotation: random() * Math.PI * 2,
  })).filter(({ x, z }) => Math.hypot(x, z) > CLEAR_RADIUS)
}
