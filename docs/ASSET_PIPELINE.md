# Asset Pipeline

## Current assets

The new project contains controlled copies of three small museum photographs (approximately 1.9 MB total) and five Greta Sans AL font files (approximately 5.3 MB total). Their source, license, and font-rights caveat are in `assets/ATTRIBUTIONS.md`.

Web source imports photos and font files from `assets/`; Vite emits bundled static files for PWA precaching. The Unity project contains no copied model assets because none were found in the source.

## 3D intake workflow (not yet run)

For each supplied scan/model, record source, license, format, units, axes, scale, transform origin, polygon count, material count, texture dimensions/format, and file size. Keep an untouched source archive outside the runtime build. Produce documented optimized derivatives, separate structure from interactive exhibits, and profile loading, memory, and frame time on target desktop and mobile Safari. Add LOD/streaming/compression only after measuring the real model.

No model is currently available to optimize, so no performance or WebGL scene-size claim is made.
