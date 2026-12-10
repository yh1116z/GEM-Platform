# Journey Schema

## Canonical source

The canonical request and response are implemented in **GEM Backend**:

- Request validation: `supabase/functions/plan-journey/schemas.ts` (`SCHEMA_VERSION = "1.0"`, recursive planner node schema).
- Response serialization and recursive node construction: `supabase/functions/plan-journey/journey.ts` and `supabase/functions/plan-journey/index.ts`.
- Persisted complete response: `journeys.document` (`jsonb`). Original validated planner request, including survey answers and preferences, is kept in `journeys.request` (`jsonb`).

## Recursive Journey response

```text
JourneyDocument
├── schema_version, journey_id, journey_revision, visitor_id, sector_id
├── title, generated_at, language, total_duration_minutes
├── planning
├── journey_points: JourneyPoint[]
│   └── JourneyPoint
│       ├── id, name, type, sequence, estimated_duration_minutes
│       ├── visit_reason? (container or artifact)
│       ├── artifact_id?, navigation_target_id?, is_revisit?, navigation?
│       └── children: JourneyPoint[] (arbitrary nesting; artifact leaves are empty)
└── navigation
    ├── ordered_destinations[]
    ├── route_segments[] (backend-calculated graph path per artifact)
    ├── total_distance_m, total_walking_minutes, walking_speed_mps
    └── algorithm, constraints, validated
```

The hierarchy reflects actual database parent-child relationships. The LLM may choose verified IDs and ordering, but the backend supplies names, types, navigation targets, route segments, and durations after validating against the catalog. Artifacts have empty `children`; containers include selected descendants.

The PWA's `src/journeyApi.ts` defines the current request/response TypeScript interfaces and renders response nodes recursively. The PWA does not validate the complete response at runtime yet, and no shared runtime validator or Unity C# model exists yet. Do not flatten `journey_points` into a destinations array.

## Request fields sent by the PWA

- `schema_version: "1.0"`
- stable anonymous `visitor_id` (also nested under `visitor`)
- `visitor.preferred_language`
- `survey_responses` containing the original selected answers
- `preferences.interests[]`, `preferred_experience[]`, `preferred_pace`, `available_time_minutes`, `accessibility_preferences[]`
- empty activity history until progress/activity APIs exist
- `starting_position.navigation_node_id: "gem_ticketing"`
- `context.sector_id: "gem_main"`

The request schema also permits optional age, nationality, journey/replan ID, remaining time, and fallback options. The current survey does not ask for age or nationality. Nationality is not sent to the planning model by the backend.

## Persistence limits

There is no standalone visitor profile table or profile retrieval endpoint in the checked-in backend. Survey responses and normalized preferences are saved only in the request JSON associated with a successfully generated Journey. Journey completion/progress fields are not part of the current response or API.
