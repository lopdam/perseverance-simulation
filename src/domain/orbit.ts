import type { Vector } from './rover'

export type Orbit = { yaw: number; pitch: number; distance: number }

const CHASE_BACK = 9
const CHASE_UP = 3
const PITCH_RANGE = { min: 0.08, max: 1.3 }
const DISTANCE_RANGE = { min: 4, max: 25 }

export const CHASE_ORBIT: Orbit = { yaw: 0, pitch: Math.atan2(CHASE_UP, CHASE_BACK), distance: Math.hypot(CHASE_BACK, CHASE_UP) }

const clamp = (value: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, value))
const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

export const rotateOrbit = (orbit: Orbit, yawDelta: number, pitchDelta: number): Orbit => ({
  ...orbit,
  yaw: wrapAngle(orbit.yaw + yawDelta),
  pitch: clamp(orbit.pitch + pitchDelta, PITCH_RANGE),
})

export const zoomOrbit = (orbit: Orbit, factor: number): Orbit => ({ ...orbit, distance: clamp(orbit.distance * factor, DISTANCE_RANGE) })

export const relaxOrbit = (orbit: Orbit, delta: number, rate: number): Orbit => {
  const keep = Math.exp(-delta * rate)
  return { ...orbit, yaw: orbit.yaw * keep, pitch: CHASE_ORBIT.pitch + (orbit.pitch - CHASE_ORBIT.pitch) * keep }
}

export const orbitOffset = (heading: number, { yaw, pitch, distance }: Orbit): Vector => {
  const angle = heading + yaw
  const ground = Math.cos(pitch) * distance
  return { x: -Math.sin(angle) * ground, y: Math.sin(pitch) * distance, z: -Math.cos(angle) * ground }
}
