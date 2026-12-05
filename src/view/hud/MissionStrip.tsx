import type { Telemetry } from '../../domain/telemetry'

const twoDigits = (value: number) => String(Math.floor(value)).padStart(2, '0')

const clock = (hours: number) => `${twoDigits(hours)}:${twoDigits((hours % 1) * 60)}`

const rows = (telemetry: Telemetry) => [
  ['Sol', String(telemetry.sol)],
  ['LMST', clock(telemetry.lmstHours)],
  ['Odometer', `${telemetry.distance.toFixed(1)} m`],
  ['Elevation', `${telemetry.elevation.toFixed(1)} m`],
]

type MissionStripProps = { telemetry: Telemetry }

export const MissionStrip = ({ telemetry }: MissionStripProps) => (
  <section className="hud-widget hud-mission" aria-label="Mission">
    <h1 className="hud-title">Perseverance</h1>
    <dl className="hud-inline">
      {rows(telemetry).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  </section>
)
