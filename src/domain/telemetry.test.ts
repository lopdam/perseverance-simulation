import { describe, expect, it } from 'vitest'
import { initialRover } from './rover'
import { LANDING_UTC, SOL_MS, solAt, toTelemetry } from './telemetry'

describe('telemetry', () => {
  it('counts sols from landing day as Sol 0', () => {
    expect(solAt(LANDING_UTC)).toBe(0)
    expect(solAt(LANDING_UTC + SOL_MS * 100.5)).toBe(100)
  })

  it('reports heading as a compass bearing and pitch and roll in degrees', () => {
    const telemetry = toTelemetry({ ...initialRover, heading: -Math.PI / 2, pitch: 0.1, roll: -0.2, speed: -2, y: 3 }, LANDING_UTC)
    expect(telemetry.headingDeg).toBeCloseTo(90)
    expect(telemetry.pitchDeg).toBeCloseTo(5.73, 1)
    expect(telemetry.rollDeg).toBeCloseTo(-11.46, 1)
    expect(telemetry.speed).toBe(2)
    expect(telemetry.elevation).toBe(3)
    expect(telemetry.utc).toBe(LANDING_UTC)
    expect(telemetry.lmstHours).toBeCloseTo(15.9, 0)
  })
})
