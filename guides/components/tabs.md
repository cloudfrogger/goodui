# Tabs

`good-tabs` displays a horizontal row of tabs and one content panel at a time. Put each panel in a `good-tab`. Give every tab a stable `value` and a visible `label`. Optional `fillHeight` supports bounded workspaces, and `appearance="underline"` provides a quiet navigation strip. Choose `layout="fill"`, `"fillpadded"`, or `"page"` independently per panel for edge-to-edge workspaces, inset workspaces, or natural-height content. Project section controls through the optional `goodTabsActions` slot.

By default (`layout="fill"`), the active panel has no frame or inner padding. Place a `good-table`, `good-card`, or other complete component directly inside it; that component keeps its own surface and spacing. A quiet rule below the content marks the end of the tab set. The tab heading retains its selected underline and the rule below the tab row.

When a panel contains several direct children, it gives them a 12 px vertical gap. Their order stays the same when you exchange a Paragraph for a RadioGroup, form control, or Table; avoid margins on individual children.

```html
<good-tabs ariaLabel="Account sections">
  <good-tab value="profile" label="Profile">Profile details</good-tab>
  <good-tab value="preferences" label="Preferences">Preference controls</good-tab>
</good-tabs>
```

The first enabled tab opens by default. Mark a different tab with `[selected]="true"` to choose its initial panel. The annotation only supplies the initial fallback; a bound `activeId` takes precedence and can switch tabs later.

```ts
import { signal } from '@angular/core';
import { type GoodTabActivation } from '@cloudfrogger/goodui';

readonly activeId = signal<string | null>(null);

openSettings(): void { this.activeId.set('settings'); }
onTabActivated(event: GoodTabActivation): void {
  console.log(event.id, event.previousId, event.source);
}
```

```html
<good-tabs ariaLabel="Workspace sections" [(activeId)]="activeId"
  (tabActivated)="onTabActivated($event)">
  <good-tab value="overview" label="Overview">Overview content</good-tab>
  <good-tab value="activity" label="Activity" [selected]="true"
    [icon]="bellIcon" [badge]="3">Recent updates</good-tab>
  <good-tab value="settings" label="Settings" badge="New">Settings content</good-tab>
</good-tabs>
```

Set `icon` to a Lucide icon data object. `badge` accepts text or a number; `badgeColor` uses the GoodUI Badge color choices and defaults to `primary`. The badge appears after the label. Set `disabled` on a panel to make it unavailable. The selected tab uses the GoodUI selected surface, accent text, and underline; hover uses the same accent family.

`tabActivated` fires for pointer and keyboard activation, including activation of the already selected tab. It reports `{ id, previousId, source }`, with `source` equal to `pointer` or `keyboard`. A programmatic `activeId` change updates the displayed panel and the `activeIdChange` model binding, without reporting a user activation.

When the tab row is wider than its container, side arrows appear and scroll only the row. Users can also drag the row with a mouse or swipe it with a finger. Dragging does not activate the tab under the pointer; a click still does. Selecting a tab keeps its header visible. Arrow Left and Arrow Right select adjacent enabled tabs; Home and End select the first and last. The tablist and panels expose their roles and ARIA relationships. Use `ariaLabel` to describe the set when no visible heading labels it.

Penpot page `29 Tabs` publishes `goodui.tabs.default`, `.icons-badges`, `.overflow`, and `goodui.tab`. Their IDs and runtime mapping are in [tabs-contract.json](../../design/tabs-contract.json). The states are illustrative; labels, icon data, badges, panel content, and overflow depend on runtime data and available width.

## Filled workspaces

`[fillHeight]="true"` gives Tabs the bounded height from MainView. Its header stays outside the active panel, which allocates its remaining height to a filled Table or another workspace. Hidden panels remain hidden and preserve their state. The default remains natural document height. Use `appearance="underline"` for a quiet navigation strip with no filled active-tab surface; `default` preserves the existing style. Both appearances retain keyboard navigation, swiping, overflow arrows and ARIA relationships. Do not compose section navigation from separate stateful Buttons.

Filled panels containing natural-height details scroll when their content exceeds the available height. A filled Table still owns its row scroller; short headers do not add another scrolling page. Put an activity count in its tab's `badge` when that avoids repeating the active section title in a Table header.

