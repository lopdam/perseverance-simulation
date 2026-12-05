# Perseverance Mars Simulator

A browser 3D simulation of NASA's Perseverance rover driving on Mars terrain, with a HUD of telemetry widgets over the 3D view. The rover's cameras open real NASA raw photos. It's the demo project for a 1-hour Claude Code class.

## Stack
- Vite + React + TypeScript
- three, @react-three/fiber, @react-three/drei, simplex-noise
- @react-three/rapier (Rapier physics: raycast vehicle with six wheels, Mars gravity −3.71 m/s², heightfield terrain)
- Rover model: real NASA GLB in `public/models/perseverance.glb`, from https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/Mars%202020%20Perseverance%20Rover/Mars%202020%20Perseverance%20Rover.glb
- vitest for tests; `npm run check` drives Chromium with puppeteer-core
- Image: `node:24-bookworm-slim` plus Chromium (Debian, so the `node_modules` volume holds glibc binaries)

## Rules
- Everything runs in containers (Docker). Never run `npm`, `npx` or `node` on the host.
- Arrow function components only.
- MVVM with clean layers. The dependency direction is `domain → viewmodel → view`:
  - `src/domain/` holds pure TypeScript functions and types, with no React or three.js imports
  - `src/viewmodel/` holds hooks that turn input and domain functions into state for the view
  - `src/view/` holds R3F and HTML components that only read the viewmodel
- Write in a functional style: `map`, `filter` and `reduce` over loops, and immutable state updates.
- Follow SOLID: one responsibility per file, small functions.
- Add no comments unless the code cannot show the why.
- Don't add a dependency for a few lines of code. Use no state library. Physics goes through Rapier only.

## Commands
```sh
open -a Docker                                         # start Docker Desktop, once per boot
docker compose build                                   # build the image
docker compose run --rm web npm ci                     # install dependencies into the node_modules volume
docker compose run --rm web npm i <pkg>                # add a dependency
docker compose up -d web                               # dev server → http://localhost:5173
docker compose logs -f web                             # dev server logs
docker compose down                                    # stop
docker compose run --rm web npx vitest run             # tests
docker compose run --rm web npx tsc -b                 # type check
docker compose run --rm web npx oxlint                 # lint
docker compose run --rm web npx react-doctor@latest    # React analysis
docker compose run --rm web npm run check              # vitest, tsc, oxlint, then a browser run against the dev server
docker compose run --rm web npm run build              # production build into dist/, the same one Vercel runs
```
Deploy: Vercel's GitHub integration deploys every push to `main` and gives each PR a preview URL. Build settings live in `vercel.json`.
The Vite dev server must listen on `0.0.0.0` and use `server.watch.usePolling: true` so hot reload works through the bind mount. `node_modules` lives in the named volume `node_modules`, not on the host.
Run the dev server detached (`-d`). An attached `up` exits when another `docker compose run` container finishes.
`npm run check` opens `http://web:5173` (allowed in `server.allowedHosts`), so the dev server must be up. Its screenshots go to `e2e/screenshots/`.

## Done check
A change is done only when:
1. `npm run check` passes (vitest, tsc, oxlint, and every camera opens its photo in the browser)
2. react-doctor is clean
3. the screenshots in `e2e/screenshots/` look right

## HUD widgets
- `useTelemetryFeed` keeps the latest `Telemetry` and a 60 s history, updated 10 times a second.
- Every value is shown once, and the most important values are the most prominent:
  - Bottom-center drive cluster: the heading tape, speed and a 60 s speed sparkline.
  - Bottom-left attitude: an artificial horizon, pitch and roll, and the tilt status (caution at 15° or more, warning at 25° or more, shown with an icon and text, not by color alone).
  - Top-left mission strip: Sol, LMST (Jezero local mean solar time), odometer and elevation.
  - Top-left time travel, under the mission strip: a slider shifts the Mars clock ±12 Mars hours (15 min steps) for the sun, sky and telemetry. Noon jumps to 12:00 LMST the shortest way, and Live resets. Keys pressed inside it don't reach the rover.
  - Bottom-right controls hint: it fades out after the first drive key.
  - Top-right developer contact: GitHub link only. Besides the touch pads and the time-travel widget, it is the only HUD element with `pointer-events: auto`. Below 720 px it shows only the icon.
- The HUD layer has `pointer-events: none`, so clicks go to the canvas.
- Below 720 px the sparkline and hint are hidden.
- Keyboard driving needs focus on the 3D view. Click it first.
- Camera: drag (mouse or one finger) orbits around the rover, wheel or pinch zooms, Q/E and −/= do the same from the keyboard. The orbit is relative to the rover heading and eases back behind it 2.5 s after the last input (not under reduced motion). A Rapier ray cast keeps the camera out of terrain and rocks.
- Sun: placed from the real current time at Jezero (Mars24 algorithm in `marsSun.ts`), so the scene can be at night (dark sky, stars, dim ambient). `npm run check` presses Noon in the time-travel widget for `rover-daytime.png`, then Live.
- Touch screens (`pointer: coarse`) get hold-to-drive pads that send the arrow key codes into the same pressed set: steering bottom-left, throttle bottom-right, 64 px buttons. The keyboard hint is hidden there. The pads also have `pointer-events: auto`.

