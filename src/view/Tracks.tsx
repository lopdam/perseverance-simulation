import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial } from 'three'
import { appendTrackPoint, ribbon, type TrackPoint } from '../domain/tracks'
import type { WheelState } from '../viewmodel/useRoverViewModel'
import { treadTexture } from './textures'
import type { RefObject } from 'react'

const TRACK_HALF_WIDTH = 0.2
const POINT_SPACING = 0.08
const MAX_POINTS = 1500
const LIFT = 0.02
const TREAD_REPEAT_METERS = 0.6

const createTreadMaterial = () => {
  const map = treadTexture()
  return new MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 2,
    transparent: true,
    depthWrite: false,
    roughness: 1,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
}

const updateGeometry = (geometry: BufferGeometry, track: TrackPoint[]) => {
  const mesh = ribbon(track, TRACK_HALF_WIDTH, LIFT, TREAD_REPEAT_METERS)
  geometry.setAttribute('position', new Float32BufferAttribute(mesh.positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(mesh.normals, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(mesh.uvs, 2))
  geometry.setIndex(mesh.indices)
}

type TracksProps = { wheels: RefObject<WheelState[]>; count: number }

export const Tracks = ({ wheels, count }: TracksProps) => {
  const tracks = useRef<TrackPoint[][]>(Array.from({ length: count }, () => []))
  const geometries = useMemo(() => Array.from({ length: count }, () => new BufferGeometry()), [count])
  const material = useMemo(() => createTreadMaterial(), [])

  useEffect(
    () => () => {
      geometries.forEach((geometry) => geometry.dispose())
      material.map?.dispose()
      material.dispose()
    },
    [geometries, material],
  )

  useFrame(() => {
    wheels.current.forEach((wheel, i) => {
      const before = tracks.current[i]
      if (!wheel.contact || !before) return
      const after = appendTrackPoint(before, wheel.contact, POINT_SPACING, MAX_POINTS)
      if (after === before) return
      tracks.current[i] = after
      updateGeometry(geometries[i], after)
    })
  })

  return (
    <>
      {geometries.map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry} material={material} receiveShadow frustumCulled={false} />
      ))}
    </>
  )
}
