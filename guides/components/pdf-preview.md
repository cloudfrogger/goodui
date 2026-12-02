# PDF preview

`good-pdf-preview` fills the available height of a bounded parent and shows all PDF pages in one continuous scroll area by default. Optional `layout="full"` removes the outer frame and document padding for edge-to-edge reading. It renders nearby pages and selectable text on demand and releases distant canvases while preserving page positions. The toolbar provides page navigation, zoom (50–300% of fitted width), rotation, download, and the existing GoodUI Switch labeled Single page. Turn it on for the previous one-page-at-a-time view.

```html
<good-main-view layout="fill" padding="none">
  <good-pdf-preview [source]="pdfUrl" title="Quarterly report"
    layout="full" [(singlePage)]="singlePage" />
</good-main-view>
```

Set `singlePage = false` in the application for continuous reading; `true` shows one page. `singlePage` / `singlePageChange` are a two-way model. Applications can also supply `[singlePage]="true"` initially or control the mode without the toolbar. Hiding the toolbar does not change the selected reading mode.

`frameAppearance="none"` removes the outer border and corner radius. It preserves the toolbar divider, page spacing, paper surfaces, and document scrolling. The default `frameAppearance="default"` retains the GoodUI frame. Frame appearance, reading mode, and sizing are independent in the default layout.

## Full-width reading

Set `layout="full"` to remove the viewer's outer border, corner radius, document viewport padding, and paper shadows. At 100% zoom, pages fit the entire document viewport's usable width, including on mobile. No space is reserved for an absent scrollbar; a native visible scrollbar still uses its normal width. The default `layout="default"` preserves the existing frame and responsive padding.

Full layout takes precedence over `frameAppearance`. It keeps toolbar control spacing, the toolbar divider, page separation, navigation, text selection, and continuous or single-page reading. Changing layout refits the current PDF without reloading it. It does not enter browser fullscreen, change parent padding, or remove whitespace printed inside the PDF. For an edge-to-edge workspace, pair it with `good-main-view layout="fill" padding="none"` as shown above; in a modal or split pane, choose the parent's existing padding option too.

The public type is `GoodPdfLayout = 'default' | 'full'`. Do not add application CSS or negative margins to remove the viewer's inset. The [PDF reader example](../../homepage/src/app/examples/pdf-reader/pdf-reader-page.html) starts in Full view and has a live Switch to compare both layouts.

## Height and scrolling

The default `height="100%"` fills the available client area supplied by MainView or another bounded parent, including the toolbar. `height` is the maximum height of the **entire viewer**, rather than just the viewport. Explicit values such as `height="640px"` or `height="min(70vh, 800px)"` cap the viewer. The document viewport takes the remaining height below the toolbar and owns both vertical and horizontal scrolling. No application viewport calculations are required.

For a scrolling `layout="page"` document, an unbounded Group, or another content-driven container, provide an explicit height cap. Choose MainView `fill` for the entire area without its inset, or default `fillpadded` to retain responsive page spacing. Child component padding is independent of MainView padding.

## Source and controls

```ts
import { GoodPdfPreviewComponent } from '@cloudfrogger/goodui';

// Add GoodPdfPreviewComponent to your standalone component's imports.
readonly pdfUrl = '/api/reports/quarterly.pdf';
```

```html
<good-pdf-preview [source]="pdfUrl" title="Quarterly report"
  downloadName="quarterly-report.pdf"
  (loaded)="onPdfLoaded($event)" (loadError)="onPdfError($event)" />
```

`source` accepts a URL, `File`, `ArrayBuffer`, `Uint8Array`, or `null`. A URL must be same-origin or CORS-enabled. Changing it cancels the old load, resets to page 1, and releases the old PDF document. The viewer only loads PDF.js when a source is provided. `pageNumber` and `zoom` are two-way models; `goToPage`, `setZoom`, `rotate`, and `download` are also public methods. `(pageChange)` emits when navigation or continuous scrolling changes the current page; `(loaded)` supplies the total page count; `(loadError)` supplies a readable error message.

