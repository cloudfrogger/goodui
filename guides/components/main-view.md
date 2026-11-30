# MainView

`good-main-view` provides the page container below the topbar. Its default `layout="fillpadded"` gives one workspace the remaining height with a responsive inset. `layout="fill"` uses the entire content area without MainView padding. Choose `layout="page"` explicitly for scrolling documents, forms, and content that grows naturally.

## Choose height, padding, and scrolling

| Layout | MainView padding with `padding="auto"` | Height and scrolling |
| --- | --- | --- |
| `fillpadded` (default) | 32 px; 16 px horizontally at viewport widths of 640 px and below | Bounded height; the primary workspace scrolls internally |
| `fill` | None on desktop or mobile | Bounded height; the primary workspace scrolls internally |
| `page` | The same responsive inset as `fillpadded` | Grows with content; the page scrolls |

The exported `GoodMainViewLayout` type accepts all three values. `GoodMainViewPadding` accepts `auto` (default) and `none`. `padding="none"` explicitly removes MainView's padding in any layout, without changing its height or scroll owner. It does not remove the internal padding of child components. `layout="fill" padding="none"` is supported; `fill` alone already selects that geometry.

```html
<good-main-view layout="fill" padding="none">
  <good-calendar [fillHeight]="true" />
</good-main-view>
```

