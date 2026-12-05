import { BufferGeometry, Mesh, type Object3D, Vector3 } from 'three'
import type { WheelMount } from '../../domain/drive'

export type Bounds = { min: [number, number, number]; max: [number, number, number] }
export type WheelPart = { slot: number; mount: WheelMount; meshes: Mesh[] }

export const WHEEL_SLOTS = 6
const MIDDLE_SLOTS = [1, 4]

export const wheelSlot = (x: number, z: number, zThird: number) => (x >= 0 ? 0 : 3) + (z > zThird ? 0 : z < -zThird ? 2 : 1)

export const partitionTriangles = (
  positions: ArrayLike<number>,
  index: ArrayLike<number>,
  slotOf: (x: number, z: number) => number,
): number[][] =>
  Array.from({ length: index.length / 3 }).reduce<number[][]>(
    (groups, _, triangle) => {
      const corners = [index[triangle * 3], index[triangle * 3 + 1], index[triangle * 3 + 2]]
      const x = corners.reduce((sum, vertex) => sum + positions[vertex * 3], 0) / 3
      const z = corners.reduce((sum, vertex) => sum + positions[vertex * 3 + 2], 0) / 3
      groups[slotOf(x, z)].push(...corners)
      return groups
    },
    Array.from({ length: WHEEL_SLOTS }, () => []),
  )

const emptyBounds = (): Bounds => ({ min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] })

export const boundsOf = (positions: ArrayLike<number>, indices: number[], start: Bounds = emptyBounds()): Bounds =>
  indices.reduce<Bounds>(
    (bounds, vertex) => ({
      min: [0, 1, 2].map((axis) => Math.min(bounds.min[axis], positions[vertex * 3 + axis])) as Bounds['min'],
      max: [0, 1, 2].map((axis) => Math.max(bounds.max[axis], positions[vertex * 3 + axis])) as Bounds['max'],
    }),
    start,
  )

const meshesOf = (node: Object3D) => {
  const meshes: Mesh[] = []
  node.traverse((child) => {
    if ((child as Mesh).isMesh) meshes.push(child as Mesh)
  })
  return meshes
}

const sequentialIndex = (count: number) => Array.from({ length: count }, (_, i) => i)

export const splitWheels = (wheelsNode: Object3D): WheelPart[] => {
  const sources = meshesOf(wheelsNode).map((mesh) => {
    const position = mesh.geometry.getAttribute('position')
    const index = mesh.geometry.getIndex()?.array ?? sequentialIndex(position.count)
    return { mesh, positions: position.array, index }
  })
  const reach = Math.max(
    ...sources.map(({ mesh }) => {
      mesh.geometry.computeBoundingBox()
      const box = mesh.geometry.boundingBox
      return box ? Math.max(Math.abs(box.min.z), Math.abs(box.max.z)) : 0
    }),
  )
  const partitions = sources.map((source) => ({
    ...source,
    groups: partitionTriangles(source.positions, source.index, (x, z) => wheelSlot(x, z, reach / 3)),
  }))

  return Array.from({ length: WHEEL_SLOTS }, (_, slot) => {
    const bounds = partitions.reduce((acc, { positions, groups }) => boundsOf(positions, groups[slot], acc), emptyBounds())
    const center = new Vector3(...bounds.min).add(new Vector3(...bounds.max)).multiplyScalar(0.5)
    const meshes = partitions
      .filter(({ groups }) => groups[slot].length > 0)
      .map(({ mesh, groups }) => {
        const geometry: BufferGeometry = mesh.geometry.clone()
        geometry.setIndex(groups[slot])
        geometry.translate(-center.x, -center.y, -center.z)
        const wheel = new Mesh(geometry, mesh.material)
        wheel.castShadow = true
        return wheel
      })
    const origin = center.clone().add(wheelsNode.position)
    return {
      slot,
      meshes,
      mount: {
        x: origin.x,
        y: origin.y,
        z: origin.z,
        radius: (bounds.max[1] - bounds.min[1]) / 2,
        steerable: !MIDDLE_SLOTS.includes(slot),
      },
    }
  })
}
