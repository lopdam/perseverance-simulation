import type { RoverInput } from '../domain/rover'

const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
}

export const DRIVE_KEYS: ReadonlySet<string> = new Set(Object.values(KEYS).flat())

const axis = (keys: ReadonlySet<string>, positive: string[], negative: string[]) =>
  Number(positive.some((key) => keys.has(key))) - Number(negative.some((key) => keys.has(key)))

export const inputFromKeys = (keys: ReadonlySet<string>): RoverInput => ({
  throttle: axis(keys, KEYS.forward, KEYS.back),
  steer: axis(keys, KEYS.left, KEYS.right),
})
