# GoodUI Studio — instructions for coding agents

## Goal and boundaries

This repository contains the GoodUI Angular library and a separate demo application in `homepage/` that consumes the compiled package. Build professional, compact, responsive application layouts from reusable GoodUI components. Keep the upstream GoodUI structure and APIs compatible wherever possible; extend additively. Do not replace the framework with page-specific HTML/CSS or a different UI library.

Use the user's current request to determine scope. Read this file, `README.md`, and the relevant component documentation before changing code. Inspect `git status --short` and preserve unrelated work. Do not assume Angular 22: the installed project uses Angular **21.2**, TypeScript 5.9, standalone components and signals.

## Repository map

| Path | Responsibility |
| --- | --- |
| `angular/projects/goodui/src/lib/` | Reusable controls, layout, rendering and interaction logic |
| `angular/projects/goodui/src/public-api.ts` | Public framework exports; application imports use `@cloudfrogger/goodui` |
| `angular/projects/goodui/src/*.css` | Framework tokens and component CSS |
| `homepage/src/app/examples/` | Application state, demo adapters and component-only templates |
| `homepage/src/app/*-guide.ts` | Live framework documentation |
| `homepage/src/reference/` | Original upstream examples; retain their compatibility |
| `homepage/src/app/catalog.data.ts` | Studio catalog, navigation and selector count |
| `homepage/public/goodui-catalog.json` | Machine-readable public catalog |
| `upstream/catalog-index.json` | Immutable baseline: 137 upstream selectors from GoodUI 0.0.102 |
| `upstream/workspace-extension.json` | Additive selectors with source files and documentation routes |
| `homepage/src/app/i18n/`, `angular/projects/goodui/src/lib/locale-messages.ts` | Application translations and reusable control translations |
| `scripts/` | Catalog, template-policy, accessibility and behavior checks |

Current inventory: **185 selectors, 76 families, nine main examples**. The compose route is part of the mail example. Update these numbers from the registry when adding/removing selectors; do not hardcode old counts into tests.

## Mandatory composition contract

1. Application example templates use **registered `good-*` elements only** plus Angular control flow, `ng-container` and `ng-template`.
2. No native presentation elements (`div`, `span`, `b`, `form`, etc.), `class`/`style` attributes, Tailwind utilities, `ngClass`, `ngStyle`, CSS bindings, `innerHTML`, component-local styles or DOM rendering in examples.
3. If an example needs missing visual structure, implement a reusable GoodUI capability first. Native HTML, semantics, classes and DOM work belong inside GoodUI components.
4. Application TypeScript owns domain data, validation rules, transport, persistence and event handling. GoodUI owns rendering, layout, resizing, accessible interactions and focus behavior.
5. Every routed bounded example uses `GoodFillHostDirective` and a `good-workspace`. Preserve the flex/min-height:0 height chain. Do not calculate viewport heights in example templates.
6. Editorial forms use one outer scrolling area; primary form information remains visible. Do not hide important fields in accordions to make a crowded layout appear smaller.
7. On mobile, give the main task as much space as possible. Navigation/tools may open in a GoodUI dialog or sheet. Do not stack large search/filter headers above a tiny client area.
8. Reuse existing primitives before adding new selectors. `good-table` remains compatible; `good-basic-table` is the uncomplicated facade and `good-advanced-table` exposes the richer API.

The homepage must import `@cloudfrogger/goodui` from its built local package (`file:../angular/dist/goodui`). Never restore a TypeScript source alias or import library internals. Shared component appearance belongs in the library; demo/shell CSS stays in `homepage/`. Run `npm run check:boundaries` after structural changes and `npm run check:package` after packaging/public API changes.

The original reference pages and Studio shell predate this strict consumer contract. Do not use their native markup as a pattern for new examples. `npm run check:examples` enforces the contract on actual Angular templates.

## Adding or extending a component

- Use standalone components and typed input/model/output APIs; default to OnPush. Use immutable public data contracts.
- Preserve existing defaults and upstream selectors. Add optional inputs, variants or wrappers instead of breaking old consumers.
- Export through `public-api.ts`. Update the extension registry, both catalog files, a valid lazy route, live docs, Markdown API docs and relevant translations.
- Keep new CSS in an appropriate `angular/projects/goodui/src/*.css` file, imported by `styles.css`. Use semantic tokens and logical CSS properties for RTL. Check Ink and High Contrast as well as colorful themes.
- Layout primitives must remain domain-independent. No patient IDs, mail provider APIs or model/vendor names hardcoded into generic components.
- Prefer native buttons, links, inputs and radio groups. Do not fake semantic roles unnecessarily. Include disabled states, names, error descriptions and focus restoration.
- Clean up timers, observers, event subscriptions and object URLs through lifecycle ownership. Avoid touching document-wide state from per-message components.
- Add tests for meaningful behavior/boundaries/security, not assertions that merely duplicate implementation details.

## Communication architecture and routes

