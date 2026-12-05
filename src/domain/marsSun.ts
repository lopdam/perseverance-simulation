import type { Vector } from './rover'

export type Site = { latDeg: number; lonEastDeg: number }
export type MarsClock = { lmstHours: number; ltstHours: number; solarLongitudeDeg: number }
export type SunPosition = { elevation: number; azimuth: number }

export const JEZERO: Site = { latDeg: 18.4447, lonEastDeg: 77.4508 }

const RAD = Math.PI / 180
const MS_PER_DAY = 86_400_000
const UNIX_EPOCH_JD = 2440587.5
const J2000_JD = 2451545
const TT_MINUS_UTC_SECONDS = 69.184
const MARS_DAY_RATIO = 1.0274912517

const sinDeg = (degrees: number) => Math.sin(degrees * RAD)
const wrap = (value: number, period: number) => ((value % period) + period) % period

const daysSinceJ2000 = (nowMs: number) => nowMs / MS_PER_DAY + UNIX_EPOCH_JD + TT_MINUS_UTC_SECONDS / 86_400 - J2000_JD

const equationOfCenter = (days: number) => {
  const meanAnomaly = 19.3871 + 0.52402073 * days
  return [10.691 + 3e-7 * days, 0.623, 0.05, 0.005, 0.0005].reduce((sum, amplitude, i) => sum + amplitude * sinDeg((i + 1) * meanAnomaly), 0)
}

export const marsClock = (nowMs: number, lonEastDeg: number): MarsClock => {
  const days = daysSinceJ2000(nowMs)
  const center = equationOfCenter(days)
  const solarLongitudeDeg = wrap(270.3871 + 0.524038496 * days + center, 360)
  const equationOfTimeDeg =
    2.861 * sinDeg(2 * solarLongitudeDeg) - 0.071 * sinDeg(4 * solarLongitudeDeg) + 0.002 * sinDeg(6 * solarLongitudeDeg) - center
  const marsSolDate = (days - 4.5) / MARS_DAY_RATIO + 44796 - 0.0009626
  const lmstHours = wrap(24 * marsSolDate + lonEastDeg / 15, 24)
  return { lmstHours, ltstHours: wrap(lmstHours + equationOfTimeDeg / 15, 24), solarLongitudeDeg }
}

export const marsSun = (nowMs: number, site: Site): SunPosition => {
  const { ltstHours, solarLongitudeDeg } = marsClock(nowMs, site.lonEastDeg)
  const declination = Math.asin(0.42565 * sinDeg(solarLongitudeDeg)) + 0.25 * RAD * sinDeg(solarLongitudeDeg)
  const hourAngle = (ltstHours - 12) * 15 * RAD
  const latitude = site.latDeg * RAD
  const elevation = Math.asin(
    Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle),
  )
  const azimuth = Math.atan2(
    -Math.cos(declination) * Math.sin(hourAngle),
    Math.sin(declination) * Math.cos(latitude) - Math.cos(declination) * Math.cos(hourAngle) * Math.sin(latitude),
  )
  return { elevation, azimuth: wrap(azimuth, 2 * Math.PI) }
}

export const sunDirection = ({ elevation, azimuth }: SunPosition): Vector => ({
  x: -Math.sin(azimuth) * Math.cos(elevation),
  y: Math.sin(elevation),
  z: Math.cos(azimuth) * Math.cos(elevation),
})

const TWILIGHT_START = -6 * RAD
const FULL_DAY = 10 * RAD

export const daylight = (elevation: number) => {
  const t = Math.min(1, Math.max(0, (elevation - TWILIGHT_START) / (FULL_DAY - TWILIGHT_START)))
  return t * t * (3 - 2 * t)
}
