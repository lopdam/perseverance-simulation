import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { seededRandom } from '../domain/random'

const canvasTexture = (size: number, paint: (context: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) paint(context)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  return texture
}

export const regolithTexture = (seed: number) =>
  canvasTexture(256, (context) => {
    const random = seededRandom(seed)
    context.fillStyle = '#e6e6e6'
    context.fillRect(0, 0, 256, 256)
    Array.from({ length: 2600 }).forEach(() => {
      const shade = Math.floor(170 + random() * 85)
      context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`
      const radius = 0.4 + random() ** 4 * 2.2
      context.beginPath()
      context.arc(random() * 256, random() * 256, radius, 0, Math.PI * 2)
      context.fill()
    })
  })

export const haloTexture = () =>
  canvasTexture(128, (context) => {
    const glow = context.createRadialGradient(64, 64, 0, 64, 64, 64)
    glow.addColorStop(0, 'rgb(255 255 250 / 1)')
    glow.addColorStop(0.06, 'rgb(250 252 255 / 1)')
    glow.addColorStop(0.1, 'rgb(210 228 255 / 0.55)')
    glow.addColorStop(0.35, 'rgb(160 190 240 / 0.18)')
    glow.addColorStop(1, 'rgb(160 190 240 / 0)')
    context.fillStyle = glow
    context.fillRect(0, 0, 128, 128)
  })

const GROUSERS_PER_TILE = 4

export const treadTexture = () =>
  canvasTexture(128, (context) => {
    context.clearRect(0, 0, 128, 128)
    context.fillStyle = 'rgba(70, 32, 14, 0.55)'
    context.fillRect(10, 0, 108, 128)
    context.strokeStyle = 'rgba(38, 16, 6, 0.9)'
    context.lineWidth = 6
    context.lineCap = 'round'
    Array.from({ length: GROUSERS_PER_TILE }, (_, i) => (i + 0.5) * (128 / GROUSERS_PER_TILE)).forEach((y) => {
      context.beginPath()
      context.moveTo(16, y + 10)
      context.lineTo(64, y - 6)
      context.lineTo(112, y + 10)
      context.stroke()
    })
  })
