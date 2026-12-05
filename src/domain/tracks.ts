import type { Vector } from './rover'

export type Contact = Vector & { normal: Vector }
export type TrackPoint = Contact & { distance: number }
export type Ribbon = { positions: number[]; normals: number[]; uvs: number[]; indices: number[] }

export const appendTrackPoint = (
  track: TrackPoint[],
  contact: Contact,
  minSpacing: number,
  maxPoints: number,
): TrackPoint[] => {
  const last = track.at(-1)
  if (!last) return [{ ...contact, distance: 0 }]
  const step = Math.hypot(contact.x - last.x, contact.y - last.y, contact.z - last.z)
  if (step < minSpacing) return track
  return [...track.slice(Math.max(0, track.length - maxPoints + 1)), { ...contact, distance: last.distance + step }]
}

const sideways = (track: TrackPoint[], index: number) => {
  const from = track[Math.max(0, index - 1)]
  const to = track[Math.min(track.length - 1, index + 1)]
  const dx = to.x - from.x
  const dz = to.z - from.z
  const length = Math.hypot(dx, dz) || 1
  return { x: -dz / length, z: dx / length }
}

export const ribbon = (track: TrackPoint[], halfWidth: number, lift: number, repeatLength: number): Ribbon =>
  track.reduce<Ribbon>(
    (mesh, point, index) => {
      const side = sideways(track, index)
      const v = point.distance / repeatLength
      const base = {
        x: point.x + point.normal.x * lift,
        y: point.y + point.normal.y * lift,
        z: point.z + point.normal.z * lift,
      }
      mesh.positions.push(
        base.x + side.x * halfWidth, base.y, base.z + side.z * halfWidth,
        base.x - side.x * halfWidth, base.y, base.z - side.z * halfWidth,
      )
      mesh.normals.push(point.normal.x, point.normal.y, point.normal.z, point.normal.x, point.normal.y, point.normal.z)
      mesh.uvs.push(0, v, 1, v)
      if (index > 0) {
        const a = (index - 1) * 2
        mesh.indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
      }
      return mesh
    },
    { positions: [], normals: [], uvs: [], indices: [] },
  )
