import { Loader } from '@react-three/drei'
import { Hud } from './view/hud/Hud'
import { PhotoViewer } from './view/photo/PhotoViewer'
import { Scene } from './view/Scene'
import { usePhotoViewer } from './viewmodel/usePhotoViewer'
import { useTelemetryFeed } from './viewmodel/useTelemetryFeed'

export const App = () => {
  const { latest, history, onTelemetry } = useTelemetryFeed()
  const viewer = usePhotoViewer()

  return (
    <main className="app" aria-label="Perseverance rover simulation">
      <Scene onTelemetry={onTelemetry} onCameraOpen={viewer.open} paused={viewer.isOpen} />
      <Hud latest={latest} history={history} />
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
