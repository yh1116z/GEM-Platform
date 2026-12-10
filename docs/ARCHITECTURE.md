# Architecture

```text
Visitor browser
└── apps/web (React + TypeScript + Vite PWA)
    ├── GEM design tokens, fonts, and attributed sample imagery
    ├── preference survey mapped to the existing JourneyRequest
    ├── typed fetch client (publishable/anon key only)
    ├── plan-journey → real recursive Journey document
    ├── get-journey → latest stored journey for local visitor ID
    └── static-only service worker; no API/data cache

GEM Backend (existing separate Supabase project; not modified)
├── POST /functions/v1/plan-journey
│   ├── validates request and loads verified catalog/graph
│   ├── plans with NVIDIA and bounded validation/fallback
│   ├── calculates walkable routes with Dijkstra
│   └── stores request and recursive Journey server-side
└── GET /functions/v1/get-journey
    └── returns stored Journey document, not a visitor profile

Unity
└── project shell only; no scene, model loading, or bridge yet
```

## Trust boundaries

- Supabase publishable/anon key is a public client credential and is the only key sent by the browser.
- Supabase service-role and NVIDIA keys remain in the Edge Function environment.
- PWA never writes directly to `journeys` or `journey_planning_runs`; backend RLS intentionally prevents client writes.
- Backend owns journey selection, recursive parent/child validation, route calculation, and persisted journey output.
- The current survey's normalized preferences and raw responses are included in a generated request. The backend has no independent visitor profile table/API.
- `gem_main` route edges are marked estimated in backend source data. The UI displays this limitation.

## PWA behavior

The user submits preference selections, pace, time, language, and optional step-free routing. The client maps them to the verified request contract and calls the existing planner. The returned document is rendered recursively without flattening. The anonymous visitor ID is kept in local storage for the existing latest-journey retrieval endpoint.

Offline support is limited to the static app shell, CSS/JS, fonts, and local imagery. Generation and retrieval require network connectivity. Local recommendations remain sample cards because the backend does not currently provide a recommendation or artifact-detail endpoint.
