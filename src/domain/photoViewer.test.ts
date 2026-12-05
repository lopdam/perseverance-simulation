import { describe, expect, it } from 'vitest'
import { cameraById } from './cameras'
import { closedViewer, photoViewer, type ViewerAction } from './photoViewer'

const run = (actions: ViewerAction[]) => actions.reduce(photoViewer, closedViewer)

describe('photoViewer', () => {
  it('opens a camera on its first photo', () => {
    expect(run([{ type: 'open', camera: 'navcam', now: 5 }])).toEqual({ camera: 'navcam', index: 0, zoomed: false, openedAt: 5 })
  })

  it('wraps around the camera photos in both directions', () => {
    const last = cameraById('hazcam').photos.length - 1
    expect(run([{ type: 'open', camera: 'hazcam', now: 0 }, { type: 'step', by: -1 }]).index).toBe(last)
    expect(run([{ type: 'open', camera: 'hazcam', now: 0 }, { type: 'step', by: -1 }, { type: 'step', by: 1 }]).index).toBe(0)
  })

  it('zooms, resets zoom when stepping, and closes', () => {
    const zoomed = run([{ type: 'open', camera: 'watson', now: 0 }, { type: 'toggleZoom' }])
    expect(zoomed.zoomed).toBe(true)
    expect(photoViewer(zoomed, { type: 'step', by: 1 }).zoomed).toBe(false)
    expect(photoViewer(zoomed, { type: 'close' })).toEqual(closedViewer)
  })

  it('ignores navigation while closed', () => {
    expect(run([{ type: 'step', by: 1 }, { type: 'toggleZoom' }])).toEqual(closedViewer)
  })
})
