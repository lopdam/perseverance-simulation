import { describe, expect, it } from 'vitest'
import { ageLabel, CAMERAS, cameraById, daysAgo } from './cameras'

describe('cameras', () => {
  it('counts whole days since a photo was taken', () => {
    const now = Date.parse('2026-12-04T12:00:00Z')
    expect(daysAgo('2026-12-04T01:00:00Z', now)).toBe(0)
    expect(daysAgo('2026-12-03T06:46:13Z', now)).toBe(1)
    expect(daysAgo('2026-10-30T09:21:36Z', now)).toBe(35)
    expect(daysAgo('2026-12-05T00:00:00Z', now)).toBe(0)
  })

  it('labels the age in plain words', () => {
    expect(ageLabel(0)).toBe('today')
    expect(ageLabel(1)).toBe('yesterday')
    expect(ageLabel(35)).toBe('35 days ago')
  })

  it('gives every camera its own NASA photos', () => {
    expect(CAMERAS.map(({ id }) => id)).toEqual(['mastcam', 'navcam', 'hazcam', 'watson'])
    expect(CAMERAS.every(({ photos }) => photos.length > 1)).toBe(true)
    expect(CAMERAS.flatMap(({ photos }) => photos).every(({ url }) => url.startsWith('https://mars.nasa.gov/'))).toBe(true)
    expect(cameraById('watson').node).toBe('WATSON')
  })
})
