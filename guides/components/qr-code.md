# QR code

`good-qr-code` displays text as a locally generated SVG QR code. Use it to hand a link, pairing value, or other application-owned text to another device. Start with only the content:

```html
<good-qr-code value="https://example.com/scan" />
```

```ts
import { GoodQrCodeComponent } from '@cloudfrogger/goodui';
// Add GoodQrCodeComponent to a standalone component's imports.
```

Defaults are 192 px, error correction M, a four-module quiet zone, and opaque black modules on white. Printed symbol colors stay the same in Light and Dark Mode. The frame is the symbol itself, with no additional decorative border or rounded modules. Its width shrinks to fit a narrow parent and its aspect ratio stays square.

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
| `errorCorrection` | `M` | `L`, `M`, `Q`, or `H`. Higher correction reduces payload capacity and can produce a denser symbol. Version and mask are selected automatically. |
| `margin` | `4` | Quiet zone in modules, normalized to an integer between 4 and 32; nonfinite values use 4. |
| `foreground` | `#000000` | Dark module color, opaque `#RGB` or `#RRGGBB`. |
| `background` | `#ffffff` | Light symbol and quiet-zone color, opaque `#RGB` or `#RRGGBB`. |
| `ariaLabel` | `QR code` | Accessible image name; describe the purpose without exposing a pairing secret. |

`encodingError` emits a readable message when the content, correction level, or colors cannot produce a supported symbol. `errorMessage()` exposes the current error and returns an empty string after recovery. An empty value is not an error. Invalid or oversized content and invalid colors remove the previous symbol and display a local alert instead of throwing or leaving stale content. Messages never include the supplied payload. Invalid runtime correction values are rejected. The encoder supports standard QR versions 1–40, not Micro QR.

## Place and use it

Put a QR code in a Card, Group, Modal, or confirmation/detail view near the resource it represents. For a public web link, offer a normal GoodUI Link with the same destination so scanning is optional. Keep payload generation and any URL, Wi-Fi, contact, payment, or pairing protocol in application code. This is a display component, not a scanner or a clickable link. It performs no network requests and does not verify destinations.

Keep the quiet zone unobstructed. Do not overlay logos or controls, round modules, add gradients, invert theme colors, or clip the SVG. Custom colors must be opaque hex with a lighter background and at least 4.5:1 luminance contrast; this guard does not guarantee scanner performance. Longer text and higher correction need larger output. Test the rendered/printed symbol with target devices; browser decoding is not a physical-device or print test. Prefer short URLs when appropriate. Always provide useful nearby text and an alternative action.

## Implementation and dependencies

GoodUI imports the matrix encoder from [uqr](https://github.com/unjs/uqr), MIT-licensed and based on Project Nayuki's encoder. The exact runtime dependency is `uqr@0.1.3`, which has no transitive runtime dependencies. Angular renders the matrix as a single SVG path with row runs and an opaque background; no Angular QR wrapper, image service, canvas, unsafe HTML, or scanner dependency is shipped. Encoding is synchronous and deterministic and does not require browser globals, supporting server rendering. Only payload or error-correction changes re-encode the matrix; visual options reuse it. The separate decoder used in development tests is not a runtime dependency.

The homepage [QR code page](../../homepage/src/app/qr-code-page.html) contains an editable preview, default/custom specimens, and code. The compiled [agent example](../../ai/examples/qr-code.ts) and [template](../../ai/examples/qr-code.html) demonstrate a public link handoff. The Penpot library and runtime mapping are recorded in [qr-code-contract.json](../../design/qr-code-contract.json). Payload-specific rules remain in applications.
