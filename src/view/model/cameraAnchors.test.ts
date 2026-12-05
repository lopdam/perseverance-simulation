import { BoxGeometry, Group, Mesh } from 'three'
import { describe, expect, it } from 'vitest'
import { cameraAnchors } from './cameraAnchors'

describe('cameraAnchors', () => {
  it('returns each node center in the space of the model parent', () => {
    const root = new Group()
    root.position.set(0, 1, 0)
    const lens = new Mesh(new BoxGeometry(0.2, 0.2, 0.2))
    lens.name = 'Lens'
    lens.position.set(0.5, 2, 1)
    root.add(lens)
    const [[x, y, z]] = cameraAnchors(root, ['Lens'])
    expect([x, y, z]).toEqual([0.5, 3, 1])
  })

  it('fails loudly when the model lacks a camera node', () => {
    expect(() => cameraAnchors(new Group(), ['Missing'])).toThrow('Missing')
  })
})
