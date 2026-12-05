import { describe, expect, it } from 'vitest'
import { JEZERO, marsClock } from './marsSun'
import { SOL_MS } from './telemetry'
import { MARS_HOUR_MS, offsetLabel, offsetToLmst, travelOffsetMs } from './timeTravel'

describe('offsetToLmst', () => {
  it('moves forward or back by the shortest way', () => {
    expect(offsetToLmst(12, 2, 0)).toBeCloseTo(10)
    expect(offsetToLmst(12, 20, 0)).toBeCloseTo(-8)
    expect(offsetToLmst(12, 23, 3)).toBeCloseTo(-8)
  })

  it('lands the Jezero clock on the target', () => {
    const now = Date.UTC(2026, 11, 5, 3)
    const offset = offsetToLmst(12, marsClock(now, JEZERO.lonEastDeg).lmstHours, 0)
    expect(marsClock(now + travelOffsetMs(offset), JEZERO.lonEastDeg).lmstHours).toBeCloseTo(12, 2)
  })
})

describe('travelOffsetMs', () => {
  it('uses Mars hours', () => {
    expect(travelOffsetMs(24)).toBe(SOL_MS)
    expect(MARS_HOUR_MS).toBeGreaterThan(3_600_000)
  })
})

describe('offsetLabel', () => {
  it('names live time and signed offsets', () => {
    expect(offsetLabel(0)).toBe('Live')
    expect(offsetLabel(6.25)).toBe('+6h 15m')
    expect(offsetLabel(-3)).toBe('−3h 00m')
  })
})
