# API Reference

Source of truth: the deployed Supabase Edge Functions documented in **GEM Backend** and the matching function/schema code in that project. The PWA calls those functions directly using a Supabase publishable/anon client key. No service-role or NVIDIA credentials are sent to the browser.

Base URL: `https://dtegvzgqjtyujzofkpse.supabase.co/functions/v1`

All functions require `Authorization: Bearer <publishable-or-anon-key>`; send the same key in `apikey`. The checked-in backend README reports both key formats were tested with JWT verification enabled.

## Implemented calls

### Generate and persist a journey

- **Method/path:** `POST /plan-journey`
- **Auth:** Supabase publishable or legacy anon key.
- **Request:** `schema_version: "1.0"`; `visitor_id`; `visitor` with `preferred_language` and optional `age`; `survey_responses` object; `preferences` with `interests[]`, `preferred_experience[]`, `preferred_pace`, `available_time_minutes`, and `accessibility_preferences[]`; `activity_history`; `starting_position.navigation_node_id`; `context.sector_id`.
- **PWA values:** sector `gem_main`; starting node `gem_ticketing`; visitor ID is generated once and retained in local storage. Pace uses `relaxed | moderate | fast`. Step-free mode maps to `accessibility_preferences: ["step_free"]`.
- **Response:** recursively nested Journey document with `journey_id`, revision, planning metadata, journey points, and backend-calculated navigation routes. The backend stores the complete request with the journey revision in `journeys.request` and the result in `journeys.document`.
- **Errors:** backend documents 400 invalid JSON, 401 invalid/missing JWT, 403 ownership mismatch on replan, 404 unknown sector, 422 invalid request/start/no eligible exhibits/planning failure, 503 when planning fails with fallback disabled, and 500 internal errors. The PWA displays the response message and validation details.
- **Validation:** backend Zod request parser, catalog ID/hierarchy checks, route and time validation, bounded model attempts, and a documented rule-based fallback. No client-side Journey generation is duplicated.

### Retrieve the latest stored journey

- **Method/path:** `GET /get-journey?visitor_id=<id>`
- **Auth:** same publishable/anon key.
- **Response:** latest saved Journey document for this visitor. The backend does not return a visitor profile.
- **Errors:** 400 missing parameter/invalid revision, 401 invalid/missing JWT, 404 no matching journey, or 500 internal error.

## Persistence and scope limits

- There is no standalone visitor/profile/preferences table or profile retrieval endpoint in the checked-in backend migrations/functions.
- The survey answers and normalized preferences are passed through `survey_responses`, `visitor`, and `preferences`, then preserved in the saved journey request when generation succeeds. This is not independent profile persistence.
- The PWA does not write directly to `journeys`; the existing `plan-journey` Edge Function does so with its server-side service-role key. Journey tables have RLS enabled and no client policies.
- No backend API is present for updating journey progress, skipped/completed state, visitor activity, feedback, or artifact details. Those features are not represented as live calls in the PWA.
- The backend README marks the `gem_main` navigation distances as estimates that need museum verification. The UI labels route distances accordingly.

## Configuration

Set `VITE_SUPABASE_URL` and a non-empty `VITE_SUPABASE_PUBLISHABLE_KEY` in `GEM-Platform/.env.local`. The backend README confirms the deployed functions accept the `sb_publishable_...` key as a bearer token. `VITE_SUPABASE_ANON_KEY` remains a supported fallback. Never use `SUPABASE_SERVICE_ROLE_KEY`, an NVIDIA key, or any other server secret in Vite configuration.
