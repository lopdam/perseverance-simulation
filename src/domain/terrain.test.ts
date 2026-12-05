import { describe, expect, it } from 'vitest'
import { scatterRocks } from './rocks'
import { columnMajor, createHeightFn, gridCoordinate, sampleHeights } from './terrain'

describe('terrain', () => {
  it('is deterministic for a seed', () => {
    expect(createHeightFn(7)(42.5, -40)).toBe(createHeightFn(7)(42.5, -40))
    expect(createHeightFn(7)(42.5, -40)).not.toBe(createHeightFn(8)(42.5, -40))
  })

  it('samples rows along z and columns along x', () => {
    const grid = sampleHeights((x, z) => x * 10 + z, 2, 4)
    expect(grid[0][2]).toBe(gridCoordinate(2, 2, 4) * 10 + gridCoordinate(0, 2, 4))
    expect(grid[0][2]).toBe(18)
  })

  it('reorders a grid column by column for the physics heightfield', () => {
    expect(columnMajor([[1, 2], [3, 4]])).toEqual([1, 3, 2, 4])
  })

  it('flattens the landing zone around the spawn point', () => {
    const height = createHeightFn(7)
    expect([0, 2, 5].every((r) => Math.abs(height(r, -r)) === 0)).toBe(true)
  })

  it('keeps the spawn area clear of rocks', () => {
    expect(scatterRocks(1, 500, 100).every(({ x, z }) => Math.hypot(x, z) > 6)).toBe(true)
  })
})
