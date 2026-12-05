export type TiltStatus = 'nominal' | 'caution' | 'warning'

export const TILT_LIMITS = { caution: 15, warning: 25 }

export const tiltStatus = (pitchDeg: number, rollDeg: number): TiltStatus => {
  const tilt = Math.max(Math.abs(pitchDeg), Math.abs(rollDeg))
  return tilt >= TILT_LIMITS.warning ? 'warning' : tilt >= TILT_LIMITS.caution ? 'caution' : 'nominal'
}
