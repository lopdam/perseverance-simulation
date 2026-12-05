import { describe, expect, it } from 'vitest'
import { tiltStatus } from './attitude'

describe('tiltStatus', () => {
  it('rates the larger of pitch and roll', () => {
    expect(tiltStatus(3, -4)).toBe('nominal')
    expect(tiltStatus(-16, 2)).toBe('caution')
    expect(tiltStatus(5, 25)).toBe('warning')
  })
})
