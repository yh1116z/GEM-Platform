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

Developer and data notes are kept out of the visitor UI. They are logged to the browser console instead: a missing Supabase key, the planner's rule-based fallback, and backend demo data. Ready-made routes and "Don't miss" items are local content because GEM Backend exposes no recommendation or artifact-detail endpoint. The backend's route data is marked as estimated, which the route screen states in one line. Survey data is stored with a generated journey request; no independent profile/preferences table or profile endpoint exists in the checked-in backend.

Visitors start on a welcome screen with two choices. **I have a journey code** asks for a 6-character code and opens the 3D journey: the LiDAR scan of the Grand Staircase (`apps/web/public/scene/gem-grand-staircase.glb`) with six numbered checkpoints. Tapping a checkpoint shows its artefact card; visitors check in manually and move on with **Next checkpoint**. Check-ins are saved in the browser per code. **I don't have a code** opens the route planner (`#/explore`).

The 3D journey is a demo:
- Any well-formed code (6 letters and numbers) opens the Grand Staircase journey, because GEM Backend has no journey-code lookup. `resolveJourneyCode` in `apps/web/src/journey/checkpoints.ts` is where a lookup would go.
- Checkpoint positions and heights come from the scan (`gem_polished_coordinates.json`). The artefact names, dates, materials and stories are sample data, and the card says so.
- Orange floor arrows mark the route from the foot of the stairs to the last checkpoint. The route is the scanned walking path, moved to the middle of the open lane between objects (`visitorPath` in `apps/web/src/journey/walkway.ts`).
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
