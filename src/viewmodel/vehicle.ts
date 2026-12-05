import type RAPIER from '@dimforge/rapier3d-compat'
import type { WheelMount } from '../domain/drive'
import type { Contact } from '../domain/tracks'

export type WheelState = { steering: number; rotation: number; drop: number; contact: Contact | null }
export type VehicleController = RAPIER.DynamicRayCastVehicleController

export const SUSPENSION = {
  restLength: 0.3,
  maxTravel: 0.25,
  stiffness: 45,
  compression: 4.5,
  relaxation: 5.5,
  maxForce: 40000,
  frictionSlip: 2.4,
  sideFriction: 1.2,
}

const DOWN = { x: 0, y: -1, z: 0 }
const AXLE = { x: -1, y: 0, z: 0 }
const FORWARD_AXIS_Z = 2

export const restingWheel: WheelState = { steering: 0, rotation: 0, drop: 0, contact: null }

export const createVehicle = (world: RAPIER.World, chassis: RAPIER.RigidBody, mounts: WheelMount[]) => {
  const vehicle = world.createVehicleController(chassis)
  vehicle.setIndexForwardAxis = FORWARD_AXIS_Z
  mounts.forEach((mount, i) => {
    vehicle.addWheel({ x: mount.x, y: mount.y + SUSPENSION.restLength, z: mount.z }, DOWN, AXLE, SUSPENSION.restLength, mount.radius)
    vehicle.setWheelMaxSuspensionTravel(i, SUSPENSION.maxTravel)
    vehicle.setWheelSuspensionStiffness(i, SUSPENSION.stiffness)
    vehicle.setWheelSuspensionCompression(i, SUSPENSION.compression)
    vehicle.setWheelSuspensionRelaxation(i, SUSPENSION.relaxation)
    vehicle.setWheelMaxSuspensionForce(i, SUSPENSION.maxForce)
    vehicle.setWheelFrictionSlip(i, SUSPENSION.frictionSlip)
    vehicle.setWheelSideFrictionStiffness(i, SUSPENSION.sideFriction)
  })
  return vehicle
}

export const readWheel = (vehicle: VehicleController, i: number): WheelState => {
  const point = vehicle.wheelContactPoint(i)
  const normal = vehicle.wheelContactNormal(i)
  return {
    steering: vehicle.wheelSteering(i) ?? 0,
    rotation: vehicle.wheelRotation(i) ?? 0,
    drop: SUSPENSION.restLength - (vehicle.wheelSuspensionLength(i) ?? SUSPENSION.restLength),
    contact: vehicle.wheelIsInContact(i) && point && normal ? { ...point, normal } : null,
  }
}
