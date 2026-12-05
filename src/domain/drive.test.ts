import { describe, expect, it } from 'vitest'
import { DRIVE, driveCommand, type WheelMount } from './drive'

const wheel = (x: number, z: number, steerable: boolean): WheelMount => ({ x, y: 0.26, z, radius: 0.26, steerable })
const WHEELS = [
  wheel(1.2, 1.2, true),
  wheel(1.2, 0, false),
  wheel(1.2, -1.2, true),
  wheel(-1.2, 1.2, true),
  wheel(-1.2, 0, false),
  wheel(-1.2, -1.2, true),
]
const STOPPED = { speed: 0, yawRate: 0 }

describe('driveCommand', () => {
  it('drives straight with every wheel pushing forward', () => {
    const commands = driveCommand({ throttle: 1, steer: 0 }, STOPPED, WHEELS)
    expect(commands.every(({ steering }) => steering === 0)).toBe(true)
    expect(commands.every(({ engineForce }) => engineForce > 0)).toBe(true)
  })

  it('turns in place with corners tangent and the two sides pushing opposite ways', () => {
    const commands = driveCommand({ throttle: 0, steer: 1 }, STOPPED, WHEELS)
    expect(Math.abs(commands[0].steering)).toBeCloseTo(Math.PI / 4)
    expect(commands[0].steering).toBeCloseTo(-commands[2].steering)
    expect(commands[1].steering).toBe(0)
    expect(Math.sign(commands[1].engineForce)).toBe(-Math.sign(commands[4].engineForce))
  })

  it('steers front and rear corners opposite ways while driving', () => {
    const commands = driveCommand({ throttle: 1, steer: 1 }, STOPPED, WHEELS)
    expect(commands[0].steering).toBeGreaterThan(0)
    expect(commands[2].steering).toBeLessThan(0)
  })

  it('pushes back when faster than the target speed', () => {
    const commands = driveCommand({ throttle: 1, steer: 0 }, { speed: DRIVE.maxSpeed * 2, yawRate: 0 }, WHEELS)
    expect(commands.every(({ engineForce }) => engineForce < 0)).toBe(true)
  })

  it('holds the brakes with no input', () => {
    const commands = driveCommand({ throttle: 0, steer: 0 }, STOPPED, WHEELS)
    expect(commands.every(({ brake, engineForce }) => brake > 0 && engineForce === 0)).toBe(true)
  })
})
