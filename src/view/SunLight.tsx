import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { DirectionalLight } from 'three'
import type { RoverRef, SunRef } from './types'

const SUN_DISTANCE = 50
const NOON_INTENSITY = 2.2
const SHADOW_EXTENT = 25

type SunLightProps = { rover: RoverRef; sun: SunRef }

export const SunLight = ({ rover, sun }: SunLightProps) => {
  const light = useRef<DirectionalLight>(null)

  useFrame(() => {
    const current = light.current
    if (!current) return
    const { x, y, z } = rover.current
    const { direction, daylight } = sun.current
    current.position.set(x + direction.x * SUN_DISTANCE, y + direction.y * SUN_DISTANCE, z + direction.z * SUN_DISTANCE)
    current.intensity = NOON_INTENSITY * daylight
    current.target.position.set(x, y, z)
    current.target.updateMatrixWorld()
  })

  return (
    <directionalLight
      ref={light}
      color="#fff1e0"
      intensity={NOON_INTENSITY}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-SHADOW_EXTENT}
      shadow-camera-right={SHADOW_EXTENT}
      shadow-camera-top={SHADOW_EXTENT}
      shadow-camera-bottom={-SHADOW_EXTENT}
      shadow-bias={-0.0005}
    />
  )
}
