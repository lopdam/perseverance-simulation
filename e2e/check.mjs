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
  await page.screenshot({ path: `${OUT_DIR}/rover.png` })
  await inSequence(CAMERAS, (camera) => checkCamera(page, camera))
  await checkArrowBrowsing(page)
  await checkTouchDrive(page)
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
