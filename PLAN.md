# Plan: Perseverance on Mars — 1-hour Claude Code class

## Context
You're teaching a 1-hour live class on how to use Claude Code. The demo project is a browser 3D simulation of NASA's Perseverance rover driving on Mars. The project folder `/Users/lopdam/Documents/dev/claude` is empty.
Decisions so far:
- **Stack:** Vite + React + TypeScript + react-three-fiber + drei
- **Runtime:** everything runs in containers. Nothing is installed with npm on the host.
- **Scope:** a drivable rover with a follow camera and a telemetry HUD
- **Hosting:** none. The site only runs locally.
- **CLAUDE.md:** holds the project rules and the class steps, so Claude Code follows them during the live demo.

Environment found: Podman 6.2.1 with `podman-machine-default` (currently **stopped**) and `/usr/local/bin/docker-compose`, which `podman compose` uses as its provider. Docker Desktop is not installed.

## Deliverables (files)
```
CLAUDE.md                  rules + class runbook (written first, step 0)
Dockerfile                 node:24-alpine, WORKDIR /app
compose.yaml               service "web": bind-mount ., anonymous volume /app/node_modules, port 5173
.dockerignore
package.json / vite.config.ts / tsconfig*.json / index.html   (from the Vite react-ts template, created in the container)
public/models/perseverance.glb   real NASA model (4.99 MB), committed to the repo
src/
  domain/                  pure TS: no React, no three.js imports
    rover.ts               RoverState type + stepRover(state, input, dt) → new state (kinematics)
    terrain.ts             heightAt(x, z) from seeded noise (one function shared by mesh + rover)
    rover.test.ts          vitest: forward motion, turning, speed clamp, stays on terrain
  viewmodel/
    useRoverViewModel.ts   keyboard input → stepRover in useFrame; exposes state + telemetry
    useKeyboard.ts         WASD/arrow keys as a set
  view/
    Scene.tsx              Canvas, Mars sky (orange fog), sun light, shadows
    Terrain.tsx            PlaneGeometry displaced by heightAt, Mars colours
    Rover.tsx              real GLB via drei useGLTF + <Center>, scaled to ~3 m long, positioned and tilted from the VM state
    FollowCamera.tsx       lerped chase camera
    Hud.tsx                HTML overlay: speed, heading, sol clock, distance driven
  App.tsx
```
All components are arrow functions. Domain code is pure functions; the view only reads the viewmodel (MVVM). Loops use map and reduce.
Left out on purpose: a physics engine (we sample `heightAt` and tilt from the terrain normal), state libraries (useRef plus useFrame is enough), real DEM data, and NASA APIs.
Dependencies added: `three @react-three/fiber @react-three/drei simplex-noise`, plus dev deps `vitest @types/three`.

## Real rover model
- Source: `https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/Mars%202020%20Perseverance%20Rover/Mars%202020%20Perseverance%20Rover.glb`. I checked it: HTTP 200, 4,987,176 bytes, from NASA's official 3D resources repo.
- Download it once into `public/models/perseverance.glb`. Use `curl`, which is a system tool, so the no-npm-on-host rule still holds. Commit the file so the class works offline.
- Load it with `useGLTF('/models/perseverance.glb')` and call `useGLTF.preload` so it loads early. Wrap it in `<Suspense>` with a small loading text.
- Normalize the model's scale and orientation once in `Rover.tsx`: `<Center>` plus a scale constant so the real rover is about 3 m long, and a fixed Y rotation if the model's front isn't facing −Z. Set `castShadow` on its meshes.
- No fallback mesh, because the real model is required.

## Container workflow (no host installs)
- `podman machine start` (once, before class)
- Scaffold: `podman compose run --rm web npm create vite@latest . -- --template react-ts`. Use a temp directory and copy in if Vite refuses a non-empty directory.
- Deps: `podman compose run --rm web npm i <pkgs>`
- Dev server: `podman compose up web` runs `npm run dev -- --host 0.0.0.0`. Open http://localhost:5173
- Tests: `podman compose run --rm web npx vitest run`
- Analysis: `podman compose run --rm web npx react-doctor@latest` and `npx tsc --noEmit`
- Set `vite.config.ts` `server.watch.usePolling: true` so hot reload works across the Podman bind mount.

