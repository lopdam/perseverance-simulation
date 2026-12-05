import { describe, expect, it } from 'vitest'
import { initialRover, nextRoverState, orientation } from './rover'

const yaw = (angle: number) => ({ x: 0, y: Math.sin(angle / 2), z: 0, w: Math.cos(angle / 2) })
const pitchUp = (angle: number) => ({ x: -Math.sin(angle / 2), y: 0, z: 0, w: Math.cos(angle / 2) })

describe('orientation', () => {
  it('reads heading from a yaw rotation', () => {
    expect(orientation(yaw(Math.PI / 2)).heading).toBeCloseTo(Math.PI / 2)
  })

  it('reads a nose-up pitch as positive', () => {
    expect(orientation(pitchUp(0.2)).pitch).toBeCloseTo(0.2)
  })
})

describe('nextRoverState', () => {
  it('measures speed along the rover forward axis', () => {
    const state = nextRoverState(initialRover, { x: 0, y: 0, z: 0 }, yaw(Math.PI / 2), { x: 2, y: 0, z: 0 })
    expect(state.speed).toBeCloseTo(2)
  })

  it('accumulates horizontal distance and ignores jitter', () => {
    const moved = nextRoverState(initialRover, { x: 3, y: 1, z: 4 }, yaw(0), { x: 0, y: 0, z: 0 })
    expect(moved.distance).toBeCloseTo(5)
    const jitter = nextRoverState(moved, { x: 3.0001, y: 1, z: 4 }, yaw(0), { x: 0, y: 0, z: 0 })
    expect(jitter.distance).toBeCloseTo(5)
  })
})
