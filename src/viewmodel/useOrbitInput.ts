import { type RefObject, useCallback, useEffect, useRef } from 'react'
import { CHASE_ORBIT, relaxOrbit, rotateOrbit, zoomOrbit } from '../domain/orbit'

type Point = { x: number; y: number }

const RADIANS_PER_PIXEL = 0.006
const WHEEL_ZOOM = 0.001
const RELAX_DELAY_MS = 2500
const RELAX_RATE = 1.5
const KEY_YAW_RATE = 1.6
const KEY_ZOOM_RATE = 1.2

const axis = (keys: ReadonlySet<string>, positive: string, negative: string) => Number(keys.has(positive)) - Number(keys.has(negative))
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const spread = (points: ReadonlyMap<number, Point>) => {
  const [a, b] = [...points.values()]
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export const useOrbitInput = (element: HTMLElement, keys: RefObject<ReadonlySet<string>>) => {
  const orbit = useRef(CHASE_ORBIT)
  const lastInputMs = useRef(Number.NEGATIVE_INFINITY)

  useEffect(() => {
    let pointers: ReadonlyMap<number, Point> = new Map()
    const touched = () => {
      lastInputMs.current = performance.now()
    }

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      element.setPointerCapture(event.pointerId)
      pointers = new Map(pointers).set(event.pointerId, { x: event.clientX, y: event.clientY })
      touched()
    }
    const onMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId)
      if (!previous) return
      const next = new Map(pointers).set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (next.size === 1) {
        orbit.current = rotateOrbit(orbit.current, -(event.clientX - previous.x) * RADIANS_PER_PIXEL, (event.clientY - previous.y) * RADIANS_PER_PIXEL)
      } else if (next.size === 2) {
        orbit.current = zoomOrbit(orbit.current, spread(pointers) / Math.max(1, spread(next)))
      }
      pointers = next
      touched()
    }
    const onUp = (event: PointerEvent) => {
      pointers = new Map([...pointers].filter(([id]) => id !== event.pointerId))
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      orbit.current = zoomOrbit(orbit.current, Math.exp(event.deltaY * WHEEL_ZOOM))
      touched()
    }

    element.addEventListener('pointerdown', onDown)
    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerup', onUp)
    element.addEventListener('pointercancel', onUp)
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      element.removeEventListener('pointerdown', onDown)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerup', onUp)
      element.removeEventListener('pointercancel', onUp)
      element.removeEventListener('wheel', onWheel)
    }
  }, [element])

  return useCallback(
    (delta: number) => {
      const yaw = axis(keys.current, 'KeyE', 'KeyQ')
      const zoom = axis(keys.current, 'Minus', 'Equal')
      if (yaw || zoom) {
        orbit.current = zoomOrbit(rotateOrbit(orbit.current, yaw * KEY_YAW_RATE * delta, 0), Math.exp(zoom * KEY_ZOOM_RATE * delta))
        lastInputMs.current = performance.now()
      } else if (performance.now() - lastInputMs.current > RELAX_DELAY_MS && !prefersReducedMotion()) {
        orbit.current = relaxOrbit(orbit.current, delta, RELAX_RATE)
      }
      return orbit.current
    },
    [keys],
  )
}
