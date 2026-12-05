import { useId } from 'react'
import { type TiltStatus, tiltStatus } from '../../domain/attitude'
import { WarningIcon } from './WarningIcon'

const PIXELS_PER_DEGREE = 1.6

const STATUS_TEXT: Record<TiltStatus, string> = {
  nominal: 'Tilt nominal',
  caution: 'Tilt caution',
  warning: 'Tilt warning',
}

type AttitudeWidgetProps = { pitchDeg: number; rollDeg: number }

export const AttitudeWidget = ({ pitchDeg, rollDeg }: AttitudeWidgetProps) => {
  const clipId = useId()
  const status = tiltStatus(pitchDeg, rollDeg)

  return (
    <section className={`hud-widget hud-attitude hud-${status}`} aria-label="Attitude">
      <svg className="horizon" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId}>
            <circle r="46" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <g transform={`rotate(${rollDeg}) translate(0 ${pitchDeg * PIXELS_PER_DEGREE})`}>
            <rect className="horizon-sky" x="-150" y="-150" width="300" height="150" />
            <rect className="horizon-ground" x="-150" y="0" width="300" height="150" />
            <line className="horizon-line" x1="-150" x2="150" y1="0" y2="0" />
          </g>
        </g>
        <path className="horizon-marker" d="M -26 0 H -9 L 0 7 L 9 0 H 26" />
        <circle className="horizon-rim" r="46" />
      </svg>
      <div className="attitude-readout">
        <dl>
          <div>
            <dt>Pitch</dt>
            <dd>{pitchDeg.toFixed(1)}°</dd>
          </div>
          <div>
            <dt>Roll</dt>
            <dd>{rollDeg.toFixed(1)}°</dd>
          </div>
        </dl>
        <p className="hud-status" role="status" aria-atomic="true">
          {status !== 'nominal' && <WarningIcon />}
          {STATUS_TEXT[status]}
        </p>
      </div>
    </section>
  )
}
