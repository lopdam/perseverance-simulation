import { useEffect, useRef } from 'react'

export const useKeyboard = () => {
  const keys = useRef(new Set<string>())

  useEffect(() => {
    const pressed = keys.current
    const onDown = (event: KeyboardEvent) => pressed.add(event.code)
    const onUp = (event: KeyboardEvent) => pressed.delete(event.code)
    const onBlur = () => pressed.clear()
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  return keys
}
