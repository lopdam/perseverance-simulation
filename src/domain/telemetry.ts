import { JEZERO, marsClock } from './marsSun'
import type { RoverState } from './rover'

export type Telemetry = {
  utc: number
  sol: number
  lmstHours: number
  speed: number
  headingDeg: number
  pitchDeg: number
  rollDeg: number
  elevation: number
  distance: number
}

export const LANDING_UTC = Date.UTC(2021, 1, 18, 20, 55)
export const SOL_MS = 88_775_244

export const solAt = (nowMs: number) => Math.floor((nowMs - LANDING_UTC) / SOL_MS)

const toDegrees = (radians: number) => (radians * 180) / Math.PI

const toCompass = (radians: number) => ((toDegrees(radians) % 360) + 360) % 360

export const toTelemetry = (rover: RoverState, nowMs: number): Telemetry => ({
  utc: nowMs,
  sol: solAt(nowMs),
  lmstHours: marsClock(nowMs, JEZERO.lonEastDeg).lmstHours,
  speed: Math.abs(rover.speed),
  headingDeg: toCompass(-rover.heading),
  pitchDeg: toDegrees(rover.pitch),
  rollDeg: toDegrees(rover.roll),
  elevation: rover.y,
  distance: rover.distance,
})
