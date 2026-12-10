# Navigation and Progress

## Existing source behavior

The iOS app has no route stack, navigation graph, coordinates, turn instructions, indoor positioning, progress state, or completed/skipped destinations. `HomeAction` only selects a placeholder alert. `GEM Backend` does have a museum navigation graph and computes walkable Dijkstra routes per generated journey. The PWA displays route totals from those responses but does not render a map.

## Migration decision

- Preserve the product separation in the requested architecture: journey planning selects/group/order points, while a verified navigation service returns walkable routes.
- Do not compute or replace backend routes with straight-line routes between artifact records.
- Do not infer museum coordinates from photos or labels.
- Do not claim indoor positioning.
- Keep the web UI as a content/fallback surface until verified map geometry is available. Backend `gem_main` route edge distances are explicitly estimates and need museum verification.

## Required inputs

The current backend already supplies nodes, edges, accessibility rules, and route response fields. Before presenting routes as physically accurate, verify the estimated distances and museum placements. Progress semantics and live positioning remain absent; document manual confirmation versus device-based location explicitly if positioning is later added.
