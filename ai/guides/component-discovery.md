# Find components from a task

Start with `ai/catalog/index.json`. Each entry gives a selector, Angular import symbol, detail-file path, guide, and a short description when a component guide exists. Read the details for the candidates that fit the task, then their usage guide and source examples.

| User need | Starting points |
| --- | --- |
| Application frame, sidebar, navigation, page spacing | `good-app-shell`, `good-main-view`, `good-subnav`, `good-breadcrumbs`; `ai/guides/layout.md` |
| Form, validation, fields, choices, date, phone, file | `form[goodForm]`, `good-group`, `good-form-row`, `good-form-field`; input, select, checkbox, radio, date, and upload families |
| Form step sequences, wizard progress, workflow milestones, long-form sections | `good-timeline` + `good-timeline-step` for progress; `appearance="sections"` + `good-timeline-section` for form content; `guides/components/form.md#step-sequences-and-form-sections` and `guides/components/timeline.md` |
| Records, filters, ordering, pagination, row actions | `good-table`, `good-input`, `good-select`, `good-action-menu`; `guides/components/table.md` |
| Use entire workspace / full-height Table / fill available height; fixed controls and sticky column headings | `good-main-view layout="fillpadded"` → `good-table [fillHeight]="true"`; `guides/components/table.md#fill-the-workspace-height`; compiled `ai/examples/table-workspace.ts` and `.html`; check the installed Table catalog for `fillHeight` before declaring support missing |
| Table header actions beside search; narrow-container overflow menu | `good-table` + `good-action-bar goodTableActions appearance="compact"`; `guides/components/table.md#responsive-header-commands`; compiled `ai/examples/table-view.ts` and `.html` |
| Commands, menus, confirmations, notifications | Button, ActionGroup, ActionBar, Dropdown, Modal, Alert; `guides/components/notifications.md` |
| Workspace, schedule, composition, assistant | Resizable, Calendar, RichTextEditor, AssistantPanel; relevant component guides |
| Charts, maps, metrics, progress | LineChart, BarChart, Histogram, ScatterChart, Sparkline, WorldMap, Progress, Timeline |
| Content, headings, summaries, image captions | MainView, Section, Prose, HeadingGroup, Card, Columns, InlineImage; `guides/components/typography.md` |

For services and TypeScript types, search `angular/projects/goodui/src/public-api.ts` and its exported modules. For example, notifications use `GoodNotificationCenter`, theme preferences use `GoodThemeService`, and shared initialization uses `provideGoodUI()`. These APIs have dedicated guides and source; they do not have Angular selectors.

Before using a candidate, check its required inputs and projection selectors. A catalog description helps discovery; the detail file and guide establish the actual API. Follow each `source` and `usageGuide` path relative to the reference root. This applies equally to a source checkout, the installed npm package, and a full archive.

For configurable topbar actions, project `good-header-actions` into `good-app-shell` or `good-app-header`, then compose `good-header-search`, `good-header-notification`, `good-header-themetoggle`, and `good-header-avatar` as its children. See `guides/components/header-actions.md`; configure each projected action directly.

For a dedicated email field, use `good-input-email` / `GoodInputEmailComponent`, not a plain Input with application regexes. Read `guides/components/input-email.md` and the compiled email-input example. `completion="blur"` adds a regional ending on blur/Enter with Undo; `suggest` requires confirmation; `off` never adds one. Country is a locale preference or explicit application input, not geolocation. Validation is syntax only.

For text entry that only filters a Select, set `[filterable]="true"` on `good-select` or `good-select-country`. The query never becomes a value; only existing-option selection commits. `searchable` alone means a search box in the popup. See `guides/components/select.md` and the compiled select-filter example.

A Calendar sidebar date picker updates `date` without forcing `view` to day. Preserve week/month/list selection; use an explicit day drill-down only for that action. Hover feedback belongs to Calendar and needs no application overlay CSS.

