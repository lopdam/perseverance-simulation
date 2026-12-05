import { describe, expect, it } from 'vitest'
import { CHASE_ORBIT, orbitOffset, relaxOrbit, rotateOrbit, zoomOrbit } from './orbit'

describe('orbit', () => {
  it('places the chase view 9 m behind and 3 m above the look target', () => {
    const offset = orbitOffset(Math.PI / 2, CHASE_ORBIT)
    expect(offset.x).toBeCloseTo(-9)
    expect(offset.y).toBeCloseTo(3)
    expect(offset.z).toBeCloseTo(0)
  })

  it('clamps pitch and distance', () => {
    expect(rotateOrbit(CHASE_ORBIT, 0, 10).pitch).toBeLessThan(Math.PI / 2)
    expect(rotateOrbit(CHASE_ORBIT, 0, -10).pitch).toBeGreaterThan(0)
    expect(zoomOrbit(CHASE_ORBIT, 100).distance).toBe(25)
    expect(zoomOrbit(CHASE_ORBIT, 0.01).distance).toBe(4)
  })

  it('wraps yaw so it returns the short way', () => {
    expect(rotateOrbit(CHASE_ORBIT, 3 * Math.PI - 0.1, 0).yaw).toBeCloseTo(Math.PI - 0.1)
    expect(rotateOrbit(CHASE_ORBIT, Math.PI + 0.1, 0).yaw).toBeCloseTo(-Math.PI + 0.1)
  })

  it('relaxes back behind the rover and keeps the zoom', () => {
    const moved = zoomOrbit(rotateOrbit(CHASE_ORBIT, 2, 0.5), 1.5)
    const relaxed = Array.from({ length: 300 }).reduce<typeof moved>((orbit) => relaxOrbit(orbit, 1 / 60, 1.5), moved)
    expect(relaxed.yaw).toBeCloseTo(0, 2)
    expect(relaxed.pitch).toBeCloseTo(CHASE_ORBIT.pitch, 2)
    expect(relaxed.distance).toBe(moved.distance)
  })
})
