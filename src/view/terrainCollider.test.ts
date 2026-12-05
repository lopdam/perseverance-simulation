import RAPIER from '@dimforge/rapier3d-compat'
import { beforeAll, describe, expect, it } from 'vitest'
import { columnMajor, gridCoordinate, heightAt, sampleHeights } from '../domain/terrain'

const SEGMENTS = 16
const SIZE = 64

const groundUnder = (world: RAPIER.World, x: number, z: number) => {
  const hit = world.castRay(new RAPIER.Ray({ x, y: 100, z }, { x: 0, y: -1, z: 0 }), 200, true)
  return hit ? 100 - hit.timeOfImpact : Number.NaN
}

describe('terrain collider', () => {
  let world: RAPIER.World

  beforeAll(async () => {
    await RAPIER.init()
    world = new RAPIER.World({ x: 0, y: -3.71, z: 0 })
    const heights = new Float32Array(columnMajor(sampleHeights(heightAt, SEGMENTS, SIZE)))
    world.createCollider(RAPIER.ColliderDesc.heightfield(SEGMENTS, SEGMENTS, heights, { x: SIZE, y: 1, z: SIZE }))
    world.step()
  })

  it('matches the rendered height at every grid vertex', () => {
    const vertices = [1, 5, 9, 14].flatMap((row) => [2, 7, 11].map((column) => ({ row, column })))
    vertices.forEach(({ row, column }) => {
      const x = gridCoordinate(column, SEGMENTS, SIZE)
      const z = gridCoordinate(row, SEGMENTS, SIZE)
      expect(groundUnder(world, x, z)).toBeCloseTo(heightAt(x, z), 3)
    })
  })
})
