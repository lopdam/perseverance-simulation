import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense } from 'react'
import type { Telemetry } from '../domain/telemetry'
import { World } from './World'

const MARS_SKY = '#d9a37a'
const MARS_GRAVITY: [number, number, number] = [0, -3.71, 0]

type SceneProps = { onTelemetry: (telemetry: Telemetry) => void }

export const Scene = ({ onTelemetry }: SceneProps) => (
  <Canvas shadows camera={{ fov: 55, near: 0.1, far: 600, position: [0, 5, -9] }}>
    <color attach="background" args={[MARS_SKY]} />
    <fog attach="fog" args={[MARS_SKY, 50, 220]} />
    <hemisphereLight args={['#f6d6b4', '#5a2e17', 0.9]} />
    <Suspense fallback={null}>
      <Physics gravity={MARS_GRAVITY}>
        <World onTelemetry={onTelemetry} />
      </Physics>
    </Suspense>
  </Canvas>
)
