# QReport

`good-qreport` is a reusable, band-based report designer. It edits an immutable JSON document, provides a local data preview, and leaves actual report execution to the consuming application or an external rendering service.

This component is included in GoodUI 0.0.104 and later.

## Use the designer

```ts
import { Component, signal } from '@angular/core';
import { GoodQReportComponent, GoodQJsonSchema, goodQNewReport } from '@cloudfrogger/goodui';

@Component({
  selector: 'app-report-editor',
  standalone: true,
  imports: [GoodQReportComponent],
  template: `<good-qreport [(report)]="report" [dataSchema]="schema" [sampleData]="samples" />`,
})
export class ReportEditor {
  readonly report = signal(goodQNewReport());
  readonly schema: GoodQJsonSchema = {
    type: 'array',
    items: {
      type: 'object',
      required: ['name', 'date'],
      properties: { name: { type: 'string' }, date: { type: 'string', format: 'date' } },
    },
  };
  readonly samples = [{ name: 'Example', date: '2026-12-06' }];
}
```

Import the compiled `@cloudfrogger/goodui/styles.css` once in the application. No Tailwind installation is needed. The parent must provide a bounded flex height; in GoodUI routed applications use `GoodFillHostDirective` and a `good-workspace`, as in `/showcase/qreport`.

The full example is a fictional project journal with a title, repeated page header/footer, team groups, root details and nested task details. Its model and data are in `homepage/src/app/examples/qreport-demo.ts`. None of its data is persisted.

## Inputs and outputs

| API | Contract |
| --- | --- |
| `report`, `reportChange` | Two-way `GoodQReportDocument` model. New defaults come from `goodQNewReport()`. External replacement resets undo history. |
| `dataSchema` | Optional JSON Schema for the root array. Takes precedence over the report and runtime source schema, independently of sample values. |
| `sampleData` | Readonly root JSON records. Never exported or stored in undo entries. |
| `dataSources` | Readonly `{id, name?, schema?, data?}` runtime overrides for sources already declared in the document. Source IDs must match. |
| `mode`, `modeChange` | `design` or `preview`. |
| `readonly` | Disables user mutations, including history navigation. Selection, preview and download remain available. |
| `allowRemoteAssets` | Defaults to `false`. Opts into credential-free HTTPS image URLs. Raster data URLs and caller-owned blob URLs are accepted. |
| `maxPreviewPages` | Default 100; page rendering also has a hard resource ceiling. |
| `maxPreviewRows` | Default 1000 per dataset traversal. Truncation is indicated explicitly. |
| `commandExecuted` | Successful typed `GoodQReportCommand` for application audit/integration. Gesture drafts are not emitted. |
| `historyChange` | `{canUndo, canRedo}`. |
| `reportError` | Rejected operation/import diagnostics. The previous valid report remains intact. |

Explicit schema contracts are incorporated into the controlled report model and its JSON export. When no contract is present, the designer infers object fields from bounded example records; it never embeds those record values in the report. An externally changed schema is configuration and resets the document history. Changing preview records alone does not create report commands.

## Physical geometry

All page dimensions, margins, band heights, object coordinates and object dimensions are **millimetres**. Font sizes are **points**. The design surface uses CSS millimetres, with the nominal conversion `96 / 25.4` CSS pixels per millimetre. Zoom scales the paper, objects and ruler ticks together. It does not change model geometry.

This is precise document geometry, not physical monitor calibration: a physical ruler held against a display need not match CSS millimetres. An external print renderer must honor the model units, fonts and print scaling itself.

Object coordinates are relative to the printable left edge and the owning band's top edge. Bounds are validated before a command becomes visible in the model. The title and page header lead the chain; the page footer is reserved at the printable bottom edge. The template's bands must fit within its printable height. The preview repeats their fixed-height instances as needed across pages.

### Page setup and output intent

The page inspector provides A0–A7, ISO B4–B6, C4/C5/C6/C6-5 and DL envelopes, Letter, Legal, Tabloid, Ledger, Executive, Statement and envelope #10. Dimensions follow the [paper-size reference](https://www.reginfo.gov/public/do/DownloadDocument?objectID=136723002). A format change validates existing content atomically: a smaller sheet does not silently scale or delete objects. Adjust the layout before selecting a sheet it does not yet fit.

`page.unit` selects `mm`, `cm` or `in` (inch) for rulers, dimensions, band heights, strokes and grid inputs. Every serialized dimension remains millimetres. Changing units is undoable and never rescales objects; `goodQToMillimetres` and `goodQFromMillimetres` expose the conversion. `GOOD_QREPORT_PAPER_FORMATS` exposes the same format registry.