For dedicated clock entry, use `good-input-time` / `GoodInputTimeComponent`: 24-hour default, optional AM/PM and seconds, browser-local display with UTC ISO values, and mobile spinner wheels. Supply the associated local `date`; read `guides/components/input-time.md` and the compiled `ai/examples/time-input.ts` / `.html`.

For labeled row sections and quiet records, use Table `groupBy` and `mutedRow`, independently of `emphasizeRow` and selection. A group callback supplies `{ id, label, order? }`; Table owns semantic separators and client grouping before pagination. Server modes group supplied rows only. Keep appointment dates, status rules, and `next` Badge logic in application templates; see `guides/components/table.md#row-groups-and-muted-records` and `ai/examples/table-groups.ts` / `.html`.

Use `good-pdf-preview` for filled PDF workspaces. Continuous pages are the default; use the built-in Single page Switch or `[(singlePage)]` for paged reading. Set `frameAppearance="none"` for a flush outer frame; `height` caps the entire viewer and defaults to the bounded parent height. Use an explicit height in a scrolling page. See `guides/components/pdf-preview.md` and `ai/examples/pdf-reader.ts` / `.html`.

For a scannable text/link handoff, use `good-qr-code` / `GoodQrCodeComponent` in a Group, Card, Modal, or detail view. Supply `value`; defaults handle size, correction and quiet zone. Keep a public link alternative nearby, encode protocol-specific content in the application, and read `guides/components/qr-code.md` and `ai/examples/qr-code.ts` / `.html`.

QR display supports `appearance="inverse"` or theme-following `auto`, and an SVG/image `iconSrc` in the center. Use `foreground` and `background` for any opaque hex colors; default appearance preserves the chosen brand color in both themes, while inverse/auto swap them. Icons use correction H and preserve QR function modules. See the QR guide for `iconScale`, native-image loading and scan verification.

For a QR code without a painted tile, use `good-qr-code [transparent]="true" appearance="auto"` on a plain app surface. `moduleShape="circle"` supplies circular data modules. The QR guide and homepage include a 960 px dense JSON example; payload and layout remain application-owned.

For responsive record workspaces, use MainView `mobileFullWidth` and `compactActions`, optional `goodMainViewBack` / `goodMainViewFooter` slots, and `good-tabs [fillHeight]="true" appearance="underline"`. Put a filled Table inside the active Tab. Choose Table `mobileLayout="cards"` and `paginationAppearance="auto"` for a label/value mobile list sharing existing cells and state. `rowActionLabel` / `rowActivated` opens a record independently from selection. See the Table/MainView/Tabs guides and patient-records example; keep technical IDs in optional details, and use Tabs/Subnav instead of navigation Button groups.

Use compact ActionBar in `goodTableActions` for Table-specific creation commands and keep filters/search in `goodActionBarTools`. MainViewFooter is for optional workspace-wide actions. Direct filled Table + filled MainView is also required for a directory to occupy the full client height; do not retain a page layout or natural-height wrapper.

For dense record workspaces use MainView `headingDensity="compact"` to put the return action and semantic identity in one row. Omit redundant summary/large avatar/disclosure/menu layers. If a Details tab exists, place full identity information and editing there. Put counts in Tab badges rather than repeating the section title above its Table. Filled details panels scroll; data Tables retain their own row scroller. See the patient-records example.

Use PDF Preview `layout="full"` for edge-to-edge document reading, especially on mobile. It removes the outer frame/radius, viewport padding and paper shadows, overriding frameAppearance while retaining controls, page separation, text selection and both reading modes. The default layout stays unchanged. Use MainView fill/padding=none or the parent component's padding control to remove parent insets; full layout does not crop whitespace printed in the PDF or enter browser fullscreen. Read guides/components/pdf-preview.md and the PDF reader example.

Use `good-thumbnail` for 64/96 px fitted image representations in Table cells, mobile cards and lists. It supplies loading/unavailable/error placeholders and required alt text. Opt into interactive and handle activated in the application; it never opens a preview or generates document thumbnails. See guides/components/thumbnail.md and the compiled thumbnail example.
