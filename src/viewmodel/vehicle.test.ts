import RAPIER from '@dimforge/rapier3d-compat'
import { beforeAll, describe, expect, it } from 'vitest'
import { driveCommand, type WheelMount } from '../domain/drive'
import { orientation } from '../domain/rover'
import { createVehicle, readWheel } from './vehicle'

const mount = (x: number, z: number, steerable: boolean): WheelMount => ({ x, y: 0.26, z, radius: 0.26, steerable })
const MOUNTS = [
  mount(1.2, 1.2, true),
  mount(1.2, 0, false),
  mount(1.2, -1.2, true),
  mount(-1.2, 1.2, true),
  mount(-1.2, 0, false),
  mount(-1.2, -1.2, true),
]
const STEP = 1 / 60

const simulate = (seconds: number, input = { throttle: 0, steer: 0 }) => {
  const world = new RAPIER.World({ x: 0, y: -3.71, z: 0 })
  world.createCollider(RAPIER.ColliderDesc.cuboid(200, 0.5, 200).setTranslation(0, -0.5, 0))
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 0.4, 0).setCanSleep(false))
  world.createCollider(RAPIER.ColliderDesc.cuboid(0.75, 0.3, 1.25).setTranslation(0, 0.95, 0).setMass(1025), body)
  const vehicle = createVehicle(world, body, MOUNTS)
  Array.from({ length: Math.round(seconds / STEP) }).forEach(() => {
    const velocity = body.linvel()
    const { forward } = orientation(body.rotation())
    const motion = { speed: velocity.x * forward.x + velocity.z * forward.z, yawRate: body.angvel().y }
    driveCommand(input, motion, MOUNTS).forEach(({ steering, engineForce, brake }, i) => {
      vehicle.setWheelSteering(i, steering)
      vehicle.setWheelEngineForce(i, engineForce)
      vehicle.setWheelBrake(i, brake)
    })
    vehicle.updateVehicle(STEP)
    world.step()
  })
  return { body, wheels: MOUNTS.map((_, i) => readWheel(vehicle, i)) }
}

describe('rover vehicle', () => {
  beforeAll(async () => {
    await RAPIER.init()
  })

  it('settles on all six wheels with the body above the ground', () => {
    const { body, wheels } = simulate(4)
    expect(wheels.every(({ contact }) => contact !== null)).toBe(true)
    expect(wheels.every(({ contact }) => Math.abs(contact?.y ?? 1) < 0.02)).toBe(true)
    expect(body.translation().y).toBeGreaterThan(-0.1)
    expect(body.translation().y).toBeLessThan(0.2)
  })

  it('drives forward along +Z', () => {
    const { body } = simulate(4, { throttle: 1, steer: 0 })
    expect(body.translation().z).toBeGreaterThan(3)
    expect(Math.abs(body.translation().x)).toBeLessThan(0.5)
  })

  it('turns left in place without wandering off', () => {
    const { body } = simulate(3, { throttle: 0, steer: 1 })
    expect(orientation(body.rotation()).heading).toBeGreaterThan(0.5)
    expect(Math.hypot(body.translation().x, body.translation().z)).toBeLessThan(0.5)
  })
})
