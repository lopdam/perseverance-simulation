import { Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, type Fog, type Group, type HemisphereLight, type Sprite } from 'three'
import { haloTexture } from './textures'
import type { SunRef } from './types'

const NIGHT_SKY = new Color('#0d0a14')
const DUSK_SKY = new Color('#5f6f8c')
const DAY_SKY = new Color('#d9a37a')
const NIGHT_AMBIENT = 0.3
const DAY_AMBIENT = 0.9
const SKY_RADIUS = 400
const HALO_SIZE = 40
const STARS_BELOW_DAYLIGHT = 0.2
const BELOW_HORIZON = -0.02

const skyColor = new Color()

const paintSky = (daylight: number) =>
  daylight < 0.5 ? skyColor.lerpColors(NIGHT_SKY, DUSK_SKY, daylight * 2) : skyColor.lerpColors(DUSK_SKY, DAY_SKY, (daylight - 0.5) * 2)

type MarsSkyProps = { sun: SunRef }

export const MarsSky = ({ sun }: MarsSkyProps) => {
  const background = useRef<Color>(null)
  const fog = useRef<Fog>(null)
  const ambient = useRef<HemisphereLight>(null)
  const disc = useRef<Sprite>(null)
  const stars = useRef<Group>(null)
  const halo = useMemo(() => haloTexture(), [])

  useEffect(() => () => halo.dispose(), [halo])

  useFrame(({ camera }) => {
    const { direction, daylight } = sun.current
    const color = paintSky(daylight)
    background.current?.copy(color)
    fog.current?.color.copy(color)
    if (ambient.current) ambient.current.intensity = NIGHT_AMBIENT + (DAY_AMBIENT - NIGHT_AMBIENT) * daylight
    if (stars.current) stars.current.visible = daylight < STARS_BELOW_DAYLIGHT
    if (!disc.current) return
    disc.current.visible = direction.y > BELOW_HORIZON
    disc.current.position.copy(camera.position).addScaledVector(direction, SKY_RADIUS)
  })

  return (
    <>
      <color ref={background} attach="background" args={[DAY_SKY]} />
      <fog ref={fog} attach="fog" args={[DAY_SKY, 50, 220]} />
      <hemisphereLight ref={ambient} args={['#f6d6b4', '#5a2e17', DAY_AMBIENT]} />
      <group ref={stars}>
        <Stars radius={300} depth={60} count={4000} factor={6} fade speed={0} />
      </group>
      <sprite ref={disc} scale={[HALO_SIZE, HALO_SIZE, 1]}>
        <spriteMaterial map={halo} blending={AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} transparent />
      </sprite>
    </>
  )
}