## CLAUDE.md contents
1. **Project:** a one-line summary of the Mars rover sim.
2. **Rules:** your global rules restated for this project (arrow components, MVVM layers `domain → viewmodel → view`, functional style, SOLID, no needless comments).
3. **Commands:** the container commands above. Never run `npm` on the host.
4. **Done check:** vitest passes, react-doctor is clean, and the page renders in the browser.
5. **Class runbook:** the timeline below, so you can follow it on screen.

## Class timeline (60 min) — each step shows one Claude Code feature
| min | Step | Claude Code feature shown |
|---|---|---|
| 0–5 | Intro, open empty folder, `claude` | starting a session, permission modes |
| 5–10 | Write CLAUDE.md together | `/init` / CLAUDE.md as project memory |
| 10–15 | Ask for the plan (this plan) | Plan mode (shift+tab), AskUserQuestion |
| 15–22 | Dockerfile + compose + Vite scaffold in container | running shell commands, approving permissions |
| 22–30 | Domain: `terrain.ts`, `rover.ts` + vitest | writing code + tests, letting Claude run and fix tests |
| 30–40 | View: Scene, Terrain, real NASA rover GLB, FollowCamera | multi-file edits, hot reload, screenshot check (playwright-cli / Chrome) |
| 40–47 | Viewmodel + keyboard driving + HUD | iterating from a screenshot or bug report ("rover sinks into the ground") |
| 47–53 | react-doctor + `/code-review` or `/simplify` | analysis and review loop |
| 53–58 | Polish: dust particles or a sky colour tweak, live audience request | fast iteration, `/rewind` if it goes wrong |
| 58–60 | Recap | `/cost`, `/memory`, next steps |

**Backup:** before class, build the full project on a git branch `final`. If any live step stalls, run `git checkout` to the matching commit (one commit per timeline step).

## Verification
1. `podman compose run --rm web npx vitest run` passes. It covers `stepRover` (forward, turn, clamp) and checks that `heightAt` is deterministic for a given seed.
2. `podman compose run --rm web npx tsc --noEmit` and `npx react-doctor@latest` are clean.
3. `podman compose up web` starts the app. At http://localhost:5173 the real NASA rover loads, about 3 m long and facing forward, on red terrain, WASD drives it, the camera follows, the rover tilts on slopes and does not clip through the ground, and the HUD numbers update. Check with a browser screenshot.
4. `npm` never runs on the host. Check that `ls node_modules` on the host shows only the empty mount point.

## Next actions once this plan is approved
1. `curl -L -o public/models/perseverance.glb <url above>`
2. Update `CLAUDE.md`: in Stack, add the model and its source URL. In Target structure, mark it as the real NASA model.

## Open risks
- The Podman machine must be running, and the first image pull plus `npm i` take a few minutes. Do both before class.
- The NASA GLB's scale and front direction are unknown until it loads. The first render in class may need one tweak to the scale or rotation, and that's a good live "iterate from a screenshot" moment.
## Phase 2 (done): Mission Control + physics
- **Open MCT:** an `openmct` panel (an iframe of `/mct.html`) inside the sim page. Telemetry goes over BroadcastChannel and history comes from the sim's ring buffer.
- **Physics:** a Rapier raycast vehicle with six wheels split from the GLB, the four corner wheels steering, turning in place, Mars gravity, and rocks as colliders.
- **Tracks:** chevron tread ribbons left at each wheel's contact point, plus a regolith detail texture on the terrain.

## Phase 3 (done): HUD widgets replace Open MCT
- Open MCT, its BroadcastChannel transport and the `/mct.html` page are removed.
- Telemetry is shown as overlay widgets, each value once:
  - drive cluster (heading tape, speed, 60 s sparkline)
  - attitude (horizon, pitch and roll, tilt status)
  - mission strip (Sol, odometer, elevation)
  - a controls hint that fades out after the first drive key
- The layout follows the ui-ux-pro-max review: the view center stays clear, status is shown with an icon and text as well as color, there is one `role="status"`, reduced motion is respected, and there is a compact layout below 720 px.

## Phase 4 (done): Percy's cameras take real Mars photos
- Four glowing callouts sit on the GLB camera nodes: Mastcam-Z, Navcam, Front Hazcam and WATSON. Each one names its camera on hover or keyboard focus.
- Clicking one fires a shutter and flash, then a real NASA raw photo is revealed top to bottom. Click enlarges it, ←/→ browses, Esc goes back to driving.
- 16 photos were hand-picked from the raw-image API after looking at contact sheets. Each caption shows the camera, the sol and how many days ago it was taken.
- `npm run check` runs vitest, tsc and oxlint, then opens every camera in Chromium and saves screenshots.