## Panel layouts

Set `layout` on each `good-tab`, independently of the tab set's `fillHeight`. The exported `GoodTabLayout` type accepts the same names as MainView:

| Layout | Spacing and flow | Use for |
| --- | --- | --- |
| `fill` (default) | No panel padding; a filled child takes the remaining height | Tables, calendars, viewers with their own spacing |
| `fillpadded` | 16 px inset on every side; a filled child takes the remaining height | Controls above a table or another bounded workspace |
| `page` | 16 px inset; children keep their natural height and the panel scrolls when bounded | Details, forms, and document content |

Panel insets use the shared `space.4` token in both themes and on desktop and mobile. They are intentionally more compact than MainView's outer desktop inset. Do not add application CSS or an extra Card just to create panel spacing. Avoid stacking padded containers when the child already supplies the desired inset.

```html
<good-tabs [fillHeight]="true" appearance="underline" ariaLabel="Record sections">
  <good-tab value="activity" label="Activity" layout="fill">
    <good-table label="Activity" [data]="entries" [columns]="columns" [fillHeight]="true" />
  </good-tab>
  <good-tab value="documents" label="Documents" layout="fillpadded">
    <good-input label="Attach documents" [showLabel]="true" type="file" />
    <good-table label="Documents" [data]="documents" [columns]="documentColumns" [fillHeight]="true" />
  </good-tab>
  <good-tab value="details" label="Details" layout="page">
    <good-paragraph>Natural-height details and form controls go here.</good-paragraph>
  </good-tab>
</good-tabs>
```

Without `fillHeight`, all modes grow with their content. With `fillHeight`, keep a bounded ancestor such as MainView. In fill modes a child opts into the remaining space with its own `fillHeight`; other controls retain their height. In page mode, leave child `fillHeight` off so the panel owns scrolling. Switching tabs or changing layout preserves projected controls and their state. Existing applications need no migration: the default remains `fill`.

The compiled agent example is [tab-layout.ts](../../ai/examples/tab-layout.ts) with its [template](../../ai/examples/tab-layout.html). The [patient records example](../../homepage/src/app/examples/patient-records/patient-records-page.html) demonstrates all three modes without application layout CSS.

## Actions in the tab row

Project existing controls directly into `good-tabs` with the `goodTabsActions` attribute. This is a projection slot, not a component or directive to import. It sits on the right, outside the tablist and its horizontal scroller. Use `good-action-group` when several controls share the slot. Import the Button, Dropdown, Switch, and ActionGroup components you use.

```html
<good-tabs ariaLabel="Workspace sections" [(activeId)]="activeTab">
  <good-action-group goodTabsActions spacing="small" ariaLabel="Section controls">
    @if (activeTab() === 'settings') {
      <good-switch label="Alerts" [showLabel]="true" size="small" [(checked)]="alerts" />
    } @else {
      <good-button size="small" (click)="refresh()">Refresh</good-button>
    }
    <good-dropdown ariaLabel="Section actions" [items]="actions()" (itemSelected)="runAction($event)" />
  </good-action-group>
  <good-tab value="overview" label="Overview">Overview content</good-tab>
  <good-tab value="settings" label="Settings">Settings content</good-tab>
</good-tabs>
```

The application owns the active-tab actions, state, permissions, and handlers. Tabs does not infer actions from a panel or change selection when a control is used. Controls keep their native keyboard behavior and remain outside the tablist's arrow-key handling and drag gestures. Dropdown panels are not clipped by the tab scroller.

On mobile, compact actions remain on the right while only the tabs scroll. The header reserves room for readable tab labels. Larger action groups wrap below the tab row when needed and remain reachable. Prefer a named icon-only Dropdown for many actions; supply `ariaLabel` and retain normal control hit areas. The slot does not automatically hide actions in a menu. If a section has no actions, conditionally remove the whole projected action group. With no projected actions, there is no action gap, inset, or additional header row. The slot works with either appearance and with filled or natural-height Tabs.

The Tabs homepage demonstrates working Button, Dropdown and Switch controls, active-tab-specific menu items, and mobile overflow. The compiled [tab layout example](../../ai/examples/tab-layout.html) also uses the slot.
