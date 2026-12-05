import { InstancedRigidBodies, type InstancedRigidBodyProps } from '@react-three/rapier'
import { useMemo } from 'react'
import { scatterRocks } from '../domain/rocks'
import { heightAt, TERRAIN_SEED, TERRAIN_SIZE } from '../domain/terrain'

const ROCK_COUNT = 1500
const BURIED_FRACTION = 0.3

export const Rocks = () => {
  const instances = useMemo<InstancedRigidBodyProps[]>(
    () =>
      scatterRocks(TERRAIN_SEED, ROCK_COUNT, TERRAIN_SIZE * 0.9).map(({ x, z, scale, rotation }, i) => ({
        key: i,
        position: [x, heightAt(x, z) - scale * BURIED_FRACTION, z],
        rotation: [rotation, rotation * 2, 0],
        scale: [scale, scale, scale],
      })),
    [],
  )

  return (
    <InstancedRigidBodies instances={instances} type="fixed" colliders="ball">
      <instancedMesh args={[undefined, undefined, instances.length]} castShadow receiveShadow frustumCulled={false}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#5b3424" roughness={1} flatShading />
      </instancedMesh>
    </InstancedRigidBodies>
  )
}
