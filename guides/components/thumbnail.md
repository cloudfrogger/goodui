# Thumbnail

`good-thumbnail` displays a supplied image in a 64 or 96 px square. It fits the complete image without cropping or stretching, provides loading, unavailable and load-error placeholders, and optionally emits application-owned activation. Use it in Table cell templates, mobile card leading fields, lists, and compact record summaries.

```html
<good-thumbnail [src]="imageUrl" alt="Landscape sample" />
<good-thumbnail [src]="imageUrl" alt="Portrait sample" size="96" />
```

Import `GoodThumbnailComponent` from `@cloudfrogger/goodui`. `GoodThumbnailSize` is `64 | 96`; both `[size]="96"` and `size="96"` work. The default is 64 px. The fixed outer square includes its border and small inset; `object-fit: contain` keeps the supplied image's proportions and every edge visible. Wide and tall images are letterboxed. The component never substitutes `cover`, crops printed margins, or stretches the source.

## Loading and fallback states

A nonempty `src` starts in loading state until the native image load succeeds or fails. Missing, empty or whitespace-only sources show unavailable without requesting the current page. Changing `src` resets the visible state for the new source; late events from a replaced image cannot overwrite it.

Set `[loading]="true"` while the application is obtaining thumbnail metadata or a URL. This takes precedence over the image state. When it becomes false, the component shows the known image result or unavailable state. This is independent of activation and does not fetch metadata itself.

The placeholders use distinct Lucide icons and accessible state descriptions. Loading animation respects reduced motion. `loadingLabel`, `unavailableLabel` and `errorLabel` customize the descriptions and native hover titles for localization. Error describes an image that could not load; unavailable means no image source was supplied. The read-only `state()` signal exposes `GoodThumbnailState`: `loading`, `unavailable`, `loaded`, or `error`.

## Alternative text and activation

`alt` is required. Describe informative images; use `alt=""` only for decorative images with equivalent nearby text. Static decorative placeholders stay out of the accessibility tree. Thumbnails are static by default and do not enter the Tab order.

```html
<good-thumbnail [src]="row.thumbnailUrl" [alt]="row.title" [loading]="row.thumbnailPending"
  [interactive]="true" [ariaLabel]="'Select image for ' + row.title"
  (activated)="selectRecord(row)" />
```

`interactive` renders a native `type="button"` control. Click, Enter and Space emit one `(activated)` event; they never submit a surrounding form. Its accessible name uses `ariaLabel`, then `alt`, with an Activate thumbnail fallback for an otherwise unnamed action. Supply an application-specific label when the image is decorative or the action needs context. Placeholder state becomes the button's accessible description; the nested image does not repeat the button's name. `disabled` disables only an interactive thumbnail.

Activation is independent of image availability: an enabled placeholder may still activate its record. The event has no payload; close over application data in the handler. The component opens no dialog, viewer, URL, file picker or download. The application decides whether selection, navigation, a preview, or another action is appropriate.

## Tables and mobile cards

```html
<good-table label="Image records" [data]="rows" [columns]="columns" mobileLayout="cards">
  <ng-template goodTableCell="thumbnail" let-row>
    <good-thumbnail [src]="row.thumbnailUrl" [alt]="row.title" size="64"
      [interactive]="true" (activated)="selectRecord(row)" />
  </ng-template>
</good-table>
```

Give the thumbnail column a stable `id: 'thumbnail'` and `meta: { mobileRole: 'leading' }`; mark the name/title column as `primary`. The leading column uses the thumbnail's intrinsic width. The same cell template works in desktop tables and mobile cards. Native buttons retain their own action instead of selecting the Table row. A static image remains normal cell content. See the [complete working example](../../homepage/src/app/examples/thumbnails/thumbnails-page.html) and its TypeScript source, plus the compiled [agent example](../../ai/examples/thumbnail.ts).

Pass a real image URL, data URL or caller-owned object URL. Obtain authenticated or signed thumbnail URLs through the application; object URL creation and revocation also belong to the caller. Thumbnail does not download original documents, render PDF pages, generate images, or assume a thumbnail API exists. Use `good-image-input` for editing/upload and `good-image-preview` or `good-pdf-preview` only when the application explicitly chooses to open a preview.

| Input/output | Default | Purpose |
| --- | --- | --- |
| `src` | `null` | Supplied image URL; missing means unavailable |
| `alt` | required | Image alternative; empty for decorative images only |
| `size` | `64` | 64 or 96 px outer square |
| `loading` | `false` | Application-owned loading state |
| `interactive` | `false` | Opt into a native activation button |
| `disabled` | `false` | Disable interactive activation |
| `ariaLabel` | empty | Action name override; falls back to alt |
| `loadingLabel` | `Loading thumbnail` | Loading description/title |
| `unavailableLabel` | `Thumbnail unavailable` | Missing-source description/title |
| `errorLabel` | `Thumbnail failed to load` | Load-failure description/title |
| `(activated)` | — | Application callback, no payload |

## Design mapping

Penpot page `13 Images` publishes the 64 and 96 px loaded/loading/unavailable/error specimens. All map to `good-thumbnail`; actual content and image state come from runtime data. Static versus native-button interaction, disabled behavior and keyboard focus are runtime options. Shared colors, compact radius, inset, and thumbnail size/disabled-opacity tokens work in both themes. IDs and exact semantics are in [thumbnail-contract.json](../../design/thumbnail-contract.json).
