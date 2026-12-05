import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { daylight, JEZERO, marsSun, sunDirection } from '../domain/marsSun'
import type { Vector } from '../domain/rover'

export type SunState = { direction: Vector; daylight: number }

const sunAt = (nowMs: number): SunState => {
  const sun = marsSun(nowMs, JEZERO)
  return { direction: sunDirection(sun), daylight: daylight(sun.elevation) }
}

export const useMarsSun = (offsetMs: number) => {
  const sun = useRef<SunState>({ direction: { x: 0, y: 1, z: 0 }, daylight: 1 })

  useFrame(() => {
    sun.current = sunAt(Date.now() + offsetMs)
  })

  return sun
}
