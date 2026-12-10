# Unity Architecture

## Project shell

`unity/GEMMuseum` is initialized for Unity 6000.3.30f1 LTS. Module directories reserve Core, Museum, Journey, Navigation, Artifacts, API, and UI. The separate GEM Backend provides the canonical recursive Journey document and route segments, but no museum model/scene or Unity installation is available for validation.

## Planned responsibility

Unity should render the verified museum environment, destinations, active backend route, and exhibit markers. Journey generation and route calculation are already backend responsibilities; session/profile handling and progress APIs are not implemented in the checked-in backend.

## Dependencies and secrets

No Supabase SDK or remote API dependency is added to the empty Unity project. A future Unity view should receive only render-ready data from the PWA. Never embed Supabase service-role or NVIDIA credentials in a Unity/WebGL build.

## Readiness gate

Do not implement museum geometry/markers until licensed source models, stable IDs, coordinate/transform conventions, and backend Journey/route fixtures are available. The route graph currently uses estimated distances. Build and profile WebGL on desktop and current iOS Safari devices after adding the real scene.
