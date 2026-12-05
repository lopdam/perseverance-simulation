import { SOL_MS } from './telemetry'

export const MARS_HOUR_MS = SOL_MS / 24
export const MAX_OFFSET_HOURS = 12
export const NOON_LMST = 12

const wrapSigned = (hours: number) => ((((hours + MAX_OFFSET_HOURS) % 24) + 24) % 24) - MAX_OFFSET_HOURS

export const travelOffsetMs = (hours: number) => hours * MARS_HOUR_MS

export const offsetToLmst = (targetLmst: number, currentLmst: number, offsetHours: number) =>
  wrapSigned(offsetHours + targetLmst - currentLmst)

export const offsetLabel = (hours: number) => {
  if (hours === 0) return 'Live'
  const minutes = Math.round(Math.abs(hours) * 60)
  return `${hours > 0 ? '+' : '−'}${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`
}
