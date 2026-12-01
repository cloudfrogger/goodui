# Patient records

The [patient records example](../../homepage/src/app/examples/patient-records/patient-records-page.html) demonstrates a directory, a readable record, explicit editing, activity, and documents. Open `/examples/patient-records/example` for the detail screen or `/examples/patient-records` for the directory. Its source is shown through CodeBlock in a modal and generated from the editable HTML and TypeScript files. It has no application CSS, Tailwind classes, or custom presentation components.

The supplied patient reference establishes the hierarchy: named identity, optional details, tabs, and an activity region with nearby actions and useful empty content. The example uses fictional names, reserved sample telephone numbers, and `example.test` email addresses. Do not copy personal information from reference screenshots into fixtures or published assets.

## Composition

- MainView uses `headingDensity="compact"` with an inline return button and a semantic name heading. No redundant summary, large identity avatar, details disclosure or identity action dropdown occupies the content area.
- Filled underlined Tabs contain Activity (`layout="fill"`), Documents (`layout="fillpadded"`) and Details (`layout="page"`). Documents and Details use the shared 16 px panel inset on all screen sizes; Documents allocates remaining height to its Table while Details keeps natural-height content and scrolls inside its panel. Activity carries its count in a tab Badge; its Table has no duplicate visible title. The empty document count is omitted.
- Table uses cards only on mobile viewports up to 640 px, native tables on desktop (including narrow sidebar layouts), compact pagination and a compact ActionBar for New entry and filtering. Opening is independent from selection; empty/loading templates stay outside its data scroller.
- Details owns all demographics, contact information, Edit and View source. A long details panel scrolls, including on short screens.
- FormRow, Input, DateInput, InputPhone, Select, Textarea and Modal implement edit drafts and new entries. Cancel discards drafts; validators prevent invalid saves.
- Documents use Input's native file selection, in-memory download/removal, and no upload service. Reloading restores the demo.

Patient data, date formatting, entry kinds, navigation and filtering stay in the application example. No background notice requires a Notifications entry; changes appear directly in the record. The example does not prove backend persistence.

## Verification

Check desktop and narrow layouts in light and dark, draft cancellation, saving both telephone numbers, entry creation and filtering, tab keyboard navigation, document selection/download/removal, directory navigation with retained state, and current source blocks. Check real downstream builds before adopting the extension in another application.

## Grouped appointment history

The related [patient appointments screen](../../homepage/src/app/examples/patient-appointments/patient-appointments-page.html) uses generic Table `groupBy`, `mutedRow`, `emphasizeRow`, selection, and an existing Badge in a cell template. The example alone defines “Anstehend”/“Vergangen”, compares dates to its clock, and identifies the next upcoming appointment. Its mock API demonstrates client and supplied page/cursor modes without letting Table infer unloaded group data. The full template and TypeScript are available through View source; no application CSS is used.

## Mobile workspace

The detail screen uses one compact identity row followed by Tabs and the Table toolbar. Full identity details and editing are in the existing Details tab. Source remains accessible there and from the directory Table menu. Activity count belongs to its tab, avoiding another section-heading row. A full-width mobile workspace uses labeled cards while the directory and record both consume the full client height.

Keep Table creation commands in its compact ActionBar and project filters/search into goodActionBarTools. MainViewFooter remains optional for genuinely workspace-wide actions, and Expandable remains suitable for information without an existing destination; neither is needed for this identity header. UTC ISO dates are formatted with the example's English locale and the browser time zone.
