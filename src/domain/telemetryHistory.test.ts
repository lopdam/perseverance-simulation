import { describe, expect, it } from 'vitest'
import { appendSample } from './telemetryHistory'

describe('telemetry history', () => {
  it('keeps only the newest samples up to the limit', () => {
    const history = [1, 2, 3, 4].reduce<{ utc: number }[]>((all, utc) => appendSample(all, { utc }, 3), [])
    expect(history.map(({ utc }) => utc)).toEqual([2, 3, 4])
  })
})
