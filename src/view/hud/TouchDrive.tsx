import { type PointerEvent, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from '../photo/icons'

type TouchDriveProps = { onPress: (code: string) => void; onRelease: (code: string) => void }

const GROUPS = [
  {
    className: 'touch-steer',
    label: 'Steering',
    buttons: [
      { code: 'ArrowLeft', label: 'Steer left', Icon: ChevronLeft },
      { code: 'ArrowRight', label: 'Steer right', Icon: ChevronRight },
    ],
  },
  {
    className: 'touch-throttle',
    label: 'Throttle',
    buttons: [
      { code: 'ArrowUp', label: 'Drive forward', Icon: ChevronUp },
      { code: 'ArrowDown', label: 'Drive backward', Icon: ChevronDown },
    ],
  },
]

export const TouchDrive = ({ onPress, onRelease }: TouchDriveProps) => {
  const [pressed, setPressed] = useState<ReadonlySet<string>>(new Set())

  const down = (code: string) => (event: PointerEvent) => {
    event.preventDefault()
    onPress(code)
    setPressed((codes) => new Set(codes).add(code))
  }
  const up = (code: string) => () => {
    onRelease(code)
    setPressed((codes) => new Set([...codes].filter((held) => held !== code)))
  }

  return GROUPS.map((group) => (
    <div key={group.className} className={`touch-pad ${group.className}`} role="group" aria-label={group.label}>
      {group.buttons.map(({ code, label, Icon }) => (
        <button
          key={code}
          type="button"
          className="touch-button"
          aria-label={label}
          data-pressed={pressed.has(code)}
          onPointerDown={down(code)}
          onPointerUp={up(code)}
          onPointerCancel={up(code)}
          onPointerLeave={up(code)}
          onContextMenu={(event) => event.preventDefault()}
        >
          <Icon />
        </button>
      ))}
    </div>
  ))
}
