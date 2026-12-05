import { headingTicks, wrapDegrees } from '../../domain/headingTape'
import { sparklinePath } from '../../domain/sparkline'
import type { Telemetry } from '../../domain/telemetry'
import { FEED_WINDOW_MS } from '../../viewmodel/useTelemetryFeed'

const TAPE = { width: 260, height: 30, spanDeg: 90, stepDeg: 15 }
const SPARK = { width: 260, height: 36, buckets: 60, scaleFloor: 1 }

type DriveClusterProps = { telemetry: Telemetry; history: readonly Telemetry[] }

export const DriveCluster = ({ telemetry, history }: DriveClusterProps) => {
  const heading = wrapDegrees(Math.round(telemetry.headingDeg))
  const ticks = headingTicks(telemetry.headingDeg, TAPE.spanDeg, TAPE.stepDeg)
  const spark = sparklinePath(history, ({ speed }) => speed, { ...SPARK, windowMs: FEED_WINDOW_MS, now: telemetry.utc })

  return (
    <section className="hud-widget hud-drive" aria-label="Drive">
      <svg
        className="heading-tape"
        viewBox={`0 0 ${TAPE.width} ${TAPE.height}`}
        role="img"
        aria-label={`Heading ${heading} degrees`}
      >
        {ticks.map(({ deg, offset, label }) => (
          <g key={deg} transform={`translate(${(offset + 0.5) * TAPE.width} 0)`}>
            <line className="tape-tick" y1="0" y2={label ? 9 : 5} />
            {label && (
              <text className="tape-label" y="22" textAnchor="middle">
                {label}
              </text>
            )}
          </g>
        ))}
        <path className="tape-pointer" d={`M ${TAPE.width / 2 - 6} 0 h 12 l -6 7 Z`} />
      </svg>
      <div className="drive-readout">
        <p className="heading-value">
          <span className="hud-label">HDG</span>
          {String(heading).padStart(3, '0')}°
        </p>
        <p className="speed-value">
          {telemetry.speed.toFixed(2)}
          <span className="hud-label">m/s</span>
        </p>
      </div>
      <svg
        className="sparkline"
        viewBox={`0 0 ${SPARK.width} ${SPARK.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Speed over the last 60 seconds, peak ${spark.max.toFixed(1)} meters per second`}
      >
        <polyline className="sparkline-line" points={spark.points} />
      </svg>
    </section>
  )
}
