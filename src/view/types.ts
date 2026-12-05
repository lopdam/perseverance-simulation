import type { RefObject } from 'react'
import type { RoverState } from '../domain/rover'
import type { SunState } from '../viewmodel/useMarsSun'

export type RoverRef = RefObject<RoverState>
export type SunRef = RefObject<SunState>
