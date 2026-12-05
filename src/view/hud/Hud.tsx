import type { Telemetry } from '../../domain/telemetry'
import type { TimeTravelState } from '../../viewmodel/useTimeTravel'
import { AttitudeWidget } from './AttitudeWidget'
import { ControlsHint } from './ControlsHint'
import { DeveloperContact } from './DeveloperContact'
import { DriveCluster } from './DriveCluster'
import { MissionStrip } from './MissionStrip'
import { TimeTravel } from './TimeTravel'
import { TouchDrive } from './TouchDrive'

type HudProps = {
  latest: Telemetry
  history: readonly Telemetry[]
  travel: TimeTravelState
  onPress: (code: string) => void
  onRelease: (code: string) => void
}

export const Hud = ({ latest, history, travel, onPress, onRelease }: HudProps) => (
  <div className="hud-layer">
    <div className="hud-top-left">
      <MissionStrip telemetry={latest} />
      <TimeTravel travel={travel} lmstHours={latest.lmstHours} />
    </div>
    <DeveloperContact />
    <AttitudeWidget pitchDeg={latest.pitchDeg} rollDeg={latest.rollDeg} />
    <DriveCluster telemetry={latest} history={history} />
    <ControlsHint />
    <TouchDrive onPress={onPress} onRelease={onRelease} />
  </div>
)
