import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { DirectionalLight } from 'three'
import type { RoverRef } from './types'

const SUN_OFFSET = { x: 30, y: 40, z: 20 }
const SHADOW_EXTENT = 25

type SunLightProps = { rover: RoverRef }

export const SunLight = ({ rover }: SunLightProps) => {
  const light = useRef<DirectionalLight>(null)

  useFrame(() => {
    const sun = light.current
    if (!sun) return
    const { x, y, z } = rover.current
    sun.position.set(x + SUN_OFFSET.x, y + SUN_OFFSET.y, z + SUN_OFFSET.z)
    sun.target.position.set(x, y, z)
    sun.target.updateMatrixWorld()
  })

  return (
    <directionalLight
      ref={light}
      color="#fff1e0"
      intensity={2.2}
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