## Camera photos
- `src/domain/cameras.ts` lists four cameras (Mastcam-Z, Navcam, Front Hazcam, WATSON), each with its GLB node and 4 hand-picked photos from the raw-image API (`https://mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020&feedtype=json&ver=1.2&num=100&page=0&order=sol+desc&search=%7CNAVCAM_LEFT%7C`).
- To pick photos, download them and look at them first. Keep color frames with Mars in view: horizons, the arm over the ground, close-up rocks. Skip empty sky, the sun, calibration targets, single-filter Mastcam-Z frames (keep `EBY`) and thumbnails.
- Photos load live from mars.nasa.gov, one at a time, and the next one is preloaded. Loading many at once fails, so don't prefetch the whole list.
- Hotspots are drei `<Html>` callouts: a marker on the part and a 44 px glowing button offset to its own side, because the mast and front cameras overlap on screen.
- The viewer is a native `<dialog>`: shutter and flash, a top-to-bottom reveal, click to enlarge, ←/→ to browse, Esc to go back. The rover ignores drive keys while it is open.

## Target structure
```
Dockerfile, compose.yaml, .dockerignore
public/models/perseverance.glb   real NASA model (4.99 MB)
src/domain/random.ts           seededRandom(seed)
src/domain/terrain.ts          heightAt (flat landing zone), sampleHeights/columnMajor shared by mesh and collider
src/domain/rover.ts            RoverState, orientation, nextRoverState (read from the physics body)
src/domain/drive.ts            driveCommand: per-wheel steering/force/brake (Ackermann + turn in place)
src/domain/tracks.ts           wheel track points and ribbon mesh math
src/domain/telemetryHistory.ts appendSample (bounded history)
src/domain/attitude.ts         tiltStatus
src/domain/headingTape.ts      headingTicks for the compass tape
src/domain/sparkline.ts        sparklinePath (bucketed SVG points)
src/domain/rocks.ts            scatterRocks(seed, count, area)
src/domain/telemetry.ts        toTelemetry, solAt (sols since landing)
src/domain/timeTravel.ts       MARS_HOUR_MS, travelOffsetMs, offsetToLmst, offsetLabel
src/domain/marsSun.ts          marsClock (LMST/LTST, Ls), marsSun (elevation/azimuth at Jezero), sunDirection, daylight
src/domain/orbit.ts            Orbit, CHASE_ORBIT, rotateOrbit, zoomOrbit, relaxOrbit, orbitOffset
src/domain/cameras.ts          CAMERAS with curated NASA photos, daysAgo, ageLabel
src/domain/photoViewer.ts      viewer reducer: open, step, toggleZoom, close
src/domain/*.test.ts
src/viewmodel/useDriveInput.ts (keyboard + touch pressed set), roverInput.ts, vehicle.ts (Rapier raycast vehicle), useTelemetryFeed.ts, usePhotoViewer.ts, useMarsSun.ts, useTimeTravel.ts, useOrbitInput.ts (drag/pinch/wheel/keys), useCameraClearance.ts (Rapier ray cast)
src/viewmodel/useRoverViewModel.ts
src/view/model/splitWheels.ts, useRoverModel.ts   split the GLB's single Wheels_objs mesh into 6 wheels
src/view/model/cameraAnchors.ts   camera node centers for the hotspots
src/view/CameraHotspots.tsx, photo/PhotoViewer.tsx, photo/PhotoFrame.tsx, photo/icons.tsx
e2e/check.mjs                  browser part of npm run check
src/view/Scene.tsx, World.tsx, MarsSky.tsx, Terrain.tsx, Rocks.tsx, Rover.tsx, Tracks.tsx, textures.ts, SunLight.tsx, FollowCamera.tsx
src/view/hud/Hud.tsx, DriveCluster.tsx, AttitudeWidget.tsx, MissionStrip.tsx, ControlsHint.tsx, DeveloperContact.tsx, WarningIcon.tsx, TouchDrive.tsx, TimeTravel.tsx
src/App.tsx
```

## Class runbook (60 min)
| min | Step | Claude Code feature |
|---|---|---|
| 0–5 | Open the empty folder and run `claude` | starting a session, permission modes |
| 5–10 | Review this CLAUDE.md | project memory, `/init` |
| 10–15 | Ask for the implementation plan | Plan mode (shift+tab), clarifying questions |
| 15–22 | Dockerfile, compose and the Vite scaffold in the container | running shell commands, approving permissions |
| 22–30 | `terrain.ts`, `rover.ts` and vitest | code plus tests, Claude runs and fixes the tests |
| 30–40 | Scene, Terrain, Rover GLB and FollowCamera | multi-file edits, hot reload, screenshot check |
| 40–47 | Keyboard driving, viewmodel and HUD | iterating from a bug report ("rover sinks into the ground") |
| 47–53 | react-doctor, then `/code-review` or `/simplify` | analysis and review loop |
| 53–58 | A live audience request, such as dust particles or sky colour | fast iteration, `/rewind` |
| 58–60 | Recap | `/cost`, `/memory`, next steps |

Backup: the branch `final` has one commit per runbook step. Check out the matching commit if a live step stalls.
