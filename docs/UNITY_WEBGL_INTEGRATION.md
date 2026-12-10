# Unity Web Integration

## Current status

There is no Unity WebGL artifact or bridge code. The current `apps/web` page is independent and remains the only fallback surface. It does not display routes.

## Browser viability

Unity 6 documentation lists current iOS Safari 15+ as a supported mobile browser. It also documents that Web memory depends on device/browser conditions, Unity heap growth may fail to allocate, and unpacked `.data` assets consume browser memory. Therefore WebGL is technically possible but not yet validated for the GEM environment. The repo contains no scan/model whose mesh, texture memory, download size, or frame cost can be measured.

References: [Unity Web browser compatibility](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-browsercompatibility.html), [Unity Web memory guidance](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-memory.html).

## PWA/Unity messaging

The illustrative `LOAD_JOURNEY` example in the request is not adopted as a production contract. GEM Backend's Journey document, including recursive `journey_points` and calculated `navigation.route_segments`, is now the canonical data source. A versioned PWA/Unity event envelope and renderer projection still need to be defined. Required decisions include:

- the canonical `journey_id`, `journey_revision`, and `schema_version` fields;
- whether Unity consumes the full recursive document or an explicit renderer projection derived from it;
- selected artifact/destination ID ownership and validation;
- ready, failed, loading, selection, and disposal events;
- origin validation and a versioned message envelope;
- lifecycle behavior when Unity is not loaded or WebGL is unsupported.

Define TypeScript and C# representations from the existing backend document, add a sanitized response fixture, and test both directions in an actual WebGL build. Do not send backend credentials to Unity.

## Loading and fallback

The production PWA should detect supported browser/device conditions and only then request a WebGL bundle. Unsupported or failed initialization should leave the PWA available. Until verified floor-plan/map geometry is supplied, the fallback can show the generated journey hierarchy and route totals, but not a map or route visualization. Backend route distances are currently estimates.
