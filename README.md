# GEM Platform

Cross-platform migration workspace for the Grand Egyptian Museum visitor experience.

## Project structure

- `apps/web` — responsive React + TypeScript PWA. It calls GEM Backend's existing Supabase Edge Functions to generate, persist, and retrieve recursive journeys.
- `packages/shared` — shared package placeholder. The PWA's API types currently live beside its client; Unity integration is still pending.
- `unity/GEMMuseum` — Unity 6.3 LTS project shell. No museum scene or route behavior is claimed; source project contains no 3D models and Unity is not installed in this environment.
- `assets` — GEM logo and app icons, the team's GEM photos, three Wikimedia museum photos, and Greta Sans AL font files used by the PWA (see `assets/ATTRIBUTIONS.md`).
- `docs` — source audit, migration map, architecture, data contract, API, asset, navigation, Unity, and status notes.

The source iOS project remains at `../GEM-PoC` and was not changed by this migration.

## Prerequisites

- Node.js 20.19+ (the checked environment has Node 26.14.0) and npm.
- Unity Editor 6000.3.30f1 LTS with Web Build Support to open/build the Unity project. The editor is not installed in the current environment.
- A Supabase publishable or legacy anon key for the deployed GEM Backend. `.env.example` contains the public project URL and an empty key value only.

## Run the PWA

```sh
cd apps/web
npm install
# If GEM-Platform/.env.local does not exist, create it from the example (preserve any existing file):
test -f ../../.env.local || cp ../../.env.example ../../.env.local
# Add the Supabase publishable key as VITE_SUPABASE_PUBLISHABLE_KEY in GEM-Platform/.env.local.
npm run dev
```

The PWA is **GEM Compass**: a home screen, a four-step planner (interests → time → kind of visit → pace, step-free, and language), and a route screen. The planner submits those answers to `plan-journey`; the existing Edge Function validates them, selects museum catalog items, calculates routes, persists the recursive journey, and returns it. The route screen shows it as numbered stops with times. The app also retrieves the visitor's latest saved journey on launch and offers it first on the home screen.

Design follows the GEM design-system brief, Apple's Human Interface Guidelines, and the `impeccable` workflow: white background, the official GEM logo (`assets/brand/gem-logo.png`), Greta Sans AL (`assets/fonts/web/`), and the team's own GEM photos (`assets/museum/visit/`). Product context lives in `PRODUCT.md`; tokens and components in `DESIGN.md`.

Developer and data notes are kept out of the visitor UI. They are logged to the browser console instead: a missing Supabase key, the planner's rule-based fallback, and backend demo data. Ready-made routes and "Don't miss" items are local content. Survey answers are stored with the generated journey request; no separate profile table or endpoint exists in the backend.

Visitors start on a welcome screen with two choices:
- **I have a journey code**: a 6-digit code issued by GEM Backend (the live backend switched from letters and digits to digits only). The app looks it up with `get-journey?code=` (always the latest revision) and opens it in 3D. Unknown codes get "No journey has this code".
- **I don't have a code**: the Walk with Bastet survey. When the planner returns the journey, the app shows its journey code, then the code screen with the code filled in, then the 3D journey. Ready-made routes on Explore end the same way.

The 3D journey (`apps/web/src/journey/`, `apps/web/src/screens/JourneyScreen.tsx`) is built from the journey document (`buildJourney` in `checkpoints.ts`):
- The checkpoints are the journey's exhibits in visiting order. Names, places, viewing times and "Why Bastet chose it" come from the journey; period, height and description from the public `artifacts` table (read with the publishable key).
- The scene is the LiDAR scan of the Grand Staircase (`apps/web/public/scene/gem-grand-staircase.glb`), in the same coordinate frame as the backend (`gem-great-hall-demo-v1`). Exhibits with a `model_position` get a numbered marker, and choosing one moves the avatar next to it.
- Orange floor arrows run from the foot of the stairs up to the highest scanned route node (`gem_gs_r…`) the journey's route reaches, along the lane-centred walking line (`visitorPath` in `walkway.ts`), as in the original demo. A journey whose route never enters the scan has no arrows. The journey opens with Bastet at the foot of the stairs, or at the next unvisited checkpoint in the model when resumed.
- Only exhibits with a `model_position` get a marker; a route that merely passes through the scan doesn't place its exhibit there. Exhibits outside the scanned area have no marker. Their card says they aren't in the 3D model yet, and visitors can still check in. Today only scanned staircase objects (`gem_gs_obj_*`) have positions, and the backend's route graph doesn't pass through the scanned stairs, so journeys without scanned objects have no 3D markers.
- Visitors check in manually; check-ins are saved in the browser per code. The previous / next arrows above the card reach every checkpoint.
- The visitor is the Bastet avatar (`apps/web/public/avatar/bastet.fbx`) with a "You are here" label. Drag the on-screen joystick to walk (push further to walk faster), or hold the arrow keys / WASD; movement is relative to the camera and the camera follows. She walks on the modelled stairs (steps up to 45 cm), stops at walls, edges and the objects the scan detected (`sceneObjects` in `walkway.ts`). Choosing a checkpoint moves her straight next to it, and she can walk on from there. Logic is in `apps/web/src/journey/avatar.ts`.
- The scene is `gem_polished_draco.glb` from the reconstruction repo, with its 8192 px floor texture re-encoded at 4096 px (39.5 MB to 28.2 MB). three.js and the scene load only when a journey starts and are not precached.

Production build and local preview:

```sh
npm run build
npm run preview
```

Installability requires deployment over HTTPS (localhost is allowed for development) and browser support. The service worker precaches the app shell, bundled fonts, and public static museum images only. Journey generation and retrieval require connectivity and are not cached offline.

QR access can open the deployed app URL. QR visitor-session/deep-link behavior is not implemented because no token/session URL format exists in the source backend.

## Unity

Open `unity/GEMMuseum` with Unity Hub using Editor 6000.3.30f1 LTS and install Web Build Support. Build Profiles → Web is the intended WebGL/Web build target. The project currently has no scene, model, canonical data contract, or PWA bridge, and has not been built. See `docs/UNITY_WEBGL_INTEGRATION.md` before attempting to connect a journey.

WebGL on mobile Safari is a supported Unity 6 target, but GEM scene viability remains untested; it depends on the missing model and measured device memory/performance. The PWA page is the current 2D content fallback only, not a navigation map.

## Backend and client communication

GEM Backend is the source of truth for journey planning, recursive Journey JSON, catalog selection, route calculation, and persistence. The PWA sends only a public Supabase client key; service-role and NVIDIA credentials remain server-side. Profile data is included in the saved journey request rather than a standalone profile table. Unity/PWA message payloads remain undefined until Unity integration is implemented.

See `docs/MIGRATION_AUDIT.md`, `docs/MIGRATION_MAP.md`, and `docs/IMPLEMENTATION_STATUS.md` for verified source findings and blockers.
