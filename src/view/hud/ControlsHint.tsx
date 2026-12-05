import { useEffect, useState } from 'react'
import { DRIVE_KEYS } from '../../viewmodel/roverInput'

export const ControlsHint = () => {
  const [driven, setDriven] = useState(false)

  useEffect(() => {
    if (driven) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (DRIVE_KEYS.has(event.code)) setDriven(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [driven])

  return (
    <aside className={driven ? 'hud-widget hud-hint hud-hint-hidden' : 'hud-widget hud-hint'} aria-hidden={driven}>
      <p>
        <kbd>W</kbd>
        <kbd>S</kbd> drive · <kbd>A</kbd>
        <kbd>D</kbd> steer
      </p>
      <p>
        Drag or <kbd>Q</kbd>
        <kbd>E</kbd> look · scroll or <kbd>−</kbd>
        <kbd>=</kbd> zoom
      </p>
      <p className="hud-label">Click a glowing camera for a real Mars photo</p>
    </aside>
  )
}
