import { useCallback, useState } from 'react'
import { initialRover } from '../domain/rover'
import { type Telemetry, toTelemetry } from '../domain/telemetry'
import { appendSample } from '../domain/telemetryHistory'

export const FEED_WINDOW_MS = 60_000
const SAMPLES_PER_SECOND = 10
const FEED_LIMIT = (FEED_WINDOW_MS / 1000) * SAMPLES_PER_SECOND

const initialFeed = () => {
  const first = toTelemetry(initialRover, Date.now())
  return { latest: first, history: [first] }
}

export const useTelemetryFeed = () => {
  const [feed, setFeed] = useState(initialFeed)
  const onTelemetry = useCallback(
    (sample: Telemetry) =>
      setFeed((previous) => ({ latest: sample, history: appendSample(previous.history, sample, FEED_LIMIT) })),
    [],
  )
  return { ...feed, onTelemetry }
}
