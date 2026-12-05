import { Html } from '@react-three/drei'
import { CAMERAS, type CameraId } from '../domain/cameras'
import type { Anchor } from './model/cameraAnchors'

const CALLOUT_OFFSETS: Record<CameraId, [number, number]> = {
  mastcam: [-40, -34],
  navcam: [40, -34],
  hazcam: [-40, 34],
  watson: [40, 34],
}

const calloutStyle = ([dx, dy]: [number, number]) => ({
  line: { width: Math.hypot(dx, dy), transform: `rotate(${Math.atan2(dy, dx)}rad)` },
  button: { transform: `translate(${dx}px, ${dy}px)` },
})

type CameraHotspotsProps = { anchors: Anchor[]; onOpen: (camera: CameraId) => void }

export const CameraHotspots = ({ anchors, onOpen }: CameraHotspotsProps) =>
  CAMERAS.map(({ id, name }, i) => {
    const offset = CALLOUT_OFFSETS[id]
    const style = calloutStyle(offset)
    return (
      <Html key={id} position={anchors[i]} zIndexRange={[10, 0]}>
        <div className="callout">
          <span className="callout-anchor" aria-hidden="true" />
          <span className="callout-line" style={style.line} aria-hidden="true" />
          <button
            type="button"
            className={offset[1] < 0 ? 'hotspot hotspot-above' : 'hotspot hotspot-below'}
            style={style.button}
            data-camera={id}
            aria-label={`${name} camera`}
            onClick={() => onOpen(id)}
          >
            <span className="hotspot-core" aria-hidden="true" />
            <span className="hotspot-label" aria-hidden="true">
              {name}
            </span>
          </button>
        </div>
      </Html>
    )
  })
