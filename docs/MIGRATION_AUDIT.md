# GEM Migration Audit

Audit updated: 2026-12-10

## Scope

Primary source project: `/Users/youssefashraf/Documents/GEM-PoC`

Related backend project inspected for integration: `GEM Backend` (separate sibling project). It contains a deployed Supabase journey-planning backend and is the source of truth for Journey JSON, catalog data, routing, and journey persistence. No backend files were changed.

Parent directory: `/Users/youssefashraf/Documents`

The source project is a single-target SwiftUI iOS app. A separate sibling directory, `GEM-PoC Claude`, contains another home-screen prototype. It was inspected as related reference material, but it is not part of the primary Xcode project and has no backend implementation either.

The source working tree/index already contained changes when this migration started. No files in the original project were changed during this migration.

## 1. Existing architecture

- Xcode project: `GEM-PoC.xcodeproj/project.xcproj`; one app target, `GEM-PoC`.
- App entry: `GEM-PoC/GEM_PoCApp.swift`, which launches `HomeView`.
- UI: SwiftUI, currently one home screen composed in `GEM-PoC/HomeView.swift`.
- State/data: `GEM-PoC/HomeViewModel.swift` and strongly typed presentation models in `GEM-PoC/HomeModels.swift`.
- No web app, server, API client, persistence layer, database project, Supabase project files, or Unity project is in the source repository.
- The project targets iOS 27.2. No third-party Swift packages are configured.

## 2. Existing features and implementation status

| Feature | Source evidence | Verified status |
|---|---|---|
| Personalized greeting | `HomeViewModel.visitor`, `HomeView.greetingSection` | Local name defaults to Youssef. No session/profile lookup. |
| Personality introduction | `VisitorPersonality`, `HomeView.greetingSection` | Optional local value; only Explorer is predefined in the primary project. |
| Quiz entry | Unknown-personality branch and `HomeAction.quiz` | CTA opens a local placeholder alert. No quiz or onboarding flow. |
| Recommendations | `HomeViewModel.recommendations` | Three static presentation records. No recommendations API or visitor activity ranking. |
| Journey cards | `HomeViewModel.journeys` | Four static cards with display durations and images. These are not generated or retrieved journeys. |
| Journey hierarchy | `MuseumJourney` in `HomeModels.swift` | No parent/child relationship, recursive node type, or Journey JSON serializer. |
| Recommendation/journey details | `HomeAction` and `.alert(item:)` in `HomeView.swift` | Placeholder alert only; no detail screen or navigation route. |
| Customization | `HomeAction.customize` | Placeholder alert only; no preference survey or journey builder. |
| Progress/completion/skips | Search of all primary project source | Not implemented. |
| Activity tracking | Search of all primary project source | Not implemented. |
| Physical navigation/routes | Search of all primary project source | Not implemented. No graph, coordinates, or route service. |

The separate `GEM-PoC Claude` prototype has additional local personality labels and more sample cards, but its `HomeModels.swift` explicitly calls its copy placeholder-quality. It has no recursive Journey contract or backend. Its copy is not treated as verified museum content.

## 3. Existing API endpoints and data contracts

No HTTP endpoints, Supabase Edge Functions, or recursive Journey fixtures were found inside either iOS home-screen project. The separately inspected `GEM Backend` does provide the live API and canonical serialized Journey contract:

| Endpoint | Method | Contract / behavior |
|---|---|---|
| `/functions/v1/plan-journey` | POST | Accepts schema version `1.0`, visitor and preference fields, optional survey responses/history, starting navigation node, and sector. Validates the request; selects only catalog IDs in their actual recursive parent/child structure; calculates routes; persists the request and full JSON journey; returns that document. |
| `/functions/v1/get-journey?journey_id=...` or `?visitor_id=...` | GET | Returns a stored Journey document (latest revision if omitted). It does not return a separate visitor profile. |
| `/functions/v1/planner-health` | GET | Backend diagnostic that probes NVIDIA configuration. Not called by the PWA. |

The backend requires an Authorization bearer token and `apikey`; its README states its publishable and legacy anon keys were tested with JWT verification enabled. Only a public client key is appropriate for the PWA. `SUPABASE_SERVICE_ROLE_KEY` and NVIDIA keys stay server-side.

The primary project has only presentation models:

- `Visitor(name, personality?)`
- `VisitorPersonality(title, introduction)`
- `MuseumRecommendation(id, title, description, location, imageName)`
- `MuseumJourney(id, title, description, duration, imageName)`
- `HomeAction` placeholder cases

None represents a recursive Journey or JourneyPoint. The separate backend does provide the canonical serialized shape and validator/serializer source; the PWA now consumes its nested response directly instead of adapting the old flat home-card type.

## 4. Existing database tables and relationships

The iOS project contains no database definition. `GEM Backend` includes migrations for `museum_sectors`, `museum_locations` (recursive `parent_id` hierarchy), `artifacts`, `navigation_nodes`, `navigation_edges`, `journeys`, and `journey_planning_runs`. Museum catalog tables have public read policies; journey and planner-run tables have RLS enabled without client policies and are written/read by the Edge Functions using server-side service role.

There is no standalone visitor profile/preferences table. The generated journey row stores the request JSON (including survey responses/preferences) alongside the recursive journey document. The `get-journey` endpoint returns only the journey document.

## 5. Existing design system

The primary project now has the GEM palette in `GEM-PoC/DesignSystem/Colors/Color+GEM.swift` and semantic type styles in `GEM-PoC/DesignSystem/Typography/GEMTypography.swift`. `HomeView.swift` consumes these tokens. The palette uses the supplied orange, terracotta, gold, sandstone neutrals, ivory, and dark tones. Existing spacing and layout values remain local SwiftUI values in `HomeView.swift`; no shared spacing/radius component library exists.

