import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { daylight, JEZERO, marsSun, sunDirection } from '../domain/marsSun'
import type { Vector } from '../domain/rover'

export type SunState = { direction: Vector; daylight: number }

const REFRESH_SECONDS = 1

const sunAt = (nowMs: number): SunState => {
  const sun = marsSun(nowMs, JEZERO)
  return { direction: sunDirection(sun), daylight: daylight(sun.elevation) }
}

export const useMarsSun = () => {
  const sun = useRef<SunState>({ direction: { x: 0, y: 1, z: 0 }, daylight: 1 })
  const sinceRefresh = useRef(Number.POSITIVE_INFINITY)

  useFrame((_, delta) => {
    sinceRefresh.current += delta
    if (sinceRefresh.current < REFRESH_SECONDS) return
    sinceRefresh.current = 0
    sun.current = sunAt(Date.now())
  })

  return sun
}
