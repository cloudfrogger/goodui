# MainView layouts, spacing, and compact page typography

MainView defaults to `layout="fillpadded"`: a bounded workspace with 32 px padding on every side, reduced to 16 px horizontally at viewport widths of 640 px and below. `layout="fill"` uses the entire available area without MainView padding. `layout="page"` keeps the same responsive inset but grows with content and lets the page scroll.

- Replace previous padded `layout="fill"` calls with `layout="fillpadded"` to retain their appearance.
- Set `layout="page"` explicitly on scrolling pages and forms that previously omitted the layout.
- Use `layout="fill" padding="none"` for a workspace flush with MainView's edges. `fill` alone has the same padding behavior.
- `padding="auto"` follows the layout; `padding="none"` removes MainView padding without changing the selected height or scroll owner.

Selector names, projection slots, heading semantics, and child `fillHeight` inputs remain stable. The defaults and meaning of `fill` deliberately change. See the [MainView guide](../components/main-view.md) and the homepage Layout chapter for a comparison and working examples.

Remove application padding, negative margins, viewport-height calculations, or title offsets that compensated for the former 20/30 px desktop and 24 px mobile geometry. Put a filled Table directly in MainView with `[fillHeight]="true"`; use `frameAppearance="none"` when the table surface should have no extra outer outline. The toolbar retains its own 16 px inner padding. The title block and table container align at the page inset; controls are inset within that table container.

H1 is 26 px / 600 / 32 px. The lower heading sizes are 24/22/20/18/16/14 px at weight 600. Summary is muted 14 px / 400 text with a 21 px line height. HeadingGroup uses 8 px between title and Summary; MainView uses a separate 24 px gap after the whole title block. Shared tokens define these values in both Penpot and Angular.

A page title can name a single table. In that case omit Table's optional `title`, keep its accessible `label`, and project compact actions through `goodTableActions`. Use a visible table title when the page contains separately named data sets. Do not recreate these defaults with example-specific CSS.

Verify content height, wrapping, table scrolling, and primary actions in a narrow viewport after adopting the new inset. `page` and `fillpadded` share the padded alignment system; `fill` is explicitly flush.
