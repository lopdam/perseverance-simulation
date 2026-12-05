import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { heightAt } from '../domain/terrain'
import type { RoverRef } from './types'

const DISTANCE = 9
const HEIGHT = 4
const LOOK_HEIGHT = 1
const GROUND_CLEARANCE = 1
const FOLLOW_RATE = 3

const desired = new Vector3()

type FollowCameraProps = { rover: RoverRef }

export const FollowCamera = ({ rover }: FollowCameraProps) => {
  useFrame(({ camera }, delta) => {
    const { x, y, z, heading } = rover.current
    desired.set(x - Math.sin(heading) * DISTANCE, y + HEIGHT, z - Math.cos(heading) * DISTANCE)
    camera.position.lerp(desired, 1 - Math.exp(-delta * FOLLOW_RATE))
    const ground = heightAt(camera.position.x, camera.position.z) + GROUND_CLEARANCE
    camera.position.y = Math.max(camera.position.y, ground)
    camera.lookAt(x, y + LOOK_HEIGHT, z)
  })

  return null
}
