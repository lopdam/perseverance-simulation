export type CameraId = 'mastcam' | 'navcam' | 'hazcam' | 'watson'

export type MarsPhoto = {
  id: string
  sol: number
  takenUtc: string
  url: string
  page: string
  alt: string
}

export type RoverCamera = {
  id: CameraId
  name: string
  node: string
  photos: readonly MarsPhoto[]
}

const DAY_MS = 86_400_000
const relativeDays = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

export const daysAgo = (takenUtc: string, nowMs: number) => Math.max(0, Math.floor((nowMs - Date.parse(takenUtc)) / DAY_MS))

export const ageLabel = (days: number) => relativeDays.format(-days, 'day')

export const CAMERAS: readonly RoverCamera[] = [
  {
    id: 'mastcam',
    name: 'Mastcam-Z',
    node: 'Mastcam_Z_cams',
    photos: [
      {
        id: 'ZL0_2024_0846622560_144EBY_N0930000ZCAM10058_1100LMJ',
        sol: 2024,
        takenUtc: '2026-10-30T09:21:36.573Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02024/ids/edr/browse/zcam/ZL0_2024_0846622560_144EBY_N0930000ZCAM10058_1100LMJ02_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/ZL0_2024_0846622560_144EBY_N0930000ZCAM10058_1100LMJ',
        alt: "A large pitted rock with a pale streak across its face, resting on red sand",
      },
      {
        id: 'ZL0_2031_0847238184_973EBY_N0930000ZCAM04502_1100LMJ',
        sol: 2031,
        takenUtc: '2026-11-06T12:21:50.479Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02031/ids/edr/browse/zcam/ZL0_2031_0847238184_973EBY_N0930000ZCAM04502_1100LMJ01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/ZL0_2031_0847238184_973EBY_N0930000ZCAM04502_1100LMJ',
        alt: "A layered rock outcrop with fractured, wind-carved faces",
      },
      {
        id: 'ZL0_2024_0846622583_145EBY_N0930000ZCAM10058_1100LMJ',
        sol: 2024,
        takenUtc: '2026-10-30T09:21:53.576Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02024/ids/edr/browse/zcam/ZL0_2024_0846622583_145EBY_N0930000ZCAM10058_1100LMJ02_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/ZL0_2024_0846622583_145EBY_N0930000ZCAM10058_1100LMJ',
        alt: "Two stacked rocks with bright, pitted tops on fine red soil",
      },
      {
        id: 'ZL0_2024_0846622343_145EBY_N0930000ZCAM10058_1100LMJ',
        sol: 2024,
        takenUtc: '2026-10-30T09:18:01.575Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02024/ids/edr/browse/zcam/ZL0_2024_0846622343_145EBY_N0930000ZCAM10058_1100LMJ02_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/ZL0_2024_0846622343_145EBY_N0930000ZCAM10058_1100LMJ',
        alt: "A lone jagged pale rock among small pebbles",
      },
    ],
  },
  {
    id: 'navcam',
    name: 'Navcam',
    node: 'NavCams',
    photos: [
      {
        id: 'NLF_2022_0846456110_237ECM_N0930000NCAM02022_01_195J',
        sol: 2022,
        takenUtc: '2026-10-28T11:07:05.389Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02022/ids/edr/browse/ncam/NLF_2022_0846456110_237ECM_N0930000NCAM02022_01_195J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/NLF_2022_0846456110_237ECM_N0930000NCAM02022_01_195J',
        alt: "Rolling hills on the horizon behind the rover's deck",
      },
      {
        id: 'NLF_2022_0846455939_237ECM_N0930000NCAM02022_01_195J',
        sol: 2022,
        takenUtc: '2026-10-28T11:04:14.239Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02022/ids/edr/browse/ncam/NLF_2022_0846455939_237ECM_N0930000NCAM02022_01_195J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/NLF_2022_0846455939_237ECM_N0930000NCAM02022_01_195J',
        alt: "A wide sloping plain running up to a hazy ridge",
      },
      {
        id: 'NLF_2023_0846549056_005ECM_N0930000NCAM00709_03_095J',
        sol: 2023,
        takenUtc: '2026-10-29T12:56:14.159Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02023/ids/edr/browse/ncam/NLF_2023_0846549056_005ECM_N0930000NCAM00709_03_095J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/NLF_2023_0846549056_005ECM_N0930000NCAM00709_03_095J',
        alt: "The robotic arm, marked MARS 2020, reaching over scattered rocks",
      },
      {
        id: 'NLF_2057_0849550833_800ECM_N0930000NCAM00347_01_195J',
        sol: 2057,
        takenUtc: '2026-12-03T06:46:13.801Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02057/ids/edr/browse/ncam/NLF_2057_0849550833_800ECM_N0930000NCAM00347_01_195J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/NLF_2057_0849550833_800ECM_N0930000NCAM00347_01_195J',
        alt: "The robotic arm stretched out over a pebble-strewn plain",
      },
    ],
  },
  {
    id: 'hazcam',
    name: 'Front Hazcam',
    node: 'hazcams_front',
    photos: [
      {
        id: 'FLF_2057_0849552492_692ECM_N0930000FHAZ00206_01_295J',
        sol: 2057,
        takenUtc: '2026-12-03T07:13:52.998Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02057/ids/edr/browse/fcam/FLF_2057_0849552492_692ECM_N0930000FHAZ00206_01_295J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/FLF_2057_0849552492_692ECM_N0930000FHAZ00206_01_295J',
        alt: "The arm's turret held over rocky ground, with hills on the horizon",
      },
      {
        id: 'FLF_2023_0846549745_302ECM_N0930000FHAZ00206_01_295J',
        sol: 2023,
        takenUtc: '2026-10-29T13:07:42.945Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02023/ids/edr/browse/fcam/FLF_2023_0846549745_302ECM_N0930000FHAZ00206_01_295J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/FLF_2023_0846549745_302ECM_N0930000FHAZ00206_01_295J',
        alt: "The arm's turret over a rocky slope in the rover's shadow, with a ridge beyond",
      },
      {
        id: 'FLF_2018_0846090574_426ECM_N0920000FHAZ02008_04_095J',
        sol: 2018,
        takenUtc: '2026-10-24T05:34:46.324Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02018/ids/edr/browse/fcam/FLF_2018_0846090574_426ECM_N0920000FHAZ02008_04_095J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/FLF_2018_0846090574_426ECM_N0920000FHAZ02008_04_095J',
        alt: "A rock-covered hillside rising to a ridge",
      },
      {
        id: 'FLF_2057_0849551464_020ECM_N0930000FHAZ02008_01_090J',
        sol: 2057,
        takenUtc: '2026-12-03T06:56:44.056Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02057/ids/edr/browse/fcam/FLF_2057_0849551464_020ECM_N0930000FHAZ02008_01_090J01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/FLF_2057_0849551464_020ECM_N0930000FHAZ02008_01_090J',
        alt: "A bright fractured rock up close among smaller stones",
      },
    ],
  },
  {
    id: 'watson',
    name: 'WATSON',
    node: 'WATSON',
    photos: [
      {
        id: 'SIF_2023_0846549705_738EBY_N0930000SRLC02503_0000LMJ',
        sol: 2023,
        takenUtc: '2026-10-29T13:07:04.002Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02023/ids/edr/browse/shrlc/SIF_2023_0846549705_738EBY_N0930000SRLC02503_0000LMJ01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/SIF_2023_0846549705_738EBY_N0930000SRLC02503_0000LMJ',
        alt: "A whole pale rock speckled with dark pits, seen up close",
      },
      {
        id: 'SIF_2057_0849551970_140EBY_N0930000SRLC02531_0000LMJ',
        sol: 2057,
        takenUtc: '2026-12-03T07:05:15.868Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02057/ids/edr/browse/shrlc/SIF_2057_0849551970_140EBY_N0930000SRLC02531_0000LMJ01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/SIF_2057_0849551970_140EBY_N0930000SRLC02531_0000LMJ',
        alt: "A pitted rock face half in sunlight and half in shadow",
      },
      {
        id: 'SIF_2057_0849552587_789EBY_N0930000SRLC00441_0000LMJ',
        sol: 2057,
        takenUtc: '2026-12-03T07:15:33.871Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02057/ids/edr/browse/shrlc/SIF_2057_0849552587_789EBY_N0930000SRLC00441_0000LMJ01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/SIF_2057_0849552587_789EBY_N0930000SRLC00441_0000LMJ',
        alt: "A rock surface riddled with dark holes, seen very close",
      },
      {
        id: 'SIF_2023_0846550026_515EBY_N0930000SRLC00630_0000LMJ',
        sol: 2023,
        takenUtc: '2026-10-29T13:12:46.007Z',
        url: 'https://mars.nasa.gov/mars2020-raw-images/pub/ods/surface/sol/02023/ids/edr/browse/shrlc/SIF_2023_0846550026_515EBY_N0930000SRLC00630_0000LMJ01_1200.jpg',
        page: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/SIF_2023_0846550026_515EBY_N0930000SRLC00630_0000LMJ',
        alt: "Bright rock texture with deep brown pockets at high magnification",
      },
    ],
  },
]

export const cameraById = (id: CameraId) => CAMERAS.find((camera) => camera.id === id) ?? CAMERAS[0]
