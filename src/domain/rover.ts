export type Vector = { x: number; y: number; z: number }
export type Rotation = Vector & { w: number }

export type RoverInput = { throttle: number; steer: number }

export type RoverState = {
  x: number
  y: number
  z: number
  heading: number
  pitch: number
  roll: number
  speed: number
  distance: number
}

export const initialRover: RoverState = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, speed: 0, distance: 0 }

const JITTER_METERS = 0.001

const clampUnit = (value: number) => Math.min(1, Math.max(-1, value))

export const rotate = (q: Rotation, v: Vector): Vector => {
  const tx = 2 * (q.y * v.z - q.z * v.y)
  const ty = 2 * (q.z * v.x - q.x * v.z)
  const tz = 2 * (q.x * v.y - q.y * v.x)
  return {
    x: v.x + q.w * tx + (q.y * tz - q.z * ty),
    y: v.y + q.w * ty + (q.z * tx - q.x * tz),
    z: v.z + q.w * tz + (q.x * ty - q.y * tx),
  }
}

export const orientation = (q: Rotation) => {
  const forward = rotate(q, { x: 0, y: 0, z: 1 })
  const left = rotate(q, { x: 1, y: 0, z: 0 })
  return {
    heading: Math.atan2(forward.x, forward.z),
    pitch: Math.asin(clampUnit(forward.y)),
    roll: Math.asin(clampUnit(left.y)),
    forward,
  }
}

export const nextRoverState = (previous: RoverState, position: Vector, rotation: Rotation, velocity: Vector): RoverState => {
  const { heading, pitch, roll, forward } = orientation(rotation)
  const step = Math.hypot(position.x - previous.x, position.z - previous.z)
  return {
    x: position.x,
    y: position.y,
    z: position.z,
    heading,
    pitch,
    roll,
    speed: velocity.x * forward.x + velocity.y * forward.y + velocity.z * forward.z,
    distance: previous.distance + (step > JITTER_METERS ? step : 0),
  }
}
