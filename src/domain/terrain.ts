import { createNoise2D } from 'simplex-noise'
import { seededRandom } from './random'

export type HeightFn = (x: number, z: number) => number

export const TERRAIN_SIZE = 400
export const TERRAIN_SEGMENTS = 256
export const TERRAIN_SEED = 2020

const OCTAVES = [
  { frequency: 0.006, amplitude: 7 },
  { frequency: 0.025, amplitude: 1.2 },
  { frequency: 0.09, amplitude: 0.25 },
]

const LANDING_ZONE = { flat: 8, blend: 30 }

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export const createHeightFn = (seed: number): HeightFn => {
  const noise = createNoise2D(seededRandom(seed))
  return (x, z) =>
    smoothstep(LANDING_ZONE.flat, LANDING_ZONE.blend, Math.hypot(x, z)) *
    OCTAVES.reduce((height, { frequency, amplitude }) => height + noise(x * frequency, z * frequency) * amplitude, 0)
}

export const heightAt = createHeightFn(TERRAIN_SEED)

export const gridCoordinate = (index: number, segments: number, size: number) => (index / segments - 0.5) * size

export const sampleHeights = (height: HeightFn, segments: number, size: number): number[][] =>
  Array.from({ length: segments + 1 }, (_, row) =>
    Array.from({ length: segments + 1 }, (_, column) =>
      height(gridCoordinate(column, segments, size), gridCoordinate(row, segments, size)),
    ),
  )

export const columnMajor = (grid: number[][]) => grid[0].flatMap((_, column) => grid.map((row) => row[column]))