- `/showcase/mail`: existing resizable folder/list/reader layout; below XL the list stacks above the reader. Preserve splitter behavior and keyboard support.
- `/showcase/mail/compose`: **independent full compose view**, never a compose modal. `reply` and `draft` query parameters initialize the app adapter. `good-mail-composer` owns the UI, not routing or sending.
- `MailDemoStore`: local-only demo adapter. Metadata lives in LocalStorage, File blobs in IndexedDB. Do not serialize File/blob URLs into JSON, claim real delivery, or add SMTP/LLM credentials to frontend code.
- `/showcase/environment`: configuration form inspired by the reference image. Native radio cards, a comparison table, regions, enrollment and optional encryption/log settings. It validates a simulated configuration; it does not call AWS.
- `/showcase/chat`: assistant and messenger examples share `good-chat-layout`, `good-chat-thread`, `good-chat-message`, `good-message-content`, `good-chat-composer` and attachment components. The timed response is **explicitly simulated**. No actual AI or WhatsApp connection exists.
- Message rendering uses the safe data AST in `message-utils.ts`. Never use `bypassSecurityTrustHtml` or inject received HTML. Keep unsafe URL protocols blocked. The Markdown subset is deliberate; document additions rather than implying full CommonMark support.
- Scope `GoodAttachmentUrls` to the owning view. `good-attachment-picker` validates and emits File objects; the application creates attachment models. `good-attachment-list` never revokes caller-owned URLs. Apply matching server limits and authorization when a real backend is introduced.
- Retain `GoodMailMessage.body` and attachment `name`/`size` compatibility. New typed metadata is additive.

## QReport

- `good-qreport` owns its canvas, rulers, band layout, property UI and accessible pointer/keyboard interactions. Examples only provide immutable report models and JSON sample data.
- Geometry is millimetres and font sizes are points. Keep the report JSON-only and schema-bound; samples and editor state must never enter serialization.
- All report mutations use `GoodQReportCommand` / `GoodQReportHistory`; a gesture commits once, cancellation discards its draft, transactions are atomic.
- Keep data schemas interpreted without `eval`, unsafe media/SVG blocked, and the downloadable schema identical to the package export. Update QREPORT.md and run `npm run check:qreport` plus package/browser checks.

## Existing behavior to preserve

- Themes: Carbon, Nord, Fruit Pop, High Contrast and **Ink**. Do not reintroduce “shadcn” as the displayed theme name. Themes are registered via the GoodTheme registry; no hardcoded app-only theme selector.
- Avatar submenu contains theme/mode and locale selection. UI languages DE/EN/HU/FR/AR; eight regional locales, including the explicitly requested **ar-GB**. Language mode has no flags; locale mode shows region flags.
- Patient intake: 52 controls, seven open main sections, one scroll flow and aligned fields. Demo-only patient information must stay fictional and must not be persisted.
- Patient history: documented records are immutable; only drafts are editable. Invoice/payment arithmetic uses integer cents. Fixed colored record markers are not toggles; defaults can be overridden by data, and an explicit empty array suppresses defaults.
- Mobile bottom navigation is `good-mobile-navigation` with child items or a data array. Preserve route matching and use `occupiedHeight` to keep client content above the actual bar/safe area.
- Password rules and reveal capability are configurable. Strength is a local heuristic, not a cryptographic guarantee.

## Accessibility, languages and security

- Preserve native Tab order; never introduce positive tabindex values. Provide names for icon-only buttons even when their visible label is hidden by a responsive style.
- Keep IME composition, Shift+Enter line breaks, repeat protection, stopped streaming and keyboard-only operation working. Live regions announce concise status changes, not each streamed token or the whole chat history.
- Smart auto-scroll follows new output only while the user is near the bottom. Allow reading older messages without being dragged back down.
- Colors supplement text/semantics; important states need another cue. Test focus, boundaries, text and high-contrast variants. Passing contrast checks is not WCAG certification.
- Reusable control text belongs in the shared catalog; Studio text belongs in the app catalog. Keep all five UI languages supplied and update `coverage.json`. Demo/user content and code examples may retain their original language.
- Use safe URL helpers for message links/media; never allow executable schemes. File limits are client UX checks, not malware scanning or backend validation.
- Never copy real patient data, uploaded reference images, account secrets, browser profiles or credentials into source, fixtures or exports.

## Verification

Node 22.12+ or 24, npm and the committed root/homepage lockfiles. Initial setup: `npm run setup`; root tooling builds the library and the independent homepage package consumes it. Install with `npm ci` only when dependencies need installation. Do not change dependencies while an installer/build is running.

```sh
npm run check
npm run check:examples
npm run check:locales
npm run check:themes
npm run check:accessibility
npm run check:composition
npm run check:password
npm run check:record-table
npm run check:navigation-markers
npm run check:communication
npm run build
```

Run targeted checks while developing, then the relevant regression checks and production build. Library preparation generates the PDF worker; homepage `prebuild` regenerates example source previews; do not hand-edit `source.generated.ts` or `pdf-worker.generated.ts`. Catalog checks must still map every baseline selector exactly once.

For UI changes, inspect a production build on desktop and at 320/390 px. Verify no body overflow, reachable actions, correct focus, visible errors and uninterrupted main content. Test attachments through actual file selection, draft reopening/reload, and removal. Recheck a colorful theme, Ink, dark mode and RTL when layout or tokens change. Use available browser tooling; do not replace unavailable browser QA with unverified claims.

Temporary viewport harnesses and test files must not ship in `dist/` or source. New dependencies need a concrete benefit; use the existing lazy code highlighter and small message parser rather than a second rich-text stack.

## Publishing and handoff

This is a git-backed private Site. Preserve the existing `.openai/hosting.json` identity and audience. In an environment with Sites, follow its supported open/build/package/publish flow; keep credentials in memory/stdin only. In ordinary local development, run `npm run setup` once, then `npm start` or `npm run build`; do not require platform-specific helper paths.

Before finishing: review the diff, run `git diff --check`, update docs for the final API/behavior, report meaningful verification and remaining limitations, and provide the concrete result. Do not claim production service integrations, npm publication, SSR support or full accessibility conformance without testing them. See `FRAMEWORK-REVIEW.md` for current boundaries and next priorities.
