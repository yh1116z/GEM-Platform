# Implementation Status

Updated: 2026-12-10

## Implemented in this workspace

- Audited the primary iOS project and the separate GEM Backend source; no backend files were modified.
- Added a live visitor-preference form that maps to the deployed `plan-journey` request contract.
- The PWA calls `POST /functions/v1/plan-journey` with a public Supabase client key and the existing `gem_main` catalog/start node values.
- The backend owns planning, validation, route calculation, and journey persistence. The PWA renders returned Journey points recursively and shows route totals and fallback/demo markers.
- A random visitor ID is kept in local storage; the PWA calls the existing `get-journey` function on startup to retrieve that visitor's latest stored journey.
- The PWA never writes protected tables directly and contains no service-role or NVIDIA credentials.
- Verified the deployed `plan-journey` endpoint requires authentication (unauthenticated probe returned 401); no paid planner diagnostic endpoint was invoked.
- Verified one authenticated live generation through the PWA using the Supabase publishable key: the backend returned a Journey titled “Royal Power: Kings and Gold of Egypt.” Reload then retrieved that saved Journey through `get-journey`.
- TypeScript checks pass; `npm audit` reports zero vulnerabilities. Local mobile preview confirms the survey opens, preference controls render, and there is no horizontal page overflow.
- Preset journey cards seed the preference form; they do not represent journeys stored in the backend.
- Local recommendation cards and images remain clearly identified as samples because no recommendation or artifact-detail endpoint exists.

## Not implemented / backend capability absent

- Standalone visitor profile/preferences storage or retrieval. Current planner requests and answers are stored as part of a generated journey only.
- Authentication beyond the public publishable/anon key accepted by the existing Edge Functions; there is no account/session onboarding flow in this demo.
- Journey progress, skipped/completed state, activity, feedback, and artifact details/media API.
- Unity scene, WebGL build, or PWA/Unity bridge.
- Verified indoor distances: backend docs mark the current `gem_main` route distances as estimates.

## Verification boundary

`npm run typecheck` and `npm audit` pass. One live journey generation and subsequent retrieval succeeded through the deployed Supabase Edge Functions. Key values were not opened or printed. No API key is embedded in source files. API responses are rendered from backend data; route distances remain estimates according to backend documentation.
