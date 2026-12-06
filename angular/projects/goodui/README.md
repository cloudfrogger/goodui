# GoodUI Angular

Reusable standalone Angular 21.2 components for compact, responsive applications. This package includes the current GoodUI controls, workspaces, mail/chat composition, tables, theme registry, localization, and accessible interactions. The demo application is separate and is not included in the package.

## Install

```sh
npm install @cloudfrogger/goodui
```

Import the compiled stylesheet once in your application's global CSS:

```css
@import "@cloudfrogger/goodui/styles.css";
```

No Tailwind installation, source scanning, or demo stylesheet is required. `@cloudfrogger/goodui/tokens.css` is also available for projects that need the token definitions separately. The complete stylesheet already includes these tokens.

Import standalone components through the public package entry point and register `provideGoodUI()` at bootstrap:

```ts
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  GoodThemeComponent, GoodButtonComponent, provideGoodUI,
} from '@cloudfrogger/goodui';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GoodThemeComponent, GoodButtonComponent],
  template: `<good-theme theme="carbon"><good-button>Continue</good-button></good-theme>`,
})
class App {}

bootstrapApplication(App, {
  providers: [provideGoodUI(), provideRouter([])],
});
```

Use a single outer `good-theme` to select Carbon, Nord, Fruit Pop, High Contrast, or Ink. Its optional `mode` accepts `light`, `dark`, or `system`. Configure reusable translations with `provideGoodLocale()` and application translations with `provideGoodTranslations()`.

PDF preview includes its matching PDF.js worker and creates its worker URL on demand. A deployment with a restrictive Content Security Policy can supply its own `workerUrl` through the documented PDF preview API.

## QReport designer

`GoodQReportComponent` (`good-qreport`) provides a band-based WYSIWYG report editor with millimetre geometry, rulers, drag/drop, resizing, command history, a responsive property inspector and local sample-data preview. Import `goodQNewReport()` to create a document and pass an explicit array JSON Schema with `dataSchema`, or supply examples for field inference.

The versioned interchange schema is included at `@cloudfrogger/goodui/schemas/qreport-v1.schema.json`. Report JSON contains layout and source contracts, not sample records or undo history. Actual report execution belongs to the consuming application or an external renderer. The supported data-schema vocabulary and preview boundaries are documented in [QREPORT.md](https://github.com/cloudfrogger/goodui/blob/master/QREPORT.md).

## Boundaries

Application state, routing, transport, persistence, validation rules, and user data belong to the consuming application. GoodUI handles rendering, layout, and interaction. Mail and chat controls do not connect to a delivery service or AI provider.

This is an Angular Package Format distribution using partial compilation. Angular 21.2 and RxJS 7 are peer dependencies. SSR/hydration and full accessibility conformance are not claimed. Source and component documentation: https://github.com/cloudfrogger/goodui.

License: MIT, Cloudfrogger, Inc. See `LICENSE-GoodUI`.