The component previews pages and selectable text. It does not edit PDF forms or expose an annotation toolbar; password-protected files report an error.

| Input | Default | Purpose |
| --- | --- | --- |
| `source` | `null` | URL, file, or PDF bytes |
| `title` | `PDF preview` | Toolbar title and accessible document name |
| `height` | `100%` | Maximum height of the whole viewer, including toolbar |
| `layout` | `default` | `full` removes outer frame, viewport padding and paper shadows; preserves toolbar and reading behavior |
| `frameAppearance` | `default` | `default` frame or `none` for no outer border/radius |
| `singlePage` / `singlePageChange` | `false` | Two-way reading mode; true shows one page, false shows continuous pages |
| `showToolbar` | `true` | Show reader controls |
| `allowDownload` | `true` | Show the download button |
| `downloadName` | `document.pdf` | Name for the downloaded PDF |
| `workerUrl` | empty | URL of a separately hosted PDF.js worker for strict CSP sites |

By default, the library lazily loads a bundled PDF.js worker and creates a `blob:` worker URL. Sites with `worker-src 'self'` should host the worker from the **same installed `pdfjs-dist` version** and set `workerUrl`, for example `workerUrl="/pdf.worker.min.mjs"`. In an Angular app, copy `node_modules/pdfjs-dist/build/pdf.worker.min.mjs` into an asset path during its build and serve it under that URL. The GoodUI homepage does this in `homepage/scripts/copy-pdf-worker.mjs`, so its deployed CSP remains `script-src 'self'`. Consumers installing the package normally receive `pdfjs-dist` as a dependency; the local symlinked homepage also declares it directly for development.

## Navigation and rendering

In continuous mode, page buttons and `goToPage()` scroll to the requested page; the page model/count follows the reading position. Native PageUp/PageDown scroll the viewport without skipping the unread part of a zoomed page. In single-page mode, PageUp/PageDown select the adjacent page while the viewport has focus. Toolbar inputs keep their native keyboard behavior.

Zoom fits each page to the available viewport width before applying its factor. Rotation respects each page's intrinsic PDF rotation. Mixed page sizes are measured when encountered; unloaded placeholders initially use the first page's proportions. Near-viewport pages preload, while far-away canvas/text layers are released. The current page remains available for navigation. Source changes cancel the previous document and rendering; caller-owned bytes are copied before PDF.js can transfer them. A render error is local to that page; a document load error uses the viewer's error state.

## Migration

Default reading changes from single-page to continuous. Set `[singlePage]="true"` to retain the previous mode. The previous fixed `min(70vh, 800px)` viewport height becomes full-parent sizing; explicitly set that value if needed, noting that the cap now includes the toolbar. Existing source, zoom, rotation, download, and page model APIs remain available.

## Design mapping

The Penpot library publishes `goodui.pdf-preview` on `25 PDF Preview`. It maps directly to `good-pdf-preview`; the original library and main-instance IDs are preserved in [the PDF contract](../../design/pdf-preview-contract.json). The single-page, continuous-frameless, mobile, and full-layout compositions map to the same selector. `goodui.pdf-page` is an internal part owned by that selector, not a public component to import. The displayed loaded page is a design specimen; loading, empty, error, pagination, zoom, rotation, download, and file contents are runtime states or data. The toolbar contains linked GoodUI Button instances; the frame and viewport use existing surface, border, spacing, text, and radius tokens. The component owns its toolbar, frame, page fitting, overflow, and responsive wrapping. Applications do not need custom layout for the reader.

The toolbar's six Lucide instances have 14 px outer bounds **and** 14 px scaled internal paths. Their strokes bind to `button.ghost.foreground` in both themes. When replacing one of these icons in Penpot, check the child paths after `swapComponent()`; Penpot may keep the replacement's original 24 px path geometry even when the instance frame remains 14 px.

See the [PDF reader example](../../homepage/src/app/examples/pdf-reader/pdf-reader-page.html) for four local documents and its displayed Angular source.
