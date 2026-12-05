import { useFrame, useThree } from '@react-three/fiber'
import type { RapierRigidBody } from '@react-three/rapier'
import type { RefObject } from 'react'
import { Vector3 } from 'three'
import { orbitOffset } from '../domain/orbit'
import { heightAt } from '../domain/terrain'
import { useCameraClearance } from '../viewmodel/useCameraClearance'
import { useOrbitInput } from '../viewmodel/useOrbitInput'
import type { RoverRef } from './types'

const LOOK_HEIGHT = 1
const GROUND_CLEARANCE = 1
const FOLLOW_RATE = 3

const target = new Vector3()
const direction = new Vector3()
const desired = new Vector3()

type FollowCameraProps = {
  rover: RoverRef
  chassis: RefObject<RapierRigidBody | null>
  keys: RefObject<ReadonlySet<string>>
}

export const FollowCamera = ({ rover, chassis, keys }: FollowCameraProps) => {
  const element = useThree((state) => state.gl.domElement)
  const orbitAfter = useOrbitInput(element, keys)
  const clearance = useCameraClearance(chassis)

  useFrame(({ camera }, delta) => {
    const orbit = orbitAfter(delta)
    const { x, y, z, heading } = rover.current
    target.set(x, y + LOOK_HEIGHT, z)
    direction.copy(orbitOffset(heading, orbit)).normalize()
    desired.copy(target).addScaledVector(direction, clearance(target, direction, orbit.distance))
    camera.position.lerp(desired, 1 - Math.exp(-delta * FOLLOW_RATE))
    const ground = heightAt(camera.position.x, camera.position.z) + GROUND_CLEARANCE
    camera.position.y = Math.max(camera.position.y, ground)
    camera.lookAt(target)
  })

  return null
}
