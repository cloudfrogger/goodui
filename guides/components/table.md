# Table

`good-table` presents records in a native table with a consistent GoodUI frame, header, rows, optional search, and optional pagination. It uses TanStack Table for its row models and column definitions. Without `[pagination]`, all supplied rows remain in the row model. By default the table grows vertically; `[fillHeight]="true"` fills a bounded parent and scrolls only the row area beneath sticky column headings. Narrow screens scroll the table horizontally inside its frame by default; opt into `mobileLayout="cards"` for labeled mobile records sharing the same templates and row model. For responsive table header actions beside search, project `good-action-bar goodTableActions appearance="compact"`: visible Buttons collapse into More according to available container width. The application supplies commands and handles their events.

## Use all available workspace height

Yes: Table has a public boolean input, **`fillHeight`**, defaulting to `false`. Set **both** `layout="fillpadded"` on MainView and `[fillHeight]="true"` on Table:

```html
<good-main-view layout="fillpadded">
  <good-heading-1>Records</good-heading-1>
  <good-table [fillHeight]="true" label="Records" [data]="records" [columns]="columns" />
</good-main-view>
```

AppShell supplies the bounded height. Only the row area scrolls; column headings stay visible and title, search, actions, and pagination stay fixed. Fill uses the available inner height with the normal page insets. It does not require an application scroll wrapper or a pixel height. See [the complete compiled example](../../ai/examples/table-workspace.html), [its imports and data](../../ai/examples/table-workspace.ts), and [loading/empty behavior](#fill-the-workspace-height).

### Check the installed version

Read the consuming application's `node_modules/@cloudfrogger/goodui/package.json`, `ai/manifest.json`, and `ai/catalog/components/good-table.json`. Look for an input named `fillHeight` **on `good-table`**, then confirm it in the package's Angular declarations. Calendar or RichTextEditor having a similarly named input does not establish Table support.

GoodUI 0.0.79 predates Table's `fillHeight` input. The feature was introduced by source commit `01f4f77ba233dce33c28c91816a70be71ed97882`. Do not assume a newer README or repository checkout describes an older installed package. If the input is absent, report the installed version and update to a published package containing that commit, or use a local build containing it. Refresh the installed GoodUI skill afterward. Do not invent an alternative input or silently substitute application CSS. A repository commit alone does not update installed npm dependencies.

## Start with columns and data

```ts
import { Component, signal } from '@angular/core';
import { GoodTableColumn, GoodTableComponent } from '@cloudfrogger/goodui';

interface Person { id: string; name: string; role: string }

@Component({
  standalone: true,
  imports: [GoodTableComponent],
  template: `<good-table label="People" [data]="people()" [columns]="columns"
    [getRowId]="rowId" [searchable]="true" />`,
})
export class PeoplePage {
  readonly people = signal<Person[]>([]);
  readonly rowId = (person: Person) => person.id;
  readonly columns: GoodTableColumn<Person>[] = [
    { accessorKey: 'name', header: 'Name', enableSorting: true },
    { accessorKey: 'role', header: 'Role' },
  ];
}
```

Sorting is opt-in for each column. Client sorting and search operate on the supplied rows. Pass a stable `getRowId` when cells contain stateful controls or records can be reordered. Column definitions use TanStack's `accessorKey`, `accessorFn`, `header`, `cell`, `enableSorting`, sorting functions, and `meta`. GoodUI recognizes `meta: { align: 'start' | 'center' | 'end', noWrap: boolean }` for cell alignment and wrapping.

## Show columns from a width

Set `meta.visibleFrom` in a column definition to show that column only when the Table's own container is wide enough. The default is `xs`, so existing columns remain visible at every width. The tiers are `xs` (0 px), `sm` (480 px), `md` (700 px), `lg` (960 px), and `xl` (1280 px). Measuring the Table rather than the viewport also works when it sits beside a sidebar or assistant panel.

```ts
readonly columns: GoodTableColumn<Plan>[] = [
  { accessorKey: 'name', header: 'Plan' },
  { accessorKey: 'vcpus', header: 'vCPUs', meta: { visibleFrom: 'md' } },
  { accessorKey: 'price', header: 'Price' },
];
```

Headers and cells appear together as the container crosses a tier. Hidden columns remain in the data and return automatically when space grows; column order is preserved. Keep an identifying column visible at `xs`. Responsive visibility is runtime data and does not add a Penpot variant.

## Move columns

Column movement is enabled by default. Drag the grip beside a header to another header, or focus the grip and use Left, Right, Home, or End. The body cells move with their headers. The sort button remains separate. Use `[reorderable]="false"` in the template when the column order must stay fixed. Bind `[(columnOrder)]` to a `signal<string[]>` when the application needs to save or set the order; the array contains column IDs. Give every column a stable ID (an `accessorKey` supplies one for simple columns).

```html
<good-table label="Items" [data]="items()" [columns]="columns"
  [(columnOrder)]="columnOrder" />

<good-table label="Fixed columns" [data]="items()" [columns]="columns"
  [reorderable]="false" />
```

```ts
readonly columnOrder = signal<string[]>([]); // Empty uses the declared order.
```

The grip announces its position and keyboard controls. After a move, a live status message announces the new position. With reordering disabled, grips disappear; a bound `columnOrder` can still set a programmatic order.

## Select one row

Add the `selectable` attribute to opt in. Bind `selectedRowId` when the selection must be read or changed by the page. `rowSelected` gives the complete record when the user chooses a different row; programmatic changes do not emit that interaction event.

```html
<good-table label="Choose a person" [data]="people()" [columns]="columns"
  [getRowId]="rowId" selectable [(selectedRowId)]="selectedRowId"
  (rowSelected)="onRowSelected($event)" />
```

```ts
readonly rowId = (person: Person) => person.id;
readonly selectedRowId = signal<string | null>(null);

onRowSelected(person: Person): void {
  // Open details, update another panel, or use the selected record.
}

selectInCode(id: string): void { this.selectedRowId.set(id); }
clearSelection(): void { this.selectedRowId.set(null); }
```

Use a stable `getRowId` whenever data can be searched, sorted, paged, or replaced. The highlight follows the ID through those changes. If the selected row is not on the current page, its ID is retained and no visible row is highlighted until it returns. Selection is single and stays selected on a second click; set the ID to `null` to clear it. The table keeps one keyboard tab stop in its body: Up/Down moves focus among visible rows, Home/End jumps to the first/last row, and Enter/Space selects the focused row. Buttons, links, switches, and inputs inside a row keep their own actions and do not select the row.

## Emphasize rows from application data

Use `emphasizeRow` when a record state should make the text of its entire row bold. It is independent of selection and works after sorting or filtering. Supply `emphasisLabel` to put the state in the first cell for screen readers without adding a visible status column.

```ts
readonly needsAttention = (row: RecordRow): boolean => row.needsAttention;
```

```html
<good-table label="Records" [data]="rows()" [columns]="columns"
  [emphasizeRow]="needsAttention" emphasisLabel="Needs attention" />
```

## Render GoodUI components in cells

For a page-specific cell, keep the column definition simple and put its Angular markup directly inside `good-table`. The server example places a status LED, a link, and a muted second line in the Name cell. There is no separate NameCell class.

```html
<good-table label="Servers" tableStyle="compact" [data]="servers" [columns]="columns" [getRowId]="rowId">
  <ng-template goodTableCell="name" let-server>
    <good-action-group spacing="small" align="center" [wrap]="false">
      <good-status-icon appearance="led" size="small"
        [status]="server.status === 'running' ? 'completed' : 'dismissed'"
        [ariaLabel]="server.status === 'running' ? 'Running' : 'Stopped'" />
      <good-group appearance="plain" spacing="tight">
        <good-link route="/examples/case-studies/vpshoster/servers">{{ server.name }}</good-link>
        <good-hint>{{ server.plan }} | {{ server.architecture }} | {{ server.diskGb }} GB | {{ server.zone }}</good-hint>
      </good-group>
    </good-action-group>
  </ng-template>
</good-table>
```

```ts
import { Component } from '@angular/core';
import {
  GoodActionGroupComponent, GoodGroupComponent, GoodHintComponent, GoodLinkComponent,
  GoodStatusIconComponent, GoodTableCellDirective, GoodTableColumn, GoodTableComponent,
} from '@cloudfrogger/goodui';

interface Server {
  id: string;
  name: string;
  status: 'running' | 'stopped';
  plan: string;
  architecture: string;
  diskGb: number;
  zone: string;
  publicIp: string;
}

@Component({
  standalone: true,
  imports: [GoodTableComponent, GoodTableCellDirective, GoodActionGroupComponent,
    GoodStatusIconComponent, GoodGroupComponent, GoodLinkComponent, GoodHintComponent],
  templateUrl: './servers-page.html',
})
export class ServersPage {
  readonly servers: readonly Server[] = [
    { id: 'sample-1', name: 'demo-node', status: 'running', plan: 'CPX22', architecture: 'x86', diskGb: 80, zone: 'eu-central', publicIp: '192.0.2.10' },
    { id: 'sample-2', name: 'backup-node', status: 'stopped', plan: 'CX22', architecture: 'x86', diskGb: 40, zone: 'eu-central', publicIp: '192.0.2.11' },
  ];
  readonly rowId = (server: Server): string => server.id;
  readonly columns: GoodTableColumn<Server>[] = [
    { accessorKey: 'name', header: 'Name', enableSorting: true, meta: { noWrap: true } },
    { accessorKey: 'publicIp', header: 'Public IP', meta: { visibleFrom: 'md' } },
    { accessorKey: 'status', header: 'Status', meta: { visibleFrom: 'md' } },
  ];
}
```

`accessorKey: 'name'` supplies the column ID. The matching `goodTableCell="name"` replaces only the visible content of that column; `let-server` exposes the original row, including fields outside Name. The LED reads `server.status`, while the Hint assembles the second line. `meta.noWrap` keeps that line together and lets the Table scroll horizontally when needed. `meta.visibleFrom: 'md'` hides Public IP and Status in a narrow table; Name remains. Import `GoodTableCellDirective` and every GoodUI component used inside the template. A stable `getRowId` preserves row identity through sorting and updates. Replace the example route with your own details route. The [Tables page](../../homepage/src/app/tables-page.ts) renders this example; the [VPS Servers case study](../../homepage/src/app/examples/case-studies/vpshoster/servers-page.html) shows the full screen. `let-value="value"` is available when the template only needs the column value.

For a cell shared across pages, TanStack's Angular `flexRenderComponent` is still available. GoodUI re-exports it, so an app using `good-table` can import everything from `@cloudfrogger/goodui`. Its `inputs` object accepts the row's values; the component can expose its usual outputs. A Badge needs no wrapper:

```ts
import { flexRenderComponent, GoodBadgeComponent, GoodTableColumn } from '@cloudfrogger/goodui';

const columns: GoodTableColumn<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  {
    accessorKey: 'role',
    header: 'Role',
    cell: context => flexRenderComponent(GoodBadgeComponent, {
      inputs: { label: context.getValue<string>(), color: 'secondary', size: 'small' },
    }),
  },
];
```

For a reusable action menu or composed cell, make a small standalone cell component with `input()` properties, then pass the record and callbacks through `flexRenderComponent`. In the Tables example, the action menu and separate last-column Delete button use this route. The icon-only button receives a row-specific accessible label and calls the page's delete handler. A TanStack header or cell can also return a string, number, `TemplateRef`, or another flex-renderable value. Keep destructive actions labeled and confirm deletion when the application requires it.

## Search and sorting

Set `[searchable]="true"` to place a GoodUI search input above the table. The default search filters the supplied rows across filterable columns. Set `enableGlobalFilter: false` on a column that should not be searched. Search and sorting reset the page to the first page.

`sortingChange` emits TanStack's `SortingState`; `searchChange` emits the current text. Set `sortingMode="manual"` or `searchMode="manual"` when the data provider owns those operations. With `mode: 'pages'` or `mode: 'cursor'`, filtering and sorting are manual automatically. In those modes, `(request)` emits the current `sorting`, `search`, and pagination information so the consumer can query its backend, then update `[data]` with the response. GoodUI never guesses how a backend sorts or filters.

```html
<good-table label="People" [data]="rows()" [columns]="columns"
  [searchable]="true" [pagination]="pagination()" [loading]="loading()"
  (request)="loadPeople($event)" />
```

```ts
import { GoodTablePagination, GoodTableRequest } from '@cloudfrogger/goodui';

readonly pagination = signal<GoodTablePagination>({
  mode: 'pages', pageSize: 25, maxPageSize: 100,
  pageSizeOptions: [10, 25, 50, 100], totalRows: 0,
});

loadPeople(request: GoodTableRequest): void {
  // Query your API with request.pagination.pageIndex, pageSize,
  // request.sorting, and request.search; replace rows and totalRows.
}
```

In the page mode, `totalRows` is the total **after** backend filtering. Page numbers and record ranges use it. `loading` marks the frame busy, disables pagination, and shows a loading state when no rows have been received.

## Pagination choices

| Mode | Supplied data | Navigation |
| --- | --- | --- |
| No `[pagination]` | Full data set | All rows display; no footer or height limit. |
| `client` | Full data set | TanStack slices filtered rows into numbered pages. |
| `pages` | Current backend page | Numbered pages use `totalRows`; `(request)` asks for each new page. |
| `cursor` | Current backend page | Next uses `nextCursor`; Previous uses visited cursors. |

```ts
const client: GoodTablePagination = { mode: 'client', pageSize: 10, pageSizeOptions: [10, 25] };
const cursor: GoodTablePagination = {
  mode: 'cursor', pageSize: 25, hasNextPage: true, nextCursor: 'opaque-next-token',
};
```

For cursor mode, pass the backend's opaque `nextCursor` and `hasNextPage` with every page response. `(request).pagination.cursor` is the cursor for the page being requested; it is `null` for the initial page unless `initialCursor` is supplied. A search, sort, or page-size change clears the visited cursor history. `maxPageSize` caps the requested size and the page-size choices. Omit it when no cap is needed. Pagination is optional; omit the entire input to show all rows.

### Pagination spacing

The pagination footer uses 8 px vertical padding and the existing 16 px horizontal inset, aligned with the title and toolbar. Small navigation buttons and the page-size control retain their 32 px height. Wrapped footer rows use an 8 px gap, so narrow tables remain compact without reducing control sizes. Filled tables give the recovered space to the scrolling rows.

## Appearance and accessibility

`tableStyle` is `default`, `bordered`, `striped`, or `compact`. Default rows share continuous horizontal dividers. Bordered adds cell boundaries, striped shades alternating rows, and compact reduces row height and padding. Use `tableStyle="compact"` for a literal value or `[tableStyle]="selectedStyle"` for a binding. The older `[style]="selectedStyle"` input remains supported, but literal `style="compact"` is parsed as the native HTML style attribute and does not configure the Table. All styles use shared semantic table, color, spacing, and radius tokens in both themes. The search, page-size selector, and action buttons remain keyboard accessible. Sortable headers are buttons with `aria-sort`; the table uses its `label` as its accessible name. The empty state says “NO records found” by default; override it with `emptyMessage`. Consumers own accessibility labels for interactive cell controls.

```html
<good-table label="Items" tableStyle="compact"
  [data]="items" [columns]="columns" />
```

| Input/output | Default | Meaning |
| --- | --- | --- |
| `data`, `columns` | required | Rows and TanStack column definitions; `meta.visibleFrom` defaults to `xs`. |
| `title` | empty | Optional visible heading above the table. |
| `label` | `Records` | Accessible table name. |
| `tableStyle` | `default` | `default`, `bordered`, `striped`, or `compact`. Prefer this input in templates. |
| `reorderable` | `true` | Show column grips; set `[reorderable]="false"` to prevent user reordering. |
| `columnOrder` / `columnOrderChange` | `[]` | Controlled ordered column IDs; supports `[(columnOrder)]`. |
| `[style]` | `default` | Existing bound style input; retained for compatibility. |
| `searchable` | `false` | Show the search control. |
| `searchPlaceholder` | `Search records` | Search prompt. |
| `pagination` | `null` | Client, page, or cursor pagination configuration. |
| `sortingMode`, `searchMode` | `client` | `client` or `manual`; page and cursor modes are manual. |
| `fillHeight` | `false` | Fill a bounded parent; keep header controls and pagination outside vertical row scrolling. |
| `loading` | `false` | Busy state during a backend request. |
| `emptyMessage` | `NO records found` | Message for zero rows. |
| `selectable` | `false` | Enables single-row selection from the table body. |
| `selectedRowId` / `selectedRowIdChange` | `null` | Controlled selected ID; use `[(selectedRowId)]` for two-way binding. |
| `rowSelected` | — | Complete selected record from a user action. |
| `groupBy` | `null` | Callback returning `GoodTableRowGroup` (`id`, `label`, optional `order`) for each loaded record; renders one labeled row group per nonempty visible section. |
| `mutedRow` | always false | Predicate that uses the shared muted text token; selection and emphasis remain independent. |
| `emphasizeRow` | always false | Predicate that renders a row's text bold from application data. |
| `emphasisLabel` | empty | Optional screen reader state text in the first cell of emphasized rows. |
| `sortingChange`, `searchChange` | — | Current table interaction state. |
| `request` | — | Complete request for manual search, sorting, or pagination. |

Penpot page `16 Tables` publishes `goodui.table` with `style=default/bordered/striped/compact` and `state=populated/empty`. A populated specimen contains linked Badge, Switch, and action controls to show composition; their values and actions are runtime data. Optional search and pagination are composed parts of the same `good-table` selector. [table-variants.json](../../design/table-variants.json) records the published IDs. Penpot and CSS share the `table.*` token relationships through the token export and generation workflow.

## Embed a quiet table in a section

`frameAppearance="none"` removes the outer border, radius, and surface, retaining semantic headers and row separators. `density="compact"` changes cell padding and row height independently of the frame or `tableStyle`. Set `density="default"` to explicitly use normal cells, including with legacy `tableStyle="compact"`. Omitting `density` preserves the existing style behavior. All existing style variants and IDs remain supported.

For search beside Section actions, keep `searchable` false and bind `[searchTerm]` from a small GoodUI Input in `[good-section-actions]`. Search uses the existing client filter or manual request path, resets pagination and cursor history, and emits `searchChange` when the effective term changes. The default integrated search remains available through `searchable`; avoid showing both search controls. See [Settings sections](typography.md#settings-sections) and the [complete Settings example](../../homepage/src/app/examples/settings/settings-page.html).

The embedded normal and compact Penpot components are published on `44 Settings`; their stable IDs and exact Angular inputs are in [settings-layout-contract.json](../../design/settings-layout-contract.json). They supplement the original eight Table variants on `16 Tables`.


## Title row actions

Set `title` for a visible table heading and project an element with the static `goodTableActions` attribute for right-aligned header actions. Integrated search appears beside those actions, below the title. Use a GoodUI ActionGroup for several Buttons, or project another control with its normal Angular inputs and events. No extra directive import is needed. The Table owns the heading/action spacing. Keep the content as a direct child of Table; place conditional buttons inside the projected ActionGroup so Angular retains the projection slot.

```html
<good-table title="Workspace records" label="Workspace records"
  [data]="records()" [columns]="columns" [searchable]="true">
  <good-action-group goodTableActions spacing="small">
    <good-button size="small" (click)="addRecord()">Add record</good-button>
    <good-button size="small" variant="outline" (click)="exportRecords()">Export</good-button>
  </good-action-group>
</good-table>
```

Import Table, ActionGroup, and Button in the declaring standalone component; implement the action handlers in the application. `label` supplies the accessible table name. The optional visible title is a native H2 with the shared 18 px heading treatment. Actions also work without a title or integrated search. With no title, integrated search, or projected actions, the header takes no space. An empty conditional action group may still reserve its own space; condition the projected group itself when it should disappear completely.

The action area wraps below the title when space is limited. It remains outside the horizontally scrolling data region, so actions remain reachable while inspecting wide tables on mobile. Integrated search shares the header controls row with the actions and wraps when needed. Use section actions when a command belongs to the surrounding section; use `goodTableActions` when the table owns the command. Cell templates, sorting, selection, pagination, frame appearance, and density keep their existing contracts.

The [Tables homepage](../../homepage/src/app/tables-page.ts) demonstrates Add and Reset with real local data changes. The [agent example](../../ai/examples/table-view.html) includes an Add person handler. Penpot title/action compositions are recorded separately from the eight original variants in [table-variants.json](../../design/table-variants.json).

## Custom empty content

Import `GoodTableEmptyDirective` and supply an `ng-template goodTableEmpty`. Its contents are created only when the current row model is empty and loading is false, in a region named by `label` outside the data scroller. The empty template replaces column headings and data rows; the title, actions, search, and pagination keep their behavior. Without it, `emptyMessage` and the built-in icon remain unchanged. Filtering to zero rows also renders this template; choose copy and actions based on whether the application has records before filtering.

```html
<good-table label="Activity" [data]="entries()" [columns]="columns">
  <ng-template goodTableEmpty>
    <good-empty-state title="No entries yet" description="Start with a note.">
      <good-button (click)="createEntry()">Create entry</good-button>
    </good-empty-state>
  </ng-template>
</good-table>
```

The directive has no inputs or outputs and maps to the owning `good-table` empty region. Loading never instantiates the supplied template. See [Empty State](empty-state.md) and the patient records example.

## Responsive header commands

For commands that should collapse into a menu, project the existing ActionBar in compact appearance:

```html
<good-table title="Records" label="Records" [data]="records()"
  [columns]="columns" [searchable]="true">
  <good-action-bar goodTableActions appearance="compact" ariaLabel="Record actions"
    [groups]="commands" (commandSelected)="runCommand($event)" />
</good-table>
```

```ts
import { GoodActionBarComponent, type GoodActionBarGroup, type GoodActionBarSelection } from '@cloudfrogger/goodui';
readonly commands: readonly GoodActionBarGroup[] = [{ id: 'records', label: 'Records', commands: [
  { id: 'add', label: 'Add record', priority: 'important', variant: 'default' },
  { id: 'export', label: 'Export records' },
  { id: 'refresh', label: 'Refresh records' },
] }];
// Handle { groupId, commandId } in runCommand(event: GoodActionBarSelection).
```

Import `GoodActionBarComponent` alongside Table. The application owns operations and disabled states. The bar measures the table's allocated action width rather than the viewport. Normal commands move into the accessible More dropdown as space shrinks and return when it grows; `important` keeps the primary command visible, while `overflow` always puts a command in More. Visible Buttons and menu items share the same event contract. Existing custom `goodTableActions` content still works and wraps, but cannot automatically become menu items; use structured commands for that behavior. See [Action bar](action-bar.md) and the live Tables chapter.

## Fill the workspace height

```html
<good-main-view layout="fillpadded">
  <good-heading-1>Records</good-heading-1>
  <good-table [fillHeight]="true" frameAppearance="none" label="Workspace records"
    [data]="records()" [columns]="columns" [searchable]="true" [pagination]="pagination">
    <good-action-bar goodTableActions appearance="compact"
      [groups]="commands" (commandSelected)="runCommand($event)" />
  </good-table>
</good-main-view>
```

`fillHeight` is opt-in and accepts a boolean or the static `fillHeight` attribute. Place Table directly in MainView's fill content; AppShell supplies the viewport height and MainView allocates the remaining height after its own heading or toolbar. Outside AppShell, the layout container must provide a bounded height. There is no viewport-height calculation or application CSS in this pattern. Default Tables still grow naturally. For a continuous workspace surface within MainView, use `frameAppearance="none"` to remove the extra outer outline and rounded corners while retaining internal separators; `fillHeight` and frame appearance are independent.

The Table title, integrated search, projected actions, and pagination remain fixed within the frame. The row region owns vertical and horizontal scrolling together, so column headings stay aligned with cells. The entire native `thead` sticks at the top of that region, including grouped column headings. It remains a semantic table; sorting, keyboard focus, column reordering, cell templates, and responsive command overflow use their existing contracts. This is scrolling, not row virtualization; pagination still controls which rows are rendered.

With zero rows, the built-in loading or empty message uses the remaining row area below the column headings. A custom `goodTableEmpty` template fills the same remaining region, replacing the table as before. Custom content can scroll if it is tall. Header controls and pagination stay mounted in both cases. Loading with existing rows retains them and marks the frame busy; it does not render a custom empty template. No extra empty-state height or loading layout is required in application code.

The complete [Table workspace example](../../homepage/src/app/examples/table-workspace/table-workspace-page.html) and its [TypeScript](../../homepage/src/app/examples/table-workspace/table-workspace-page.ts) demonstrate 120 local records, grouped column headings, pagination, search, responsive commands, and explicit loading/default/custom-empty previews. Use View source in its More menu to inspect both files.

When the page heading already names one table, omit its visible `title` and retain `label` for accessibility. Search and compact actions share the table toolbar with 16 px inner padding. MainView owns the page inset (32 px, reduced to 16 px horizontally at viewport widths of 640 px and below) and 24 px title-block-to-table gap; the Table does not add another page gutter.

## Row groups and muted records

Supply `groupBy` to divide loaded records into labeled sections. The callback returns a `GoodTableRowGroup` with a nonempty string `id`, nonempty string `label`, and optional finite `order`. Each ID must use a consistent label and order. Groups sort by `order` (default 0); ties retain first appearance in the supplied data, independently of column sorting. Return `null` for the entire `groupBy` input to restore the original flat table. The callback itself classifies every supplied record.

```ts
import { GoodTableRowGroup } from '@cloudfrogger/goodui';
interface Record { id: string; title: string; archived: boolean; important: boolean; }
readonly groupRecord = (row: Record): GoodTableRowGroup => row.archived
  ? { id: 'archived', label: 'Archived', order: 1 }
  : { id: 'active', label: 'Active', order: 0 };
readonly muteRecord = (row: Record) => row.archived;
readonly emphasizeRecord = (row: Record) => row.important;
```

```html
<good-table label="Records" [data]="records()" [columns]="columns"
  [groupBy]="groupRecord" [mutedRow]="muteRecord" [emphasizeRow]="emphasizeRecord"
  [getRowId]="rowId" selectable [(selectedRowId)]="selectedId" />
```

Client filtering removes unmatched data rows. Sorting preserves group order and sorts records **within each group**. Grouping is applied before client pagination; page size and totals count records, never separator rows. A group crossing a page boundary repeats its heading on the next page. A page or filter with no records has no group heading and uses the existing empty/loading contract.

In manual sorting/filtering and server page/cursor modes, the application owns data retrieval. Only the supplied records are grouped; a heading conveys no global group count, completeness, or facts about unloaded pages. When sorting is manual (including server page/cursor modes), records retain their supplied order within each group. Use explicit group `order` values when group order should be consistent across server responses with different first records.

Each visible section is a native `tbody` labeled by its leading `th scope="rowgroup"`; the separator's `colspan` follows the current visible leaf columns, including responsive visibility and reordering. Group headings do not select records or become keyboard tab stops. Arrow/Home/End navigation follows the rendered data rows and skips headings, including across groups. Existing cell templates receive the original record, not a synthetic grouping record.

`mutedRow` changes inherited row text to `table.muted`. It never changes row opacity, disables interaction, or changes selection or emphasis. An emphasized muted row remains bold; a selected muted row keeps its selected surface and accent marker. Links, Badges, and other explicitly colored cell components retain their semantic colors. The shared muted token remains readable on normal, striped, hover, and selected surfaces in both themes. Group separators reuse existing Table header, border, spacing, and typography tokens; no theme-specific application CSS is needed.

The [patient appointment example](../../homepage/src/app/examples/patient-appointments/patient-appointments-page.html) labels groups “Anstehend” and “Vergangen” as requested by that application. Its clock comparison, next-appointment calculation, `next` Badge cell template, and mock server belong entirely to the example. Its More menu switches grouping, muted history, selected-row emphasis, and client/page/cursor modes; View source shows the complete HTML and TypeScript.

The runtime contract and Penpot verification status are recorded in [table row groups](../../design/table-row-groups-contract.json). Existing Table library IDs remain stable.

## Mobile record cards

Set `mobileLayout="cards"` to render records as semantic lists and label/value pairs only on **mobile viewports up to 640 px wide**, when the Table container is also below 700 px. Desktop viewports keep the native table even in a narrow sidebar or split pane; the table scrolls horizontally within its own frame when needed. The default `scroll` retains the existing table at every width. Only one representation is rendered; sorting, search, groups, pagination, loading, empty templates and row IDs use the same row model. Server modes still describe only supplied records.

```html
<good-table title="Activity" label="Activity records" [data]="rows" [columns]="columns"
  [fillHeight]="true" mobileLayout="cards" paginationAppearance="auto"
  rowActionLabel="Open record" (rowActivated)="openRecord($event)" />
```

Cell templates work in either representation. Cards use visible leaf columns and honor `meta.visibleFrom`. `meta.mobileLabel` overrides a field's plain text label; otherwise a string column header or column ID is used. Supply a label for rich/grouped header definitions. `meta.mobileHidden` removes auxiliary fields from cards only. Optional `meta.mobileRole` accepts `leading`, `primary`, `detail`, or `actions`; use at most one leading field for a compact decorative marker and primary for important text. These are presentation hints, never domain rules. Visible column order still controls reading order; card fields wrap rather than inheriting desktop noWrap.

Sortable fields have labeled sort buttons above the cards. Row drag handles remain a desktop table feature. Muted, emphasized and selected states remain independent; embedded controls retain their own actions. Selection has a separate native button with `aria-pressed` and the existing arrow/Home/End/Enter/Space row navigation. Optional `rowActionLabel` enables a separate opening button in both presentations; `rowActivated` emits the original record and never changes selection. Use meaningful application-specific action labels.

`paginationAppearance` is `default` (unchanged), `compact`, or `auto` (compact below 700 px). Compact pagination keeps the count, page size and previous/current/next controls in one row. Numbered modes show the current page and known total pages. Cursor mode shows the current page and the number of loaded records, without guessing a total.

See the complete [patient record workspace](../../homepage/src/app/examples/patient-records/patient-records-page.html). Its identity, dates, entry kinds, filters and opening behavior remain application-owned.

Keep record-creation actions in `goodTableActions` using `good-action-bar appearance="compact"`, with filters or search projected into its `goodActionBarTools` slot. Reserve MainViewFooter for actions that span the workspace. A filled directory Table should be a direct child of filled MainView, rather than a natural-height Group; see the patient record example.

In mobile cards, the title retains its natural width and actions wrap to the next header line when needed; do not shrink a short heading into a vertical stack beside creation and filter controls.

Table scroll regions establish the containing block for visually hidden absolute labels, including leading card labels and emphasis descriptions. Keep that containing block: otherwise Firefox can count offscreen labels in document overflow, producing blank space below a correctly bounded workspace. Browser verification must compare document scroll height against the viewport, not only MainView/Table dimensions. In a GoodUI checkout, run `npm --prefix homepage run test:browser` after building the homepage; it covers Firefox and Chromium in both themes and verifies native tables on narrow desktop layouts and cards at the 640 px viewport boundary.

Install the browser binaries once with `npx playwright install chromium firefox` from the `homepage/` directory. CI installs the browser system dependencies and runs the same regression after its homepage build. The check includes a short viewport and verifies that scrolling stays inside the record region.

Use [Thumbnail](thumbnail.md) for compact supplied images in cells and mobile cards. Set the image column's mobileRole to leading and the title column to primary; the intrinsic 64/96 px thumbnail width is preserved. Interactive thumbnails use native buttons and emit application-owned activation independently from Table row selection.

In selectable mobile cards, the selection control sits below the full-width record content. This keeps leading thumbnails and adjacent text readable instead of allowing the control to compress the metadata column.