`page.dpi` is an integer from 1 to 9600 (default 300), defining target raster output resolution independently of physical page size and screen zoom. `page.colorSpace` accepts `rgb`, `cmyk`, `hsl`, `oklab` or `oklch` (default `rgb`). OKLab and OKLCH use the terminology in [CSS Color 4](https://www.w3.org/TR/css-color-4/). These settings are serialized output instructions. Object hex colors remain sRGB; browser preview is RGB. The external renderer owns color conversion, ICC profiles and any CMYK soft-proofing. No browser CMYK print equivalence is implied.

The report locale uses the existing `good-select-locale` with regional flags. It controls report number/date presentation without changing the editor UI language. Earlier v1 documents without the optional page settings retain the defaults: mm, 300 DPI and RGB.

## Band chain and data context

`firstBandId` identifies the head. Every band has an explicit `nextBandId`; the last points to `null`. The band array is storage, and the linked chain determines order. Missing references, cycles and unreachable bands are rejected. Source IDs have their own namespace; band and object IDs are unique within the layout. Identifiers use letters, digits, hyphens and underscores.

| Kind | Execution rule |
| --- | --- |
| `title` | Once, before the first page header. |
| `pageHeader` | At the printable top on subsequent pages; after the title on page one. |
| `pageFooter` | Reserved at the printable bottom on every page. |
| `groupHeader` | Before the group's details. `sourceId` is the root source, `groupBy` is a field path. `repeatOnPage` repeats active headers after page breaks. |
| `groupFooter` | Closes its `groupHeaderId`, using the previous group's last root-record context. |
| `detail` | Once per root record; uses `rootSourceId`. Multiple root detail bands are supported. |
| `subdetail` | Once per child record. `parentBandId` points to a detail/subdetail band. Its source declares `parentSourceId` and `relationPath` to the nested JSON array. |

Groups follow **contiguous input order**. Sort or aggregate in application code when needed. Group calculations, arbitrary expressions and JavaScript are not evaluated. Supply calculated values as ordinary JSON fields. Ancestor records remain addressable by source ID while a subdetail's local context changes.

The preview reserves headers and footers, moves fixed-height bands to the next page when necessary, and resolves page counts after pagination. It is not a production PDF engine or a full QuickReport compatibility layer. Text wraps inside its fixed box; there is no automatic stretch, cross-band overflow or font-metric guarantee for another runtime.

## Objects

The common object contract contains identity, kind, name, geometry, value binding, color/background, text appearance, shape stroke, image fit and locking. Properties that do not apply to a kind are ignored by its renderer, rather than executed as arbitrary attributes.

- `text`: multiline text, font family, point size, weight, italic and alignment. Double-click to edit on the paper.
- `image`: PNG, JPEG, WebP or GIF data URL, a caller-owned blob URL, or opted-in HTTPS URL. Static file selection embeds a raster data URL; fields can supply the image value.
- `shape`: rectangle, ellipse/circle or line. The box determines exact geometry.
- `barcode`: basic **Code 39**, with uppercase letters, digits, `- . $ / + %` and space. Ten narrow-module quiet zones and a 3:1 wide:narrow ratio are included. Unsupported values show a diagnostic; values are not silently uppercased. No modulo-43 check character is added.
- `qrcode`: the existing local `uqr` encoder, error correction M and four-module quiet zone. Preview bounds the encoded input length. Print readability still depends on physical size, contrast, printer and scanner.
- `svg`: raw SVG markup, including field-bound markup, rendered as an image. The conservative subset permits geometry, text, gradients and clip paths; active elements, event handlers, style attributes and external references are rejected. Browser XML parsing also rejects malformed markup.

SVG is never inserted as received HTML, and no trusted-HTML bypass is used. Raw raster uploads are limited to 500 kB; accepted SVG is additionally bounded by its sanitizer. Client file checks are not malware scanning. External renderers must revalidate assets and their own URL/network policy.

Code 39 reference: [ISO/IEC 16388 symbology description](https://www.standards.iteh.ai/catalog/standards/iso/9be9655b-f811-4df1-ae0d-a52a3116eb2a/iso-iec-16388-2023).

## Field bindings and text assistant

A value is JSON data:

```json
{"kind":"field","sourceId":"projects","text":"customer.name","format":"text"}
```

`literal` displays the stored string. `field` resolves a source and path, optionally formatting as `text`, `date`, `number` or `currency`. Currency is a separate three-letter code. Date formatting is UTC-based; report locale controls presentation.

`template` combines literals and bracketed fields:

```text
Project [projects.code] · [projects.date|date]
Page [$page.number] / [$page.count]
[$report.title]
[name]                         (current row)
[customer.name]                (current row's nested field)
[[literal brackets]]
```

`$page.number`, `$page.count` and `$report.title` are reserved runtime fields. Missing/null values display an em dash. Values are resolved by own-property lookup; prototype paths are rejected. Expressions, function calls and script protocols are not executed.

Dotted paths cover ordinary keys. For keys containing dots, spaces, brackets or separators, bindings also accept JSON Pointer. The field assistant produces the encoded template form `[sourceId:%2Fescaped%20pointer]`; `goodQFieldToken(sourceId, path, format?)` exposes the same conversion. This preserves arbitrary JSON property names without confusing them with nested paths.

The field list can insert by click or drag/drop. The property editor can switch between static value, a direct field, and a text template, and offers a field assistant. The same binding contract is used for text, images, SVG, barcodes and QR codes.

## Commands, history and keyboard

`GoodQReportHistory` is independent of Angular. Its typed JSON commands include insertion, updates, movement, deletion and ordering of objects; insertion, updates, deletion and ordering of bands; report/page setup; report replacement; and transactions.

```ts
const history = new GoodQReportHistory(document);
history.execute({ type: 'update-object', id: 'heading', patch: { x: 12, width: 70 } });
history.undo();
history.redo();
```

Each command is applied to an immutable snapshot and semantically validated before commit. Failure leaves document and history unchanged. Transactions are atomic. New edits invalidate redo. A pointer gesture uses a transient draft and commits **one** command on pointer release. Escape/pointer cancellation discards it. Import is also an undoable command. History defaults to 100 entries and is not serialized.

- Arrow keys move the selected object by the grid step; Shift multiplies the step by ten.
- Alt + arrows resize.
- Ctrl/⌘+Z undoes; Ctrl/⌘+Shift+Z and Ctrl+Y redo.
- Ctrl/⌘+D duplicates; Delete/Backspace deletes an unlocked object.
- Native property fields keep their editing keyboard behavior. Report shortcuts apply when focus is on the designer canvas/controls rather than inside a text/select input.

Wheel movements inside the paper canvas zoom around the pointer (including Ctrl+wheel/trackpad pinch). Hold the middle mouse button to pan within the scrollable paper area. On touchscreens, one finger pans empty canvas or edits an object; two fingers pan and pinch the view, cancelling any uncommitted object gesture. Safari gesture events are also handled locally. The inspector and toolbar retain their normal scrolling. Native scrollbars remain available. Zoom remains bounded to 25–200%; anchoring respects scroll bounds. View navigation is editor state and never changes report geometry or undo/redo history. Event listeners and captures are owned by the component and released on cancellation, blur and destruction.

At XL widths, properties dock at the end of the editor. On smaller screens, a floating icon beside the selection opens a GoodUI modal with focus restoration. Bands and fields move into a separate modal when the navigation column no longer fits. The canvas owns its scrolling and zoom.

## JSON Schema and external execution

The canonical file is `angular/projects/goodui/src/schemas/qreport-v1.schema.json`. It is copied to the homepage at `/schemas/qreport-v1.schema.json`, linked as an actual download on `/components/qreport`, and exported in the built package as:

```text
@cloudfrogger/goodui/schemas/qreport-v1.schema.json
```

`GOOD_QREPORT_SCHEMA`, `goodQValidateReport`, `goodQParseReport` and `goodQSerializeReport` expose the same contract to applications. The report's `$schema` and `version: 1` identify the format. A breaking interchange change requires a new schema/version.

The schema is standard JSON Schema 2020-12. Its structural assertions are supplemented by semantic checks for unique IDs, linked/referenced bands/sources, nesting and geometry. An external executor should apply both, enforce its own resource/network limits, and treat all values as data.

The editor interprets data schemas without code generation or `eval`, so it works with the homepage's existing CSP. Supported validation includes boolean schemas; local `$defs`/`definitions` references; types; object properties, required and additional properties; homogeneous arrays and length/uniqueness constraints; enum/const; anyOf/oneOf/allOf/not; number bounds/multiples; and string length. `format` and documentation fields are annotations. Unsupported assertion keywords such as arbitrary regular-expression `pattern`, `patternProperties`, tuple schemas and conditional/dependent schemas are explicitly rejected. External references are not fetched. This is a declared vocabulary, not a claim of full JSON Schema validator conformance.

## Verification

`npm run check:qreport` tests the real pure modules and checks the interchange schema with Ajv in Node. It covers immutable/atomic commands, rollback, undo/redo branching, invalid geometry, chains/references, nested and explicit data schemas, bracket/JSON-Pointer lookup, grouped pagination, sample-data exclusion, unsafe media and barcode geometry.

The packaged-library consumer additionally builds `good-qreport` without a source alias or Tailwind, with an explicit schema that differs from sample-only fields. UI verification uses actual browser pointer gestures, native drag/drop, keyboard actions, native file selection/download, schema downloads, preview pagination and mobile properties. Theme/RTL checks are targeted interaction checks, not full accessibility or printing certification.
