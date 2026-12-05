import type { RefObject } from 'react'
import type { CameraId } from '../domain/cameras'
import type { Telemetry } from '../domain/telemetry'
import { useRoverViewModel } from '../viewmodel/useRoverViewModel'
import { FollowCamera } from './FollowCamera'
import { useRoverModel } from './model/useRoverModel'
import { Rocks } from './Rocks'
import { Rover } from './Rover'
import { SunLight } from './SunLight'
import { Terrain } from './Terrain'
import { Tracks } from './Tracks'

export type WorldProps = {
  onTelemetry: (telemetry: Telemetry) => void
  onCameraOpen: (camera: CameraId) => void
  paused: boolean
  keys: RefObject<ReadonlySet<string>>
}

export const World = ({ onTelemetry, onCameraOpen, paused, keys }: WorldProps) => {
  const model = useRoverModel()
  const { chassis, rover, wheels } = useRoverViewModel(model.mounts, onTelemetry, paused, keys)

  return (
    <>
      <Terrain />
      <Rocks />
      <Rover model={model} chassis={chassis} wheels={wheels} onCameraOpen={onCameraOpen} />
      <Tracks wheels={wheels} count={model.parts.length} />
      <SunLight rover={rover} />
      <FollowCamera rover={rover} />
    </>
  )
}
