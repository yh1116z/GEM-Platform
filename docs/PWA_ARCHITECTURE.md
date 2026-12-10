# PWA Architecture

## Stack

The PWA uses React 19.3.1, TypeScript 5.9.3, and Vite 8.4.2. It uses a small typed `fetch` client instead of adding a Supabase SDK dependency: all backend behavior is already exposed through two Edge Functions.

## Live journey flow

- `src/HomePage.tsx` collects selected interests, preferred experience, pace, time budget, language, and step-free preference.
- `src/journeyApi.ts` maps survey output to the `1.0` request schema in GEM Backend, sends `apikey` and bearer authorization with a publishable/anon key, and types the recursive response.
- `POST /functions/v1/plan-journey` performs validation, content selection, route planning, persistence, and response generation.
- `GET /functions/v1/get-journey?visitor_id=...` loads the latest saved journey for the stable anonymous visitor ID in local storage.
- Journey result components render arbitrary nested `journey_points` and the server-calculated route summary.
- Preset cards prefill the survey but do not claim to be saved backend journeys.

The backend has no standalone visitor profile/preferences table or profile retrieval endpoint. Survey fields are preserved in `journeys.request` when a journey succeeds. The PWA does not write to protected tables directly.

## Configuration and safety

Set `VITE_SUPABASE_PUBLISHABLE_KEY` in the root `GEM-Platform/.env.local`. The client also supports the legacy `VITE_SUPABASE_ANON_KEY` as a fallback. Vite's `envDir` points to the project root. The project URL is public configuration. Never use the Supabase service-role key or NVIDIA key in a `VITE_*` variable. Live generation and retrieval were verified through the app without displaying the key.

## Offline policy

The generated service worker precaches only the HTML shell, hashed JS/CSS, local fonts, icon, and local static sample photos. It does not cache Supabase function requests, visitor data, journey documents, or form responses. Journey generation/retrieval needs an internet connection.

## Remaining backend gaps

- No standalone session/profile persistence or profile retrieval API.
- No progress/completion/skip/activity or feedback endpoints.
- No recommendation or artifact-detail/media endpoint; these home cards remain local sample content.
- No runtime schema validator in a shared package yet. PWA currently has TypeScript interfaces and backend-generated data validation.
