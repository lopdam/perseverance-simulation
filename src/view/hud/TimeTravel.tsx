import { type KeyboardEvent, useId } from 'react'
import { MAX_OFFSET_HOURS } from '../../domain/timeTravel'
import type { TimeTravelState } from '../../viewmodel/useTimeTravel'

const STEP_HOURS = 0.25

const keepKeysFromRover = (event: KeyboardEvent) => event.stopPropagation()

type TimeTravelProps = { travel: TimeTravelState; lmstHours: number }

export const TimeTravel = ({ travel, lmstHours }: TimeTravelProps) => {
  const sliderId = useId()
  return (
    <section className="hud-widget hud-time" aria-label="Time travel" onKeyDown={keepKeysFromRover}>
      <div className="time-header">
        <label className="hud-label" htmlFor={sliderId}>
          Time travel
        </label>
        <output className="time-offset" htmlFor={sliderId}>
          {travel.label}
        </output>
      </div>
      <input
        id={sliderId}
        className="time-slider"
        type="range"
        min={-MAX_OFFSET_HOURS}
        max={MAX_OFFSET_HOURS}
        step={STEP_HOURS}
        value={travel.offsetHours}
        aria-valuetext={travel.label}
        onChange={(event) => travel.setOffsetHours(Number(event.target.value))}
      />
      <div className="time-actions">
        <button type="button" className="time-button" onClick={() => travel.toNoon(lmstHours)}>
          Noon
        </button>
        <button type="button" className="time-button" onClick={travel.live} disabled={travel.offsetHours === 0}>
          Live
        </button>
      </div>
    </section>
  )
}
