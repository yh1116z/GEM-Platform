# GEM Feature Migration Map

Status describes implementation in the new sibling project, not whether similar-looking data is present locally.

| Existing feature | Existing implementation | New destination | Migration strategy | Status |
|---|---|---|---|---|
| Greeting and personality state | `GEM-PoC/HomeView.swift` (`greetingSection`); `HomeViewModel.visitor` | PWA home | Avoided presenting the static iOS visitor as a real backend profile; home now offers live journey personalization. | Adapted |
| Visitor preference survey | No survey in iOS; request schema in `GEM Backend/supabase/functions/plan-journey/schemas.ts` | PWA preference dialog | Survey answers map to the existing `visitor`, `preferences`, and `survey_responses` request fields. | Implemented; persistence is bundled with journey only |
| Personality quiz | Unknown state and `HomeAction.quiz` alert | PWA preference dialog | Survey gathers journey preferences; it does not infer or persist the iOS personality taxonomy because no such backend contract exists. | Preferences implemented; personality score absent |
| Recommendations | `HomeViewModel.recommendations` local array | PWA home/shared content adapter | Local cards and existing photos are presented as sample content; no backend or artifact IDs are inferred. | Implemented as static prototype |
| Journey cards | `HomeViewModel.journeys` local array; flat `MuseumJourney` | PWA home/journey presentation | Cards seed survey preferences; the backend generates a real journey instead of treating these as stored plans. | Implemented as preference presets |
| Journey hierarchy | `GEM Backend/supabase/functions/plan-journey/journey.ts`; stored JSON fixture | PWA result renderer; shared contract later for Unity | Render returned nested `journey_points` recursively and preserve the backend document. | PWA rendering implemented; no shared runtime validator yet |
| Journey generation | `GEM Backend/supabase/functions/plan-journey/index.ts` | Existing Supabase Edge Function, called from PWA | Use the existing `POST /functions/v1/plan-journey`; do not duplicate planner or routing logic. | Live generation verified through PWA |
| Journey retrieval | `GEM Backend/supabase/functions/get-journey/index.ts` | PWA initial load | Retrieve latest journey by stable anonymous visitor ID. | Live retrieval verified after reload |
| Journey detail navigation | `HomeAction.journey` opens alert | Recursive PWA journey result | Display arbitrary nesting, visit reasons, durations, and backend route summary from the returned document. | Implemented for generated journeys |
| Recommendation/artifact details | `HomeAction.recommendation` opens alert; no artifact model | PWA artifact detail | Need verified artifact IDs, detail payload, and media references. | Blocked: domain/API absent |
| Images | Three JPEG asset-catalog entries and `ImageAttributions.md` | `assets/museum` and PWA public assets | Controlled copies are referenced by the PWA with attribution records; no unverified new photos were added. | Copied and used in prototype |
| Visitor preferences/profile | `JourneyRequest` in GEM Backend Zod schema; no standalone profile table | PWA preference form/request | Send normalized fields and raw answers to `plan-journey`; backend persists them in `journeys.request` when journey generation succeeds. | Preference submission implemented; no independent profile persistence |
| Journey progress and skipped/completed states | No implementation | PWA API client; Unity receives render state | Need authoritative progress values and update endpoint before implementation. | Blocked: implementation absent |
| Visitor activity | No event model or submission | PWA API client | Need event names, payloads, and privacy/session behavior. | Blocked: implementation absent |
| Indoor route visualization | Backend navigation graph and Dijkstra routes; `gem_main` edges marked estimated | PWA route summary now; Unity later | Display backend totals as estimates; no map geometry renderer or Unity route display yet. | Backend route returned and summarized; map rendering pending |
| Unity museum environment | No Unity project or 3D assets; Unity editor not installed | `unity/GEMMuseum` | Create a documented Unity project boundary; choose editor version and build scene only after asset delivery and target-device constraints are agreed/testable. | Blocked: assets/toolchain absent |
| PWA install/offline shell | No existing web implementation | `apps/web` | Responsive Vite shell, manifest, and static-only service worker are built; browser install and offline behavior still need target-device validation. | Build verified; device behavior pending |
| Backend authentication/Supabase | `GEM Backend` deployed Edge Functions and SQL migrations | PWA API adapter; no secrets in Unity | Send only publishable client key. Function owns protected journey writes through its server-side role. | Live calls verified with publishable key |

## Preservation decisions

- The iOS home content is not treated as an API contract.
- The PWA renders the existing backend Journey response and does not redefine its business rules; the Unity client still needs a compatible C# model.
- Prototype copy and duration/location fields are labeled as unverified sample content in the PWA.
- Existing Supabase functions and tables are documented; live journey generation and retrieval have been verified through the PWA using the publishable key.
- No new database table, museum coordinate, or Unity scene is claimed as implemented.
