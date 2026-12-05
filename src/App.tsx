import { Loader } from '@react-three/drei'
import { Hud } from './view/hud/Hud'
import { PhotoViewer } from './view/photo/PhotoViewer'
import { Scene } from './view/Scene'
import { useDriveInput } from './viewmodel/useDriveInput'
import { usePhotoViewer } from './viewmodel/usePhotoViewer'
import { useTelemetryFeed } from './viewmodel/useTelemetryFeed'
import { useTimeTravel } from './viewmodel/useTimeTravel'

export const App = () => {
  const { latest, history, onTelemetry } = useTelemetryFeed()
  const viewer = usePhotoViewer()
  const drive = useDriveInput()
  const travel = useTimeTravel()

  return (
    <main className="app" aria-label="Perseverance rover simulation">
      <Scene onTelemetry={onTelemetry} onCameraOpen={viewer.open} paused={viewer.isOpen} keys={drive.keys} timeOffsetMs={travel.offsetMs} />
      <Hud latest={latest} history={history} travel={travel} onPress={drive.press} onRelease={drive.release} />
      <PhotoViewer
        camera={viewer.camera}
        state={viewer.state}
        onNext={viewer.next}
        onPrev={viewer.prev}
        onZoom={viewer.toggleZoom}
        onClose={viewer.close}
      />
      <Loader />
    </main>
  )
}
