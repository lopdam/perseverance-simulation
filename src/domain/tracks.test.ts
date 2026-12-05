import { describe, expect, it } from 'vitest'
import { appendTrackPoint, ribbon } from './tracks'

const UP = { x: 0, y: 1, z: 0 }
const at = (z: number) => ({ x: 0, y: 0, z, normal: UP })

describe('tracks', () => {
  it('adds a point only after the wheel moves far enough', () => {
    const first = appendTrackPoint([], at(0), 0.1, 10)
    expect(appendTrackPoint(first, at(0.05), 0.1, 10)).toBe(first)
    expect(appendTrackPoint(first, at(0.2), 0.1, 10).at(-1)?.distance).toBeCloseTo(0.2)
  })

  it('drops the oldest points past the cap', () => {
    const track = [0, 1, 2, 3, 4].reduce((all, z) => appendTrackPoint(all, at(z), 0.1, 3), appendTrackPoint([], at(-1), 0.1, 3))
    expect(track.map(({ z }) => z)).toEqual([2, 3, 4])
  })

  it('builds a ribbon as wide as the wheel, lifted along the normal', () => {
    const track = appendTrackPoint(appendTrackPoint([], at(0), 0.1, 10), at(1), 0.1, 10)
    const mesh = ribbon(track, 0.2, 0.01, 0.5)
    expect(mesh.positions).toHaveLength(12)
    expect(mesh.indices).toEqual([0, 2, 1, 1, 2, 3])
    expect(Math.abs(mesh.positions[0] - mesh.positions[3])).toBeCloseTo(0.4)
    expect(mesh.positions[1]).toBeCloseTo(0.01)
    expect(mesh.uvs.at(-1)).toBeCloseTo(2)
  })

  it('faces the ribbon up so it is not culled', () => {
    const track = appendTrackPoint(appendTrackPoint([], at(0), 0.1, 10), at(1), 0.1, 10)
    const { positions: p, indices: [a, b, c] } = ribbon(track, 0.2, 0, 1)
    const u = [p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]]
    const v = [p[c * 3] - p[a * 3], p[c * 3 + 1] - p[a * 3 + 1], p[c * 3 + 2] - p[a * 3 + 2]]
    expect(u[2] * v[0] - u[0] * v[2]).toBeGreaterThan(0)
  })
})
