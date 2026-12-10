# Shared contracts

The canonical Journey request/response contract now exists in the separate **GEM Backend** project. The current PWA consumes it through TypeScript interfaces in `apps/web/src/journeyApi.ts`.

This directory remains intentionally empty until the PWA and Unity need a package that can be validated and versioned without copying business rules. Any future shared schema should be derived from the existing backend contract and tested against sanitized backend response fixtures; it must not redefine planner or routing behavior.