Bundled fonts are Greta Sans AL in Regular, Medium, Bold, Heavy, and Black variants. Their PostScript names were read from the actual font files and the five files are registered through `GEM-PoC-Info.plist`.

The primary app contains one discovery home screen, not an application-wide design system with multiple screens.

## 6. Existing assets and 3D files

The primary asset catalog contains three JPEGs:

| Asset | Approx. size | Source/license recorded in `GEM-PoC/ImageAttributions.md` |
|---|---:|---|
| GEM staircase | 678 KB | CC0 1.0 |
| Tutankhamun mask | 330 KB | CC BY-SA 4.0 |
| Ramses II at GEM | 879 KB | CC BY-SA 4.0 |

The image assets are presentation imagery. There are no Polycam scans, USDZ, OBJ, FBX, GLB/GLTF, Blender files, Unity scenes, or 3D models in the primary project or the adjacent home-screen prototype. The CC BY-SA images require attribution and license terms to remain documented when copied or adapted.

## 7. Existing navigation implementation

There is no navigation container or route stack in the iOS app. Taps assign a `HomeAction`; `HomeView` presents a SwiftUI alert. The separate GEM Backend does implement a catalog navigation graph and Dijkstra route output, but no iOS client consumes it, no map renderer exists, and indoor positioning is not implemented. Backend `gem_main` edge distances are marked estimated.

## 8. Existing dependencies and configuration

- SwiftUI, Foundation, Combine, and system frameworks only.
- No Swift package dependencies, `.env` files, Supabase keys/URLs, service credentials, or NVIDIA configuration were found in the iOS project. A root `.env.local` is used by the PWA for its public client configuration; key values were not opened or printed.
- No deployment or hosting configuration is in the repository.
- The current environment has Node.js/npm available but no Unity editor executable or Unity installation under `/Applications`.

## 9. What can be reused directly

- The single-screen information hierarchy and screen copy from `HomeView.swift`.
- The typed local display records from `HomeModels.swift` and `HomeViewModel.swift`, provided the PWA marks them as prototype/demo content.
- The exact GEM semantic palette and Greta Sans AL font files, subject to confirming font redistribution rights before production hosting.
- The three museum image assets with their recorded attributions and licenses.
- The visitor-name and optional-personality presentation behavior.

## 10. What needs to be adapted

- SwiftUI layout/components become responsive React components for mobile, desktop, and kiosk widths.
- SwiftUI colors and fonts become CSS custom properties and local font-face registrations.
- Asset catalog images become optimized web assets while retaining license/attribution metadata.
- Placeholder tap actions become accessible UI states until actual destinations and APIs are supplied.
- Offline scope must be limited to the app shell and explicitly cached public assets; visitor data, session, and journey APIs cannot be assumed available offline.

## 11. What needs to be rewritten

- The visitor-facing UI must be implemented for browsers; no SwiftUI code can run in the PWA.
- Native service integrations become typed web clients against the separate backend's deployed Edge Functions; the planner and routing logic remain backend-owned.
- A Unity scene, rendering pipeline, model-loading pipeline, route visualization, and browser bridge must be built from verified 3D assets and a canonical journey contract; none can be migrated from this repository.

## 12. Missing or incomplete capabilities

- Production identity/session and authentication beyond the public client key.
- Standalone visitor profile/preferences persistence and retrieval; no such table or API exists in checked-in backend migrations/functions.
- Journey progress, completed/skipped state, activity events, feedback, and artifact/media API.
- Shared runtime TS schema validation package and Unity C# deserialization of the existing recursive Journey contract.
- PWA artifact-detail/media endpoint (artifact records exist in the backend catalog, but no detail API is exposed).
- Progress, completed/skipped states, and activity event definitions.
- Independent physical validation of the backend's graph and estimated `gem_main` distances.
- Unity project/editor version, scene, optimized museum environment, exhibit assets, and WebGL builds.
- Production font redistribution rights and factual approval for the local prototype recommendation copy.

## 13. Risks and migration decisions

1. **Separate backend boundary:** `GEM Backend` is an independent sibling project. Reuse its existing Edge Functions and migrations; do not edit its source or duplicate its journey/routing logic.
2. **Profile persistence boundary:** Survey fields are preserved with a generated journey request, not as a standalone visitor profile. Do not claim profile persistence or create client writes to protected journey tables.
3. **Client configuration:** The deployed URL and publishable-key support are documented in GEM Backend. The PWA uses only the public publishable key; never substitute service-role/NVIDIA keys.
4. **Content accuracy:** Local recommendation cards remain prototype content. Backend route distances for `gem_main` are explicitly marked estimates; display that limitation.
5. **3D/WebGL blocker:** No model or Unity editor is available to inspect or build. Unity 6 documentation lists current iOS Safari 15+ as a supported mobile browser, but memory varies by device and Unity cautions that Web memory and asset data constrain scene complexity. WebGL viability for GEM cannot be claimed until a scene/model is profiled on target devices. See [Unity browser compatibility](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-browsercompatibility.html) and [Unity Web memory guidance](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-memory.html).
6. **PWA approach:** The Vite + React + TypeScript app calls the existing planner/retrieval functions. Service-worker caching remains static-only; all visitor/journey requests are network-only.
7. **2D fallback:** The responsive PWA displays recursive journey content but is not a route map because no verified map geometry renderer exists.
8. **Original-project safety:** The source iOS project was left separate; this integration changes only `GEM-Platform`.
