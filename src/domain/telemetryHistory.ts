export type Timestamped = { utc: number }

export const appendSample = <T>(history: readonly T[], sample: T, limit: number): T[] => [
  ...history.slice(Math.max(0, history.length - limit + 1)),
  sample,
]
