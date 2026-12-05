import { describe, expect, it } from 'vitest'
import { sparklinePath } from './sparkline'

const options = { width: 100, height: 10, windowMs: 1000, now: 1000, buckets: 4, scaleFloor: 1 }

describe('sparklinePath', () => {
  it('averages samples per bucket and scales to the peak', () => {
    const samples = [{ utc: 100, v: 2 }, { utc: 200, v: 4 }, { utc: 900, v: 4 }]
    const { points, max } = sparklinePath(samples, ({ v }) => v, options)
    expect(max).toBe(4)
    expect(points).toBe('12.5,2.5 87.5,0.0')
  })

  it('ignores samples outside the window and keeps a minimum scale', () => {
    const { points, max } = sparklinePath([{ utc: -50, v: 9 }, { utc: 600, v: 0.5 }], ({ v }) => v, options)
    expect(max).toBe(1)
    expect(points).toBe('62.5,5.0')
  })
})
