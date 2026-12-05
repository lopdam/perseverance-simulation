import type { RoverInput } from './rover'

export type WheelMount = { x: number; y: number; z: number; radius: number; steerable: boolean }
export type Motion = { speed: number; yawRate: number }
export type WheelCommand = { steering: number; engineForce: number; brake: number }

export const DRIVE = {
  maxSpeed: 3,
  turnRate: 0.6,
  forceGain: 600,
  maxForce: 450,
  holdBrake: 40,
}

const MIN_WHEEL_SPEED = 1e-6

const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value))

export const targetMotion = (input: RoverInput): Motion => ({
  speed: clamp(input.throttle, 1) * DRIVE.maxSpeed,
  yawRate: clamp(input.steer, 1) * DRIVE.turnRate,
})

const wheelVelocity = ({ x, z }: WheelMount, { speed, yawRate }: Motion) => ({
  vx: yawRate * z,
  vz: speed - yawRate * x,
})

const foldSteering = (angle: number) =>
  angle > Math.PI / 2 ? angle - Math.PI : angle < -Math.PI / 2 ? angle + Math.PI : angle

const steeringFor = (wheel: WheelMount, want: { vx: number; vz: number }) =>
  wheel.steerable && Math.hypot(want.vx, want.vz) > MIN_WHEEL_SPEED ? foldSteering(Math.atan2(want.vx, want.vz)) : 0

const alongWheel = (velocity: { vx: number; vz: number }, steering: number) =>
  velocity.vx * Math.sin(steering) + velocity.vz * Math.cos(steering)

export const driveCommand = (input: RoverInput, current: Motion, wheels: WheelMount[]): WheelCommand[] => {
  const target = targetMotion(input)
  const idle = target.speed === 0 && target.yawRate === 0
  return wheels.map((wheel) => {
    if (idle) return { steering: 0, engineForce: 0, brake: DRIVE.holdBrake }
    const want = wheelVelocity(wheel, target)
    const steering = steeringFor(wheel, want)
    const error = alongWheel(want, steering) - alongWheel(wheelVelocity(wheel, current), steering)
    return { steering, engineForce: clamp(error * DRIVE.forceGain, DRIVE.maxForce), brake: 0 }
  })
}
