import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import type { Mesh } from 'three'
import { splitWheels } from './splitWheels'

export const MODEL_URL = '/models/perseverance.glb'
const WHEELS_NODE = 'Wheels_objs'

export const useRoverModel = () => {
  const { scene } = useGLTF(MODEL_URL)

  return useMemo(() => {
    const wheelsNode = scene.getObjectByName(WHEELS_NODE)
    if (!wheelsNode) throw new Error(`Rover model has no "${WHEELS_NODE}" node`)
    scene.traverse((child) => {
      if ((child as Mesh).isMesh) child.castShadow = true
    })
    const parts = splitWheels(wheelsNode)
    wheelsNode.visible = false
    return { scene, parts, mounts: parts.map(({ mount }) => mount) }
  }, [scene])
}

export type RoverModel = ReturnType<typeof useRoverModel>

useGLTF.preload(MODEL_URL)
