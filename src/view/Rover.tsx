import { useFrame } from '@react-three/fiber'
import { CuboidCollider, type RapierRigidBody, RigidBody } from '@react-three/rapier'
import { type RefObject, useRef } from 'react'
import type { Group } from 'three'
import type { CameraId } from '../domain/cameras'
import { heightAt } from '../domain/terrain'
import type { WheelState } from '../viewmodel/useRoverViewModel'
import { CameraHotspots } from './CameraHotspots'
import type { RoverModel } from './model/useRoverModel'

const ROVER_MASS_KG = 1025
const SPAWN_CLEARANCE = 0.4
const BODY_HALF_EXTENTS: [number, number, number] = [0.75, 0.3, 1.25]
const BODY_OFFSET: [number, number, number] = [0, 0.95, 0]

type RoverProps = {
  model: RoverModel
  chassis: RefObject<RapierRigidBody | null>
  wheels: RefObject<WheelState[]>
  onCameraOpen: (camera: CameraId) => void
}

export const Rover = ({ model, chassis, wheels, onCameraOpen }: RoverProps) => {
  const steerPivots = useRef<(Group | null)[]>([])
  const spinPivots = useRef<(Group | null)[]>([])

  useFrame(() => {
    wheels.current.forEach((wheel, i) => {
      const steer = steerPivots.current[i]
      const spin = spinPivots.current[i]
      const { mount } = model.parts[i]
      if (!steer || !spin) return
      steer.position.set(mount.x, mount.y + wheel.drop, mount.z)
      steer.rotation.y = wheel.steering
      spin.rotation.x = wheel.rotation
    })
  })

  return (
    <RigidBody
      ref={chassis}
      colliders={false}
      position={[0, heightAt(0, 0) + SPAWN_CLEARANCE, 0]}
      canSleep={false}
      angularDamping={0.6}
    >
      <CuboidCollider args={BODY_HALF_EXTENTS} position={BODY_OFFSET} mass={ROVER_MASS_KG} />
      <primitive object={model.scene} />
      <CameraHotspots anchors={model.anchors} onOpen={onCameraOpen} />
      {model.parts.map(({ slot, mount, meshes }, i) => (
        <group
          key={slot}
          position={[mount.x, mount.y, mount.z]}
          ref={(node) => {
            steerPivots.current[i] = node
          }}
        >
          <group
            ref={(node) => {
              spinPivots.current[i] = node
            }}
          >
            {meshes.map((mesh) => (
              <primitive key={mesh.uuid} object={mesh} />
            ))}
          </group>
        </group>
      ))}
    </RigidBody>
  )
}
