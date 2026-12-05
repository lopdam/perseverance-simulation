import { describe, expect, it } from 'vitest'
import { boundsOf, partitionTriangles, wheelSlot } from './splitWheels'

describe('splitWheels', () => {
  it('assigns side and front/middle/rear slots', () => {
    expect(wheelSlot(1, 1.2, 0.4)).toBe(0)
    expect(wheelSlot(1, 0, 0.4)).toBe(1)
    expect(wheelSlot(1, -1.2, 0.4)).toBe(2)
    expect(wheelSlot(-1, 1.2, 0.4)).toBe(3)
    expect(wheelSlot(-1, -1.2, 0.4)).toBe(5)
  })

  it('groups each triangle by its centroid', () => {
    const positions = [1, 0, 1, 1.1, 0, 1.2, 1, 0.2, 1.1, -1, 0, -1, -1.1, 0, -1.2, -1, 0.2, -1.1]
    const groups = partitionTriangles(positions, [0, 1, 2, 3, 4, 5], (x, z) => wheelSlot(x, z, 0.4))
    expect(groups[0]).toEqual([0, 1, 2])
    expect(groups[5]).toEqual([3, 4, 5])
    expect(groups.filter((group) => group.length === 0)).toHaveLength(4)
  })

  it('measures bounds over the listed vertices only', () => {
    const bounds = boundsOf([0, 0, 0, 2, 4, 6, 100, 100, 100], [0, 1])
    expect(bounds).toEqual({ min: [0, 0, 0], max: [2, 4, 6] })
  })
})
