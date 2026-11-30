# Patient records

The [patient records example](../../homepage/src/app/examples/patient-records/patient-records-page.html) demonstrates a directory, a readable record, explicit editing, activity, and documents. Open `/examples/patient-records/example` for the detail screen or `/examples/patient-records` for the directory. Its source is shown through CodeBlock in a modal and generated from the editable HTML and TypeScript files. It has no application CSS, Tailwind classes, or custom presentation components.

The supplied patient reference establishes the hierarchy: named identity, optional details, tabs, and an activity region with nearby actions and useful empty content. The example uses fictional names, reserved sample telephone numbers, and `example.test` email addresses. Do not copy personal information from reference screenshots into fixtures or published assets.

## Composition

- MainView owns the heading, `goodMainViewLeading` decorative Avatar, and `good-main-view-actions` menu. The compact menu remains beside the complete identity row on mobile.
- Expandable owns optional identity details; the action menu owns Edit. DetailList `layout="grid"` owns label-over-value metadata and three/two/one responsive columns.
- Tabs contain real activity, attached-document, and contact-detail content. Do not add empty navigation tabs just to match a screenshot.
- Table `frameAppearance="none"` supplies activity rows without adding another frame. `ng-template[goodTableEmpty]` renders EmptyState outside its data scroller. First-use and filtered states have different copy and actions; loading retains its own state.
- FormRow, Input, DateInput, InputPhone, Select, Textarea, and Modal implement edit drafts and new entries. Landline and mobile are separate fields. Cancel discards drafts. Form validators prevent invalid saves.
- Documents use Input's native file selection, an in-memory list, download, and removal. No file is uploaded. Resetting the browser resets this demo.

Patient naming, local data, document objects, record entry kinds, and filtering belong to the example. The reusable components contain no patient-specific strings or business rules. MainView leading content, Avatar, DetailList grid, optional details, and actionable empty regions also apply to project, customer, account, and asset records.

Immediate results are reflected directly in the changed record. There is no background maintenance notice requiring the shell Notifications center. This example does not prove backend persistence or add clinical workflows to PraxMax.

## Verification

Check desktop and narrow layouts in light and dark, draft cancellation, saving both telephone numbers, entry creation and filtering, tab keyboard navigation, document selection/download/removal, directory navigation with retained state, and current source blocks. Check real downstream builds before adopting the extension in another application.

## Grouped appointment history

The related [patient appointments screen](../../homepage/src/app/examples/patient-appointments/patient-appointments-page.html) uses generic Table `groupBy`, `mutedRow`, `emphasizeRow`, selection, and an existing Badge in a cell template. The example alone defines “Anstehend”/“Vergangen”, compares dates to its clock, and identifies the next upcoming appointment. Its mock API demonstrates client and supplied page/cursor modes without letting Table infer unloaded group data. The full template and TypeScript are available through View source; no application CSS is used.

## Mobile workspace

The detail screen now uses a compact identity heading, optional Expandable details, an action menu, underlined filled Tabs and a filled Table. MainView's mobile workspace can reach both edges while its heading retains an inset. New entry belongs to a compact ActionBar in the Table header beside its filter, rather than a separate footer. Activity uses Table's cards below 700 px container width and compact pagination. Card opening is independent of selection; full details open in an application-owned modal. Eight fictional entries demonstrate real scrolling; creating a new entry and filtering remain functional. The initial data is restored on reload. No screenshot personal data or application CSS is copied.

Long optional identity details use Expandable `bodyMaxHeight="25dvh"` so the labeled body can scroll by keyboard while the table action remains available. Dates are stored as UTC ISO strings and formatted in the browser's locale and time zone by example code.

The directory also uses a filled MainView with a direct filled Table; both directory and record consume the available client height. Search, entry creation and View source are table-owned controls through compact ActionBar projection. Do not wrap a filled Table in a natural-height Group, or reserve a workspace footer for a command that belongs to the Table. MainViewFooter remains an optional choice for genuinely workspace-wide actions.
