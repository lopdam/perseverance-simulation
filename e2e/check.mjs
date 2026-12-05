import { mkdir } from 'node:fs/promises'
import puppeteer from 'puppeteer-core'

const APP_URL = process.env.CHECK_URL ?? 'http://web:5173/'
const OUT_DIR = 'e2e/screenshots'
const CAMERAS = ['mastcam', 'navcam', 'hazcam', 'watson']
const PHOTO_TIMEOUT_MS = 60_000
const CHROMIUM_FLAGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

const inSequence = (items, step) => items.reduce((chain, item) => chain.then(() => step(item)), Promise.resolve())

const waitForPhoto = (page) =>
  page.waitForFunction(
    () => {
      const frame = document.querySelector('dialog[open] .photo-frame')
      const image = frame?.querySelector('img')
      return frame?.dataset.state === 'revealed' && image?.complete && image.naturalWidth > 0
    },
    { timeout: PHOTO_TIMEOUT_MS },
  )

const photoTitle = (page) =>
  page.$eval('dialog[open] .photo-caption', (caption) => caption.textContent.replace(/NASA.*/, '').trim())

const checkCamera = async (page, camera) => {
  await page.click(`[data-camera="${camera}"]`)
  await waitForPhoto(page)
  await page.screenshot({ path: `${OUT_DIR}/photo-${camera}.png` })
  console.log(`✓ ${camera}: ${await photoTitle(page)}`)
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog.photo-dialog[open]', { hidden: true })
}

const checkArrowBrowsing = async (page) => {
  await page.click('[data-camera="navcam"]')
  await waitForPhoto(page)
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(() => document.querySelector('.photo-count')?.textContent?.startsWith('2'))
  await waitForPhoto(page)
  await page.screenshot({ path: `${OUT_DIR}/photo-navcam-next.png` })
  console.log(`✓ arrow key: ${await photoTitle(page)}`)
  await page.click('.photo-close')
  await page.waitForSelector('dialog.photo-dialog[open]', { hidden: true, timeout: 5_000 })
  console.log('✓ close button')
}

const speedAbove = (page, limit) =>
  page.waitForFunction((min) => Number.parseFloat(document.querySelector('.speed-value')?.textContent ?? '0') > min, { timeout: 30_000 }, limit)

const pointer = (page, selector, type) =>
  page.$eval(selector, (button, eventType) => button.dispatchEvent(new PointerEvent(eventType, { bubbles: true, pointerType: 'touch' })), type)

const canvasCenter = async (page) => {
  const box = await page.$eval('canvas', (canvas) => {
    const { x, y, width, height } = canvas.getBoundingClientRect()
    return { x: x + width / 2, y: y + height / 3 }
  })
  return box
}

const checkMouseOrbit = async (page) => {
  const { x, y } = await canvasCenter(page)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 300, y - 80, { steps: 12 })
  await page.mouse.up()
  await page.mouse.wheel({ deltaY: 400 })
  await new Promise((resolve) => setTimeout(resolve, 1200))
  await page.screenshot({ path: `${OUT_DIR}/rover-orbit.png` })
  console.log('✓ mouse orbit')
}

const checkTouchOrbit = async (page) => {
  const { x, y } = await canvasCenter(page)
  await page.touchscreen.touchStart(x, y)
  await page.touchscreen.touchMove(x - 120, y + 20)
  await page.touchscreen.touchMove(x - 200, y + 40)
  await page.touchscreen.touchEnd()
  await new Promise((resolve) => setTimeout(resolve, 1200))
  await page.screenshot({ path: `${OUT_DIR}/rover-mobile-orbit.png` })
  console.log('✓ touch orbit')
}

const checkTouchDrive = async (page) => {
  const forward = '.touch-button[aria-label="Drive forward"]'
  await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true })
  await page.reload({ waitUntil: 'networkidle2', timeout: 120_000 })
  await page.waitForFunction((count) => document.querySelectorAll('[data-camera]').length === count, { timeout: 120_000 }, CAMERAS.length)
  await page.waitForSelector(forward, { visible: true })
  await page.screenshot({ path: `${OUT_DIR}/rover-mobile.png` })
  await pointer(page, forward, 'pointerdown')
  await speedAbove(page, 0.2)
  await page.screenshot({ path: `${OUT_DIR}/rover-mobile-driving.png` })
  await pointer(page, forward, 'pointerup')
  console.log('✓ touch drive')
  await checkTouchOrbit(page)
}

const offsetText = (page) => page.$eval('.time-offset', (output) => output.textContent)

const checkTimeTravel = async (browser) => {
  const day = await browser.newPage()
  await day.setViewport({ width: 1440, height: 900 })
  await day.goto(APP_URL, { waitUntil: 'networkidle2', timeout: 120_000 })
  await day.waitForFunction((count) => document.querySelectorAll('[data-camera]').length === count, { timeout: 120_000 }, CAMERAS.length)
  await day.click('.hud-time ::-p-text(Noon)')
  await day.waitForFunction(() => /LMST\s*12:/.test(document.querySelector('.hud-mission')?.textContent ?? ''), { timeout: 10_000 })
  await new Promise((resolve) => setTimeout(resolve, 2000))
  await day.screenshot({ path: `${OUT_DIR}/rover-daytime.png` })
  console.log(`✓ time travel to noon: ${await offsetText(day)}`)
  await day.click('.hud-time ::-p-text(Live)')
  await day.waitForFunction(() => document.querySelector('.time-offset')?.textContent === 'Live')
  await day.close()
  console.log('✓ back to live time')
}

await mkdir(OUT_DIR, { recursive: true })
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, args: CHROMIUM_FLAGS, protocolTimeout: 180_000 })
const pageErrors = []
const page = await browser.newPage()

try {
  page.on('pageerror', (error) => pageErrors.push(String(error)))
  page.on('console', (message) => message.type() === 'error' && pageErrors.push(message.text()))
  await page.setViewport({ width: 1440, height: 900 })
  const response = await page.goto(APP_URL, { waitUntil: 'networkidle2', timeout: 120_000 })
  if (!response?.ok()) throw new Error(`${APP_URL} answered ${response?.status()}`)
  await page.waitForFunction((count) => document.querySelectorAll('[data-camera]').length === count, { timeout: 120_000 }, CAMERAS.length)
  await page.waitForSelector('a.hud-contact-link[href="https://github.com/lopdam"]')
  await page.waitForSelector('.touch-steer', { hidden: true })
  await page.waitForFunction(() => /LMST\s*\d{2}:\d{2}/.test(document.querySelector('.hud-mission')?.textContent ?? ''))
  await page.screenshot({ path: `${OUT_DIR}/rover.png` })
  await inSequence(CAMERAS, (camera) => checkCamera(page, camera))
  await checkArrowBrowsing(page)
  await checkMouseOrbit(page)
  await checkTouchDrive(page)
  await checkTimeTravel(browser)
  if (pageErrors.length) throw new Error(`page errors: ${pageErrors.join(' | ')}`)
  console.log(`check passed, screenshots in ${OUT_DIR}`)
} catch (error) {
  console.error(`check failed: ${error.message}`)
  pageErrors.forEach((pageError) => console.error(`page error: ${pageError}`))
  await page.screenshot({ path: `${OUT_DIR}/failure.png` }).catch(() => {})
  process.exitCode = 1
} finally {
  await browser.close()
}
