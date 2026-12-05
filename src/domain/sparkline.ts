import type { Timestamped } from './telemetryHistory'

export type SparklineOptions = {
  width: number
  height: number
  windowMs: number
  now: number
  buckets: number
  scaleFloor: number
}

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

export const sparklinePath = <T extends Timestamped>(
  samples: readonly T[],
  read: (sample: T) => number,
  { width, height, windowMs, now, buckets, scaleFloor }: SparklineOptions,
) => {
  const start = now - windowMs
  const grouped = samples
    .filter(({ utc }) => utc >= start && utc <= now)
    .reduce<number[][]>(
      (groups, sample) => {
        groups[Math.min(buckets - 1, Math.floor(((sample.utc - start) / windowMs) * buckets))].push(read(sample))
        return groups
      },
      Array.from({ length: buckets }, () => []),
    )
  const series = grouped.flatMap((values, bucket) => (values.length ? [{ bucket, value: average(values) }] : []))
  const max = Math.max(scaleFloor, ...series.map(({ value }) => value))
  const points = series
    .map(({ bucket, value }) => `${(((bucket + 0.5) / buckets) * width).toFixed(1)},${(height - (value / max) * height).toFixed(1)}`)
    .join(' ')
  return { points, max }
}
