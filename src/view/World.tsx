import type { Telemetry } from '../domain/telemetry'
import { useRoverViewModel } from '../viewmodel/useRoverViewModel'
import { FollowCamera } from './FollowCamera'
import { useRoverModel } from './model/useRoverModel'
import { Rocks } from './Rocks'
import { Rover } from './Rover'
import { SunLight } from './SunLight'
import { Terrain } from './Terrain'
import { Tracks } from './Tracks'

type WorldProps = { onTelemetry: (telemetry: Telemetry) => void }

export const World = ({ onTelemetry }: WorldProps) => {
  const model = useRoverModel()
  const { chassis, rover, wheels } = useRoverViewModel(model.mounts, onTelemetry)

  return (
    <>
      <Terrain />
      <Rocks />
      <Rover model={model} chassis={chassis} wheels={wheels} />
      <Tracks wheels={wheels} count={model.parts.length} />
      <SunLight rover={rover} />
      <FollowCamera rover={rover} />
    </>
  )
}
