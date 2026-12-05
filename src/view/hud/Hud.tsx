import type { Telemetry } from '../../domain/telemetry'
import { AttitudeWidget } from './AttitudeWidget'
import { ControlsHint } from './ControlsHint'
import { DeveloperContact } from './DeveloperContact'
import { DriveCluster } from './DriveCluster'
import { MissionStrip } from './MissionStrip'

type HudProps = { latest: Telemetry; history: readonly Telemetry[] }

export const Hud = ({ latest, history }: HudProps) => (
  <div className="hud-layer">
    <MissionStrip telemetry={latest} />
    <DeveloperContact />
    <AttitudeWidget pitchDeg={latest.pitchDeg} rollDeg={latest.rollDeg} />
    <DriveCluster telemetry={latest} history={history} />
    <ControlsHint />
  </div>
)
