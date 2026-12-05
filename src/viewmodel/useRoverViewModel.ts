import { useFrame } from '@react-three/fiber'
import { type RapierRigidBody, useBeforePhysicsStep, useRapier } from '@react-three/rapier'
import { type RefObject, useEffect, useRef } from 'react'
import { driveCommand, type WheelMount } from '../domain/drive'
import { initialRover, nextRoverState, orientation, type RoverState } from '../domain/rover'
import { toTelemetry, type Telemetry } from '../domain/telemetry'
import { inputFromKeys } from './roverInput'
import { createVehicle, readWheel, restingWheel, type VehicleController, type WheelState } from './vehicle'

export type { WheelState } from './vehicle'

const PUBLISH_INTERVAL_SECONDS = 0.1
const NO_KEYS: ReadonlySet<string> = new Set()

export const useRoverViewModel = (
  mounts: WheelMount[],
  onTelemetry: (telemetry: Telemetry) => void,
  paused: boolean,
  keys: RefObject<ReadonlySet<string>>,
  timeOffsetMs: number,
) => {
  const { world } = useRapier()
  const chassis = useRef<RapierRigidBody>(null)
  const vehicle = useRef<VehicleController | null>(null)
  const rover = useRef<RoverState>(initialRover)
  const wheels = useRef<WheelState[]>(mounts.map(() => restingWheel))
  const sincePublish = useRef(0)
  const isPaused = useRef(paused)

  useEffect(() => {
    isPaused.current = paused
  }, [paused])

  useEffect(
    () => () => {
      if (vehicle.current) world.removeVehicleController(vehicle.current)
      vehicle.current = null
    },
    [world],
  )

  useBeforePhysicsStep((physicsWorld) => {
    const body = chassis.current
    if (!body) return
    vehicle.current ??= createVehicle(world, body, mounts)
    const controller = vehicle.current
    const { forward } = orientation(body.rotation())
    const velocity = body.linvel()
    const motion = {
      speed: velocity.x * forward.x + velocity.y * forward.y + velocity.z * forward.z,
      yawRate: body.angvel().y,
    }
    driveCommand(inputFromKeys(isPaused.current ? NO_KEYS : keys.current), motion, mounts).forEach(({ steering, engineForce, brake }, i) => {
      controller.setWheelSteering(i, steering)
      controller.setWheelEngineForce(i, engineForce)
      controller.setWheelBrake(i, brake)
    })
    controller.updateVehicle(physicsWorld.timestep)
  })

  useFrame((_, delta) => {
    const body = chassis.current
    const controller = vehicle.current
    if (!body || !controller) return
    rover.current = nextRoverState(rover.current, body.translation(), body.rotation(), body.linvel())
    wheels.current = mounts.map((_, i) => readWheel(controller, i))
    sincePublish.current += delta
    if (sincePublish.current < PUBLISH_INTERVAL_SECONDS) return
    sincePublish.current = 0
    onTelemetry(toTelemetry(rover.current, Date.now() + timeOffsetMs))
  })

  return { chassis, rover, wheels }
}
