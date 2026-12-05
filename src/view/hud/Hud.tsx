import type { Telemetry } from '../../domain/telemetry'
import { AttitudeWidget } from './AttitudeWidget'
import { ControlsHint } from './ControlsHint'
import { DeveloperContact } from './DeveloperContact'
import { DriveCluster } from './DriveCluster'
import { MissionStrip } from './MissionStrip'
import { TouchDrive } from './TouchDrive'

type HudProps = {
  latest: Telemetry
  history: readonly Telemetry[]
  onPress: (code: string) => void
  onRelease: (code: string) => void
}

export const Hud = ({ latest, history, onPress, onRelease }: HudProps) => (
  <div className="hud-layer">
    <MissionStrip telemetry={latest} />
    <DeveloperContact />
    <AttitudeWidget pitchDeg={latest.pitchDeg} rollDeg={latest.rollDeg} />
    <DriveCluster telemetry={latest} history={history} />
    <ControlsHint />
    <TouchDrive onPress={onPress} onRelease={onRelease} />
  </div>
)
