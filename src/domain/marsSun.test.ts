import { describe, expect, it } from 'vitest'
import { daylight, JEZERO, marsClock, marsSun, sunDirection } from './marsSun'
import { LANDING_UTC } from './telemetry'

const HOUR_MS = 3_600_000
const SOL_MS = 88_775_244
const RAD = Math.PI / 180

describe('marsClock', () => {
  it('matches the Mars24 reference epoch', () => {
    const clock = marsClock(Date.UTC(2000, 0, 6), 0)
    expect(clock.lmstHours).toBeCloseTo(23.994, 1)
    expect(clock.solarLongitudeDeg).toBeCloseTo(277.19, 1)
  })

  it('puts the Perseverance landing in the Jezero afternoon', () => {
    expect(marsClock(LANDING_UTC, JEZERO.lonEastDeg).lmstHours).toBeCloseTo(15.9, 0)
  })
})

describe('marsSun', () => {
  const samples = Array.from({ length: 96 }, (_, i) => LANDING_UTC + (i * SOL_MS) / 96)
  const highest = samples.reduce((best, ms) => (marsSun(ms, JEZERO).elevation > marsSun(best, JEZERO).elevation ? ms : best))

  it('peaks at local noon in the southern sky', () => {
    expect(marsClock(highest, JEZERO.lonEastDeg).ltstHours).toBeCloseTo(12, 0)
    expect(marsSun(highest, JEZERO).azimuth).toBeCloseTo(Math.PI, 0)
  })

  it('rises in the east and is down at local midnight', () => {
    const morning = samples.find((ms) => Math.abs(marsClock(ms, JEZERO.lonEastDeg).ltstHours - 8) < 0.3) ?? 0
    const midnight = highest + SOL_MS / 2
    expect(sunDirection(marsSun(morning, JEZERO)).x).toBeLessThan(0)
    expect(marsSun(midnight, JEZERO).elevation).toBeLessThan(0)
    expect(marsSun(highest + HOUR_MS, JEZERO).elevation).toBeLessThan(marsSun(highest, JEZERO).elevation)
  })
})

describe('sunDirection', () => {
  it('points straight up at the zenith and north at zero azimuth', () => {
    expect(sunDirection({ elevation: Math.PI / 2, azimuth: 0 }).y).toBeCloseTo(1)
    expect(sunDirection({ elevation: 0, azimuth: 0 }).z).toBeCloseTo(1)
  })
})

describe('daylight', () => {
  it('goes from night to full day across twilight', () => {
    expect(daylight(-10 * RAD)).toBe(0)
    expect(daylight(30 * RAD)).toBe(1)
    expect(daylight(2 * RAD)).toBeCloseTo(0.5)
  })
})
