import { type RapierRigidBody, useRapier } from '@react-three/rapier'
import { type RefObject, useCallback } from 'react'
import type { Vector } from '../domain/rover'

const SURFACE_MARGIN = 0.3
const MIN_REACH = 1.5

export const useCameraClearance = (chassis: RefObject<RapierRigidBody | null>) => {
  const { rapier, world } = useRapier()

  return useCallback(
    (origin: Vector, direction: Vector, reach: number) => {
      const hit = world.castRay(new rapier.Ray(origin, direction), reach, true, undefined, undefined, undefined, chassis.current ?? undefined)
      return hit ? Math.max(MIN_REACH, hit.timeOfImpact - SURFACE_MARGIN) : reach
    },
    [rapier, world, chassis],
  )
}
