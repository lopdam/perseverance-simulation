# Perseverance Mars Simulator

Drive NASA's Perseverance rover across procedurally generated Jezero-like terrain in your browser. The rover runs on a six-wheel Rapier raycast vehicle under Mars gravity, the sun follows the real Martian clock at Jezero Crater, and the rover's cameras open real raw photos from NASA's Mars 2020 mission.

**Live demo:** https://perseverance-simulation.vercel.app

| | |
|---|---|
| Live site | https://perseverance-simulation.vercel.app |
| Source | https://github.com/lopdam/perseverance-simulation |
| Rover model | [NASA-3D-Resources: Mars 2020 Perseverance Rover](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Mars%202020%20Perseverance%20Rover) |
| Photos | [Mars 2020 raw-image feed](https://mars.nasa.gov/mars2020/multimedia/raw-images/) |

---

## Contents

- [Features](#features)
- [Controls](#controls)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Simulation parameters](#simulation-parameters)
- [HUD](#hud)
- [Rover cameras](#rover-cameras)
- [Getting started](#getting-started)
- [Quality gate](#quality-gate)
- [Deployment](#deployment)
- [Credits](#credits)

---

## Features

| Feature | What it does | Where |
|---|---|---|
| Rapier physics | Six-wheel raycast vehicle with spring/damper suspension, Mars gravity (−3.71 m/s²) and a heightfield collider | `src/viewmodel/vehicle.ts` |
| Drive model | Per-wheel steering, engine force and brake: Ackermann steering while moving, turn in place when stopped | `src/domain/drive.ts` |
| Procedural terrain | Multi-octave simplex noise with a flat landing zone; one height sampler shared by the mesh and the collider | `src/domain/terrain.ts` |
| Rocks | 1 500 seeded rocks, partly buried, kept clear of the landing zone | `src/domain/rocks.ts`, `src/view/Rocks.tsx` |
| Wheel tracks | Ribbon meshes laid behind each wheel | `src/domain/tracks.ts`, `src/view/Tracks.tsx` |
| Real Mars sun | Mars24 algorithm: LMST/LTST, solar longitude (Ls), sun elevation and azimuth at Jezero; day, twilight and night with stars | `src/domain/marsSun.ts` |
| Time travel | Shift the Mars clock ±12 Mars hours in 15 min steps; **Noon** jumps to 12:00 LMST, **Live** resets | `src/domain/timeTravel.ts` |
| Telemetry HUD | Heading tape, speed, 60 s sparkline, artificial horizon, tilt status, Sol, LMST, odometer, elevation | `src/view/hud/` |
| Orbit camera | Drag/pinch/wheel orbit relative to the rover heading, eases back behind it after 2.5 s; a Rapier ray cast keeps it out of terrain and rocks | `src/domain/orbit.ts`, `src/viewmodel/useCameraClearance.ts` |
| Camera hotspots | Callouts on Mastcam-Z, Navcam, Front Hazcam and WATSON open real NASA raw photos | `src/domain/cameras.ts`, `src/view/CameraHotspots.tsx` |
| Photo viewer | Native `<dialog>` with shutter flash, top-to-bottom reveal, zoom and keyboard browsing | `src/view/photo/` |
| Touch support | Hold-to-drive pads on `pointer: coarse` screens, compact layout below 720 px | `src/view/hud/TouchDrive.tsx` |
| Accessibility | Tilt status uses an icon and text, not color alone; camera auto-return is off under `prefers-reduced-motion` | `src/view/hud/AttitudeWidget.tsx` |

---

## Controls

> Click the 3D view first so it has keyboard focus.

| Action | Keyboard | Mouse | Touch |
|---|---|---|---|
| Drive forward / back | `W` / `S` or `↑` / `↓` | | Right pad |
| Steer left / right | `A` / `D` or `←` / `→` | | Left pad |
| Turn in place | Steer while stopped | | Steer pad while stopped |
| Orbit camera | `Q` / `E` | Drag | One-finger drag |
| Zoom | `−` / `=` | Wheel | Pinch |
| Open a camera photo | | Click a hotspot | Tap a hotspot |
| Previous / next photo | `←` / `→` | Arrow buttons | Arrow buttons |
| Enlarge photo | | Click the photo | Tap the photo |
| Close viewer | `Esc` | Back button | Back button |

The rover ignores drive keys while the photo viewer is open, and keys typed inside the time-travel widget never reach the rover.

---

## Tech stack

| Layer | Technology | Version | Role |
|---|---|---|---|
| UI | React | 19 | Component tree, hooks |
| 3D | three.js | 0.187 | WebGL renderer, geometry, materials |
| 3D bindings | @react-three/fiber | 9 | Declarative three.js scene graph in React |
| 3D helpers | @react-three/drei | 10 | `useGLTF` model loading, `<Html>` callouts, `<Stars>`, `<Loader>` |
| Physics | @react-three/rapier (Rapier WASM) | 2 | Rigid bodies, raycast vehicle, heightfield, ray casts |
| Noise | simplex-noise | 4 | Terrain height field |
| Build | Vite | 8 | Dev server with HMR, production bundle |
| Language | TypeScript | 7 | Strict typing, `tsc -b` project references |
| Tests | Vitest | 5 | Unit tests for domain and physics glue |
| Lint | oxlint | 1 | Fast Rust-based linter |
| E2E | puppeteer-core + Chromium | 26 | Browser smoke test and screenshots |
| Runtime | Node.js in Docker (`node:24-bookworm-slim`) | 24 | Every tool runs in a container |
| Hosting | Vercel | | Production on `main`, previews on PRs |

---

## Architecture

The code follows **MVVM** with a one-way dependency rule: `domain → viewmodel → view`.

```mermaid
flowchart LR
    subgraph External
        K[Keyboard / touch]
        C[System clock]
        N[NASA raw-image API]
    end

    subgraph Domain["src/domain — pure TypeScript"]
        D1[terrain · rocks · tracks]
        D2[drive · rover · orbit]
        D3[marsSun · timeTravel · telemetry]
        D4[cameras · photoViewer]
    end

    subgraph ViewModel["src/viewmodel — React hooks"]
        V1[useDriveInput · roverInput]
        V2[vehicle · useRoverViewModel]
        V3[useTelemetryFeed · useMarsSun · useTimeTravel]
        V4[useOrbitInput · useCameraClearance]
        V5[usePhotoViewer]
    end

    subgraph View["src/view — R3F + HTML"]
        S[Scene · World · Terrain · Rocks · Rover · Tracks · MarsSky · SunLight · FollowCamera]
        H[HUD widgets]
        P[CameraHotspots · PhotoViewer]
    end

    K --> V1
    C --> V3
    N --> P
    Domain --> ViewModel --> View
```

### Layer rules

| Layer | Contains | May import | Must not import |
|---|---|---|---|
| `src/domain/` | Pure functions and types (math, reducers, data) | Other domain files | React, three.js, Rapier |
| `src/viewmodel/` | Hooks that turn input, physics and domain functions into view state | Domain, React, Rapier | View components |
| `src/view/` | R3F scene components and HTML HUD | Viewmodel, domain types | Business logic of its own |

### Frame loop: from key press to HUD

```mermaid
sequenceDiagram
    participant In as useDriveInput
    participant RI as inputFromKeys
    participant DC as driveCommand
    participant RV as Rapier raycast vehicle
    participant RS as nextRoverState
    participant TF as useTelemetryFeed
    participant HUD as HUD widgets

    In->>RI: pressed key codes (keyboard + touch pads)
    RI->>DC: throttle, steer ∈ [−1, 1]
    DC->>RV: per-wheel steering, engine force, brake
    RV->>RS: chassis pose and velocity
    RS->>TF: RoverState → toTelemetry (10 Hz)
    TF->>HUD: latest Telemetry + 60 s history
```

### Sun and time

```mermaid
flowchart LR
    A[Date.now] --> B[useTimeTravel<br/>offset ±12 Mars h]
    B --> C[marsClock<br/>LMST · LTST · Ls]
    C --> D[marsSun<br/>elevation · azimuth]
    D --> E[sunDirection / daylight]
    E --> F[SunLight · MarsSky · stars]
    C --> G[MissionStrip<br/>Sol · LMST]
```

---

## Project structure

```
perseverance-simulation/
├── Dockerfile                  node:24-bookworm-slim + Chromium
├── compose.yaml                web service, port 5173, node_modules volume
├── vercel.json                 Vercel build and cache headers
├── vite.config.ts              host 0.0.0.0, polling watch, allowedHosts: web
├── e2e/
│   └── check.mjs               browser part of npm run check
├── public/
│   └── models/
│       └── perseverance.glb    real NASA rover model (4.99 MB)
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── domain/                 pure TypeScript, each with *.test.ts
    │   ├── random.ts           seededRandom(seed)
    │   ├── terrain.ts          heightAt, sampleHeights, columnMajor
    │   ├── rocks.ts            scatterRocks(seed, count, area)
    │   ├── tracks.ts           wheel track points and ribbon mesh math
    │   ├── rover.ts            RoverState, orientation, nextRoverState
    │   ├── drive.ts            driveCommand (Ackermann + turn in place)
    │   ├── orbit.ts            CHASE_ORBIT, rotateOrbit, zoomOrbit, relaxOrbit, orbitOffset
    │   ├── marsSun.ts          marsClock, marsSun, sunDirection, daylight
    │   ├── timeTravel.ts       MARS_HOUR_MS, travelOffsetMs, offsetToLmst, offsetLabel
    │   ├── telemetry.ts        toTelemetry, solAt
    │   ├── telemetryHistory.ts appendSample (bounded history)
    │   ├── attitude.ts         tiltStatus
    │   ├── headingTape.ts      headingTicks
    │   ├── sparkline.ts        sparklinePath
    │   ├── cameras.ts          CAMERAS with curated NASA photos, daysAgo, ageLabel
    │   └── photoViewer.ts      viewer reducer: open, step, toggleZoom, close
    ├── viewmodel/              React hooks
    │   ├── useDriveInput.ts    keyboard + touch pressed set
    │   ├── roverInput.ts       key map → throttle/steer
    │   ├── vehicle.ts          Rapier raycast vehicle, suspension
    │   ├── useRoverViewModel.ts
    │   ├── useTelemetryFeed.ts
    │   ├── useMarsSun.ts
    │   ├── useTimeTravel.ts
    │   ├── useOrbitInput.ts    drag, pinch, wheel, keys
    │   ├── useCameraClearance.ts  Rapier ray cast
    │   └── usePhotoViewer.ts
    └── view/
        ├── Scene.tsx, World.tsx, Terrain.tsx, Rocks.tsx, Rover.tsx, Tracks.tsx
        ├── MarsSky.tsx, SunLight.tsx, FollowCamera.tsx, textures.ts
        ├── CameraHotspots.tsx
        ├── model/              split the GLB's wheel mesh into 6 wheels, camera anchors
        ├── photo/              PhotoViewer, PhotoFrame, icons
        └── hud/                Hud, DriveCluster, AttitudeWidget, MissionStrip, TimeTravel,
                                ControlsHint, DeveloperContact, TouchDrive, WarningIcon
```

---

## Simulation parameters

| Parameter | Value | Source |
|---|---|---|
| Gravity | −3.71 m/s² (Mars) | Rapier world |
| Terrain size | 400 m × 400 m, 256 × 256 segments | `TERRAIN_SIZE`, `TERRAIN_SEGMENTS` |
| Terrain seed | 2020 | `TERRAIN_SEED` |
| Landing zone | flat 8 m radius, 30 m blend | `LANDING_ZONE` |
| Rocks | 1 500, 30 % buried, 6 m clear radius | `ROCK_COUNT`, `CLEAR_RADIUS` |
| Max speed | 3 m/s | `DRIVE.maxSpeed` |
| Turn rate | 0.6 rad/s | `DRIVE.turnRate` |
| Suspension rest length / travel | 0.3 m / 0.25 m | `SUSPENSION` |
| Suspension stiffness / compression / relaxation | 45 / 4.5 / 5.5 | `SUSPENSION` |
| Friction slip / side friction | 2.4 / 1.2 | `SUSPENSION` |
| Camera distance | 4 – 25 m (chase: 9 m back, 3 m up) | `orbit.ts` |
| Camera auto-return | 2.5 s after last input | `relaxOrbit` |
| Landing time (Sol 0) | 2021-02-18 20:55 UTC | `LANDING_UTC` |
| Sol length | 88 775 244 ms (24 h 39 m 35 s) | `SOL_MS` |
| Telemetry rate / history | 10 Hz / 60 s | `useTelemetryFeed` |

---

## HUD

```
┌───────────────────────────────────────────────────────────────┐
│ Mission strip: Sol · LMST · odometer · elevation      GitHub  │
│ Time travel: ±12 Mars h slider · Noon · Live                  │
│                                                               │
│                         3D view (canvas)                      │
│                                                               │
│ Attitude:            Drive cluster:              Controls     │
│ horizon · pitch ·    heading tape · speed ·      hint (fades  │
│ roll · tilt status   60 s sparkline              after drive) │
└───────────────────────────────────────────────────────────────┘
```

The HUD layer uses `pointer-events: none`, so clicks reach the canvas. Only the time-travel widget, the GitHub link and the touch pads take pointer input.

### Tilt status

Tilt is the larger of |pitch| and |roll|.

| Tilt | Status | Shown as |
|---|---|---|
| < 15° | Nominal | Text |
| ≥ 15° | Caution | Warning icon + text |
| ≥ 25° | Warning | Warning icon + text |

### Responsive behavior

| Condition | Change |
|---|---|
| Width < 720 px | Sparkline and controls hint hidden, GitHub link shows only the icon |
| `pointer: coarse` | Hold-to-drive pads (64 px buttons), keyboard hint hidden |
| `prefers-reduced-motion` | Camera does not ease back behind the rover |

---

## Rover cameras

| Camera | Mounted on | Photos |
|---|---|---|
| Mastcam-Z | Remote sensing mast | 4 color (`EBY`) frames |
| Navcam | Remote sensing mast | 4 frames |
| Front Hazcam | Front of the chassis | 4 frames |
| WATSON | Robotic arm turret | 4 frames |

```mermaid
flowchart LR
    A[Click hotspot] --> B[usePhotoViewer: open]
    B --> C[Load photo N from mars.nasa.gov]
    C --> D[Shutter flash + reveal]
    C --> E[Preload photo N+1]
    D --> F{Input}
    F -- ← / → --> C
    F -- click --> G[toggleZoom]
    F -- Esc --> H[close]
```

Photos are hand-picked from the raw-image API and load one at a time with the next one preloaded, because requesting many at once fails.

---

## Getting started

Everything runs in Docker. Do not run `npm`, `npx` or `node` on the host.

### Prerequisites

- Docker Desktop (`open -a Docker` on macOS)

### Setup

```sh
docker compose build                      # build the image (Node 24 + Chromium)
docker compose run --rm web npm ci        # install dependencies into the node_modules volume
docker compose up -d web                  # dev server → http://localhost:5173
```

### Commands

| Task | Command |
|---|---|
| Dev server logs | `docker compose logs -f web` |
| Stop | `docker compose down` |
| Unit tests | `docker compose run --rm web npx vitest run` |
| Type check | `docker compose run --rm web npx tsc -b` |
| Lint | `docker compose run --rm web npx oxlint` |
| React analysis | `docker compose run --rm web npx react-doctor@latest` |
| Full check | `docker compose run --rm web npm run check` |
| Production build | `docker compose run --rm web npm run build` |
| Add a dependency | `docker compose run --rm web npm i <pkg>` |

### Container notes

| Setting | Why |
|---|---|
| Dev server on `0.0.0.0` | Reachable from the host through the published port |
| `server.watch.usePolling: true` | Hot reload works through the bind mount |
| `node_modules` named volume | Keeps Linux (glibc) binaries out of the host folder |
| `up -d` (detached) | An attached `up` exits when another `compose run` container finishes |

---

## Quality gate

A change is done when `npm run check` passes, react-doctor is clean and the screenshots look right.

```mermaid
flowchart LR
    A[vitest run] --> B[tsc -b] --> C[oxlint] --> D[e2e/check.mjs]
    D --> E[Chromium opens http://web:5173]
    E --> F[Press Noon → rover-daytime.png]
    E --> G[Open every camera photo]
    F & G --> H[e2e/screenshots/]
```

The browser step needs the dev server running (`docker compose up -d web`).

---

## Deployment

```mermaid
flowchart LR
    A[git push] --> B{Branch}
    B -- main --> C[Vercel production<br/>perseverance-simulation.vercel.app]
    B -- pull request --> D[Vercel preview URL]
```

| `vercel.json` setting | Value |
|---|---|
| Framework | `vite` |
| Install | `npm ci` |
| Build | `npm run build` (`tsc -b && vite build`) |
| Output | `dist/` |
| Cache | `/models/*` served with `Cache-Control: public, max-age=31536000, immutable` |

---

## Credits

- Rover 3D model and raw images: [NASA / JPL-Caltech](https://mars.nasa.gov/mars2020/)
- Mars time and sun position: [Mars24 algorithm](https://www.giss.nasa.gov/tools/mars24/help/algorithm.html) (NASA GISS)
- Developer: [@lopdam](https://github.com/lopdam)
