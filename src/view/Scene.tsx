import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense } from 'react'
import { World, type WorldProps } from './World'

const MARS_GRAVITY: [number, number, number] = [0, -3.71, 0]

export const Scene = (props: WorldProps) => (
  <Canvas shadows camera={{ fov: 55, near: 0.1, far: 600, position: [0, 5, -9] }}>
    <Suspense fallback={null}>
      <Physics gravity={MARS_GRAVITY}>
        <World {...props} />
      </Physics>
    </Suspense>
  </Canvas>
)