Table and Calendar need their own `[fillHeight]="true"` input to fill the height allocated by MainView. Put one primary workspace directly inside a filled MainView, or let an intermediate component own bounded height and scrolling. See the [interactive layout example](../../homepage/src/app/examples/main-view-layout/main-view-layout-page.html), its complete source, and [Table's version check](table.md#check-the-installed-version) if an installed package does not expose `fillHeight`.

## Migration

Change existing `layout="fill"` calls to `layout="fillpadded"` to preserve their former inset. Add `layout="page"` to scrolling pages that previously omitted the layout. Omitting it now selects a bounded padded workspace. Public selectors and projection slots remain unchanged. See [the spacing migration](../migrations/main-view-spacing.md).

## Scrolling page

```html
<good-main-view layout="page">
  <good-heading-1>Dashboard</good-heading-1>
  <good-summary>Overview of your workspace.</good-summary>
  <app-dashboard-content />
</good-main-view>
```

Import `GoodMainViewComponent`, `GoodHeading1Component`, and `GoodSummaryComponent` in the standalone component declaring this template. Headings and summaries are content components; MainView has no `title`, `description`, `eyebrow`, or `eyebrowAppearance` input. Use bindings inside projected text for dynamic page titles:

```html
<good-main-view layout="page">
  <good-eyebrow appearance="mono">Workspace</good-eyebrow>
  <good-heading-1>{{ projectName() }}</good-heading-1>
  <good-summary>{{ projectSummary() }}</good-summary>
  <good-section spacing="content">
    <good-heading-2>Recent activity</good-heading-2>
    <!-- page content -->
  </good-section>
</good-main-view>
```

For conditional heading content, use a single HeadingGroup inside the conditional block, or separate conditionals for Heading and Summary so Angular can project each root into its slot.

Only direct Heading 1, Summary, Eyebrow, and HeadingGroup children enter the page header. Other direct heading styles remain in the page content. Headings nested in Sections, forms, or Cards remain in the content. MainView preserves HeadingGroup's inner spacing and renders no empty header when none is supplied. An optional direct `good-heading-group` can supply the complete heading composition instead. Project page actions with `[good-main-view-actions]` as before.

MainView accepts `layout`, `padding`, `headingDensity`, `mobileFullWidth`, `compactActions`, `subnavItems`, `subnavActions`, and `subnavLabel`. Pass the subnav records and actions through these inputs. In page mode, the content area grows with its children. Filled modes allocate the remaining height to one primary workspace. MainView does not impose a card structure. Page layouts containing direct Sections share their centered 1024 px width with the header; free pages retain full content width.

For a fixed strip above a height-filling workspace, set `layout="fillpadded"` and mark the strip with `goodMainViewToolbar`. MainView keeps the strip outside the flexible workspace; the child below fills the remaining height and owns its scrolling. [ActionBar](action-bar.md) is a ready-made strip.

```html
<good-main-view layout="fillpadded">
  <good-heading-1>Schedule</good-heading-1>
  <good-summary>Upcoming work.</good-summary>
  <good-calendar [fillHeight]="true" />
</good-main-view>
```

`page` and `fillpadded` share the same responsive inset: 32 px on every side, with 16 px horizontal padding at viewport widths of 640 px and below. Their heading and content containers begin on the same line, with 24 px between the complete heading block and content. Heading 1 uses 26 px / 600 / 32 px; Summary uses muted 14 px / 400 text 8 px below it. `fill` removes that inset; `padding="none"` can also remove it explicitly in other layouts. Penpot `goodui.main-view.fillpadded-heading` and `.fillpadded-heading-mobile` preserve this inset; the original fill-heading specimens now illustrate zero MainView padding. Heading and Summary remain projected content. See [Typography](typography.md) and [the spacing migration](../migrations/main-view-spacing.md).

The [Settings example](../../homepage/src/app/examples/settings/settings-page.html) composes the page heading and `[good-main-view-actions]` with `good-section layout="settings"`. Section headers own their local actions; MainView owns Edit, Cancel, and Save. Tables use `frameAppearance="none"` to avoid nested frames. Application data and draft state stay in the example.

At 640 px viewport width and below, padded MainView layouts reduce horizontal padding to 16 px and places page actions after the heading and description in a full-width row. ActionGroup can wrap its controls without squeezing the page heading into a narrow column.

Project an optional direct child with `goodMainViewLeading` to place an Avatar or other compact record marker alongside the heading. The identity row retains its reading order on mobile while actions move below it. The slot has no directive import; its content owns accessible naming (an Avatar next to the same visible name should be decorative). Do not put navigation actions into the identity marker.

For a record workspace, put `<good-table [fillHeight]="true" ... />` directly in `good-main-view layout="fillpadded"`. Table keeps its title/search/actions and pagination outside the row scroller and sticks its column headings, including grouped headers. Loading and empty templates consume the remaining row area. See [Table](table.md#fill-the-workspace-height) and the complete Table workspace example.

## Mobile record workspaces

Set `[mobileFullWidth]="true"` to extend only the workspace content to the mobile edges at viewport widths of 640 px and below. The heading and footer retain a 16 px inset. Desktop spacing is unchanged. This works with filled Tabs containing a filled Table; do not add application padding or another scroll wrapper. `[compactActions]="true"` keeps a small action menu beside the identity on mobile, instead of moving actions onto another row. Use it for compact controls, not long button groups.

Project a back link with `goodMainViewBack`. Project the primary action with `goodMainViewFooter`; in filled layouts it stays outside the workspace scroller, respects the bottom safe area and makes its button full width on mobile. In page layout it follows content naturally. Both slots are optional attributes, requiring no directive import. MainView never infers the route, action or identity data.

```html
<good-main-view layout="fillpadded" [mobileFullWidth]="true" [compactActions]="true">
  <good-link goodMainViewBack route="/records">All records</good-link>
  <good-heading-1>Example record</good-heading-1>
  <good-tabs [fillHeight]="true" appearance="underline">
    <good-tab value="activity" label="Activity">
      <good-table label="Activity" [data]="rows" [columns]="columns"
        [fillHeight]="true" mobileLayout="cards" paginationAppearance="auto" />
    </good-tab>
  </good-tabs>
  <good-action-group goodMainViewFooter><good-button (click)="save()">Save changes</good-button></good-action-group>
</good-main-view>
```

Import each projected GoodUI component. Put only short identity text in the heading; use Expandable for secondary details and Dropdown for actions. Long technical IDs belong in details, not the identity heading. The patient record example demonstrates compact identity actions and filled content in both themes and viewport sizes. Its New entry command belongs to the Table header through compact ActionBar; reserve MainViewFooter for actions that span the whole workspace.

When an Expandable occupies the toolbar above a filled workspace, use its optional `bodyMaxHeight="25dvh"` for long details. The expanded labeled region then remains scrollable by keyboard without displacing the primary footer on short screens.

## Compact identity heading

Use `headingDensity="compact"` for a record workspace where content has priority. The return action supplied through `goodMainViewBack` joins the identity row, and the gap before content uses space.2 instead of the default heading gap. Keep a semantic Heading 1; its font size and full readable text remain unchanged. The default density preserves existing layouts. Omit redundant summaries and decorative large avatars when space is limited. Keep full record information and editing in an existing Details tab rather than duplicating it in a disclosure above the tabs.

```html
<good-main-view layout="fillpadded" [mobileFullWidth]="true" headingDensity="compact">
  <good-button goodMainViewBack [icon]="backIcon" [iconOnly]="true"
    ariaLabel="All records" size="small" variant="ghost" (click)="back()" />
  <good-heading-1>{{ recordName }}</good-heading-1>
  <good-tabs [fillHeight]="true" appearance="underline">
    <!-- Working activity and details panels. Put an activity count in its tab badge. -->
  </good-tabs>
</good-main-view>
```
