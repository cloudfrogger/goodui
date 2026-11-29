# QR code

`good-qr-code` displays text as a locally generated SVG QR code. Use it to hand a link, pairing value, or other application-owned text to another device. Start with only the content:

```html
<good-qr-code value="https://example.com/scan" />
```

```ts
import { GoodQrCodeComponent } from '@cloudfrogger/goodui';
// Add GoodQrCodeComponent to a standalone component's imports.
```

Defaults are 192 px, error correction M, a four-module quiet zone, and opaque black modules on white. With the default appearance, symbol colors stay the same in Light and Dark Mode. The frame is the symbol itself, with no additional decorative border or rounded modules. Its width shrinks to fit a narrow parent and its aspect ratio stays square.

## Transparent app surfaces and circular data modules

```html
<good-qr-code [value]="shareUrl" appearance="auto"
  [transparent]="true" moduleShape="circle" />
```

`transparent` removes the SVG paper rectangle. Empty cells and the four-module quiet zone have real transparency, allowing the underlying app surface to show through; no opaque tile is added. Normal appearance uses foreground, inverse uses background for modules, and `auto` follows GoodUI Dark Mode. Colors are checked for opaque hex syntax only; the component cannot validate the surface behind a transparent SVG. Use a plain, contrasting surface and keep content out of the quiet zone. [DENSO describes the required clear margin](https://www.qrcode.com/en/howto/code.html/index.html).

`moduleShape="circle"` draws circular data points at 90% of a module's width, with smooth SVG curves. All function patterns retain their square geometry, including finder, separator, timing, alignment, format and version patterns. It composes with transparency, inverse/auto appearance and the center icon. The default remains `square`. This changes module artwork; it does not crop the symbol into an outer circle or generate an app-specific proprietary code.

## Large symbols with extensive content

The homepage includes a **960 px** preferred-size symbol containing **2,183 UTF-8 bytes** of JSON: a self-contained example inventory manifest with twelve fictional items. It uses correction M, automatic theme polarity and transparency. Its complete payload and template are shown through CodeBlock. A local link opens the full-resolution 960 px SVG, which has a white paper background for standalone use. The transparent inline preview remains integrated with the app surface. The encoder selects version 39 (173 modules per side), plus the four-module quiet zone; no remote lookup is required to recover the example data.

```html
<good-qr-code [value]="largePayload" [size]="960" errorCorrection="M"
  appearance="auto" [transparent]="true"
  ariaLabel="Sample inventory manifest" />
```

The preferred size still shrinks to the available width. At 960 px this example has about 5.3 CSS pixels per module including its margin; a narrow mobile preview is much denser and may not decode. Treat that thumbnail as a layout preview and use the full-size SVG or a large display for reading. Display or print dense content large enough for the actual reader, and verify the final size. Correction M provides more payload capacity than H. Keep structured payload construction in application code. For maximum geometric clarity the dense example uses square modules; try circle styling separately with the intended readers.

## Brand colors

```html
<good-qr-code [value]="shareUrl" foreground="#008577"
  [transparent]="true" moduleShape="circle" />
```

`foreground` and `background` accept any opaque #RGB or #RRGGBB, including bright colors. Default appearance keeps the chosen module color in both themes. Transparent output omits paper; it does not change foreground. Use GoodUI ColorPicker to let people choose colors, as shown on the homepage. Contrast and polarity do not block rendering; verify the code against its actual surface and target readers.

## Inverse appearance and automatic Dark Mode

Use `appearance="inverse"` for light modules on a dark background, or `appearance="auto"` to select that treatment only in GoodUI Dark Mode. Both swap `foreground` and `background`; use `appearance="default"` to keep your exact brand color in both themes. `auto` follows GoodUI's `data-theme="dark"` ancestor and remains normal without that theme state. The default `appearance="default"` is unchanged. The SVG quiet zone changes with the paper color; no CSS filter is applied to the icon.

```html
<good-qr-code [value]="shareUrl" appearance="inverse" />
<good-qr-code [value]="shareUrl" appearance="auto" />
```

## A custom SVG icon in the center

```html
<good-qr-code [value]="shareUrl" appearance="auto"
  iconSrc="/assets/mark.svg" [iconScale]="0.18"
  ariaLabel="Scan to open the shared resource"
  (iconError)="iconMessage = $event" />
```

`iconSrc` accepts an SVG/image asset URL or an image data URL. Supply the URL of a trusted application asset, not raw SVG markup. The native SVG `image` preserves the asset's aspect ratio and colors; GoodUI does not insert SVG markup into HTML or bypass Angular sanitization. The browser loads an asset URL as an image. A data URL keeps the icon self-contained; icon-specific network requests never contain the QR payload.

When an icon is enabled, `effectiveErrorCorrection()` is H regardless of the requested level, and the minimum symbol version is 3. `iconScale` reserves approximately 18% of the data square's width by default, normalized to 0.08–0.20 and rounded to an odd module count. A half-module inset keeps the image inside that region. The reserved area affects only data modules: all finder, separator, timing, alignment, format and version modules are retained, and the image is clipped around them. Dense symbols may visibly interrupt the icon with an alignment pattern. This preserves function patterns but does not guarantee decoding.

An image load failure removes the icon and reservation, restores the complete unbranded QR at the requested correction level, shows a status message, and emits `iconError`. Changing `iconSrc` retries the new asset. Use a different asset suited to the surrounding palette when needed; the icon is not automatically recolored.

Inverse codes depend on reader support. Logos consume part of the correction budget; H is not a license to cover a percentage of the picture. [DENSO explains that correction applies to codewords](https://www.qrcode.com/en/about/error_correction.html) and that [illustrations reduce the remaining tolerance](https://www.qrcode.com/en/faq.html/about/request.html). Test the actual rendered or printed symbol with the target readers and keep an alternative Link for public URLs.

## Configure a symbol

```html
<good-qr-code [value]="shareUrl" [size]="256" errorCorrection="Q"
  [margin]="6" foreground="#123f7a" background="#ffffff"
  ariaLabel="Scan to open the shared resource"
  (encodingError)="qrError = $event" />
```

| Input | Default | Meaning |
| --- | --- | --- |
| `value` | `''` | Exact text to encode, including Unicode. Empty text shows an empty state; whitespace is preserved. |
| `size` | `192` | Preferred square size in CSS pixels, normalized to an integer between 64 and 4096; nonfinite values use 192. |
| `errorCorrection` | `M` | `L`, `M`, `Q`, or `H`; icons force H. Higher correction reduces payload capacity and can produce a denser symbol. Version and mask are selected automatically. |
| `appearance` | `default` | `default`, `inverse`, or `auto` (inverse only in GoodUI Dark Mode). |
| `transparent` | `false` | Omit the paper rectangle; quiet-zone geometry remains. Use a plain contrasting app surface. |
| `moduleShape` | `square` | `square` or `circle`; only data modules become circular. Function patterns stay square. |
| `iconSrc` | `''` | Optional SVG/image asset URL or image data URL; not raw SVG markup. |
| `iconScale` | `0.18` | Fraction of the data width reserved for the icon, normalized to 0.08–0.20 and aligned to modules. |
| `margin` | `4` | Quiet zone in modules, normalized to an integer between 4 and 32; nonfinite values use 4. |
| `foreground` | `#000000` | Module color of any hue or brightness, opaque `#RGB` or `#RRGGBB`. |
| `background` | `#ffffff` | Paper and quiet-zone color of any hue or brightness, opaque `#RGB` or `#RRGGBB`. |
| `ariaLabel` | `QR code` | Accessible image name; describe the purpose without exposing a pairing secret. |

`encodingError` emits a readable message when the content, correction level, or colors cannot produce a supported symbol. `errorMessage()` exposes the current error and returns an empty string after recovery. An empty value is not an error. Invalid or oversized content and invalid colors remove the previous symbol and display a local alert instead of throwing or leaving stale content. Messages never include the supplied payload. Invalid runtime correction values are rejected. The encoder supports standard QR versions 1–40, not Micro QR.

## Place and use it

Put a QR code in a Card, Group, Modal, or confirmation/detail view near the resource it represents. For a public web link, offer a normal GoodUI Link with the same destination so scanning is optional. Keep payload generation and any URL, Wi-Fi, contact, payment, or pairing protocol in application code. This is a display component, not a scanner or a clickable link. It encodes locally and does not verify destinations; optional icon assets load through the browser.

Keep the quiet zone unobstructed. Use the appearance and icon inputs for inverse or branded symbols; do not add an application overlay, CSS inversion filter, rounded modules, gradients, or clipping. Set `foreground` to your brand color and `background` to your paper color using opaque #RGB or #RRGGBB. Any hue or brightness is accepted; contrast and polarity do not block rendering. Prefer strong contrast on the actual surface and verify target readers. With `transparent=true`, background paint is omitted; default appearance preserves foreground in both themes. Longer text and higher correction need larger output. Test the rendered/printed symbol with target devices; browser decoding is not a physical-device or print test. Prefer short URLs when appropriate. Always provide useful nearby text and an alternative action.

## Implementation and dependencies

GoodUI imports the matrix encoder from [uqr](https://github.com/unjs/uqr), MIT-licensed and based on Project Nayuki's encoder. The exact runtime dependency is `uqr@0.1.3`, which has no transitive runtime dependencies. Angular renders the matrix as a single SVG path with row runs and an opaque background; no Angular QR wrapper, image service, canvas, unsafe HTML, or scanner dependency is shipped. Matrix encoding is synchronous and does not require browser globals, supporting server rendering. Payload, requested correction, icon enablement and icon load fallback can re-encode the matrix; palette, appearance, transparency, module shape, size, quiet zone and icon scale reuse it. The optional image loads in the browser. The separate decoder used in development tests is not a runtime dependency.

The homepage [QR code page](../../homepage/src/app/qr-code-page.html) contains an editable preview, default/custom specimens, and code. The compiled [agent example](../../ai/examples/qr-code.ts) and [template](../../ai/examples/qr-code.html) demonstrate a public link handoff. The Penpot library and runtime mapping are recorded in [qr-code-contract.json](../../design/qr-code-contract.json). Payload-specific rules remain in applications.

The dense fixture is generated from [one application-owned source](../../homepage/scripts/generate-qr-examples.mjs) into the [payload module](../../homepage/src/app/qr-code-large-example.generated.ts) and [full-size SVG](../../homepage/public/qr/large-manifest.svg). Run `npm --prefix homepage run qr-examples:generate`; `qr-examples:check` detects stale artifacts. No fixture data or inventory behavior is included in the library component.
