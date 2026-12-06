# Changelog

## 0.0.104 — 2026-12-06

- Add canvas-local wheel/pinch zoom and middle-mouse/touch panning to QReport, preserving report geometry and history.
- Extend QReport page setup with DPI, output color space, mm/cm/inch editing, standard paper/envelope formats and the existing regional locale selector with flags.
- Add `good-qreport`, a command-driven report designer with millimetre geometry, linked bands, direct text editing, movable/resizable objects, data bindings, a paginated local preview and responsive properties.
- Export a versioned report JSON Schema in the package and provide a documentation download and a complete fictional example.
- Add reusable native download support to `good-link`.

## 0.0.103 — 2026-12-05

- Restore GoodUI as an Angular Package Format library under `angular/projects/goodui`.
- Move the current demo, guides, reference pages, and fictional application data to `homepage/`.
- Make the homepage consume the compiled `@cloudfrogger/goodui` package without a source alias.
- Keep all 184 current selectors, 75 families, existing public APIs, and eight examples.
- Include compiled component CSS, the current shared appearance, theme tokens, typings, and the matching PDF worker in the package. External consumers do not need Tailwind or Studio files.
- Add package-boundary checks and an independent consumer build from the packed npm archive.
- Update Docker, Drone and GitHub builds for the root toolchain and `homepage/dist`, restore deployment/publication helpers, and make local package installation consistent across npm versions.

Angular 21.2 and RxJS 7 are peer dependencies. Consumers import the standalone components from `@cloudfrogger/goodui` and include `@cloudfrogger/goodui/styles.css` once. SSR/hydration and full accessibility conformance remain unverified.
