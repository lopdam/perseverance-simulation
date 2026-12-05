import { useCallback, useState } from 'react'
import { NOON_LMST, offsetLabel, offsetToLmst, travelOffsetMs } from '../domain/timeTravel'

export const useTimeTravel = () => {
  const [offsetHours, setOffsetHours] = useState(0)
  const toNoon = useCallback((currentLmst: number) => setOffsetHours((offset) => offsetToLmst(NOON_LMST, currentLmst, offset)), [])
  const live = useCallback(() => setOffsetHours(0), [])

  return { offsetHours, offsetMs: travelOffsetMs(offsetHours), label: offsetLabel(offsetHours), setOffsetHours, toNoon, live }
}

export type TimeTravelState = ReturnType<typeof useTimeTravel>
