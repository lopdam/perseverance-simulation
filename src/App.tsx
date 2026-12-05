import { Loader } from '@react-three/drei'
import { Hud } from './view/hud/Hud'
import { Scene } from './view/Scene'
import { useTelemetryFeed } from './viewmodel/useTelemetryFeed'

export const App = () => {
  const { latest, history, onTelemetry } = useTelemetryFeed()

  return (
    <main className="app" aria-label="Perseverance rover simulation">
      <Scene onTelemetry={onTelemetry} />
      <Hud latest={latest} history={history} />
      <Loader />
    </main>
  )
}
