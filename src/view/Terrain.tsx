import { HeightfieldCollider, RigidBody } from '@react-three/rapier'
import { useEffect, useMemo } from 'react'
import { Color, Float32BufferAttribute, PlaneGeometry } from 'three'
import { columnMajor, heightAt, sampleHeights, TERRAIN_SEED, TERRAIN_SEGMENTS, TERRAIN_SIZE } from '../domain/terrain'
import { regolithTexture } from './textures'

const LOW = new Color('#6e3219')
const HIGH = new Color('#c9774a')
const HEIGHT_RANGE = 7
const REGOLITH_TILE_METERS = 3
const GROUND_FRICTION = 1.2

const shade = (height: number) => Math.min(1, Math.max(0, (height + HEIGHT_RANGE) / (2 * HEIGHT_RANGE)))

const buildGeometry = (heights: number[]) => {
  const geometry = new PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, TERRAIN_SEGMENTS, TERRAIN_SEGMENTS)
  geometry.rotateX(-Math.PI / 2)
  const position = geometry.attributes.position
  heights.forEach((height, i) => position.setY(i, height))
  const colors = heights.flatMap((height) => LOW.clone().lerp(HIGH, shade(height)).toArray())
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

const buildRegolith = () => {
  const texture = regolithTexture(TERRAIN_SEED)
  texture.repeat.set(TERRAIN_SIZE / REGOLITH_TILE_METERS, TERRAIN_SIZE / REGOLITH_TILE_METERS)
  return texture
}

export const Terrain = () => {
  const grid = useMemo(() => sampleHeights(heightAt, TERRAIN_SEGMENTS, TERRAIN_SIZE), [])
  const geometry = useMemo(() => buildGeometry(grid.flat()), [grid])
  const colliderHeights = useMemo(() => columnMajor(grid), [grid])
  const regolith = useMemo(() => buildRegolith(), [])

  useEffect(
    () => () => {
      geometry.dispose()
      regolith.dispose()
    },
    [geometry, regolith],
  )

  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <HeightfieldCollider
          args={[TERRAIN_SEGMENTS, TERRAIN_SEGMENTS, colliderHeights, { x: TERRAIN_SIZE, y: 1, z: TERRAIN_SIZE }]}
          friction={GROUND_FRICTION}
        />
      </RigidBody>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial vertexColors map={regolith} bumpMap={regolith} bumpScale={0.6} roughness={1} />
      </mesh>
    </>
  )
}
