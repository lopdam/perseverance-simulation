import { describe, expect, it } from 'vitest'
import { headingTicks, wrapDegrees } from './headingTape'

describe('headingTicks', () => {
  it('centers the tape on the heading and labels cardinals', () => {
    const ticks = headingTicks(0, 90, 15)
    expect(ticks.map(({ deg }) => deg)).toEqual([315, 330, 345, 0, 15, 30, 45])
    expect(ticks.find(({ deg }) => deg === 0)).toEqual({ deg: 0, offset: 0, label: 'N' })
    expect(ticks.find(({ deg }) => deg === 330)?.label).toBe('330')
    expect(ticks.find(({ deg }) => deg === 15)?.label).toBeNull()
  })

  it('keeps offsets inside the visible span', () => {
    expect(headingTicks(97, 90, 15).every(({ offset }) => offset >= -0.5 && offset <= 0.5)).toBe(true)
  })

  it('wraps negative and large angles', () => {
    expect(wrapDegrees(-90)).toBe(270)
    expect(wrapDegrees(720)).toBe(0)
  })
})
