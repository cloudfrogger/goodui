# GoodUI-Komposition

Die sechs Anwendungen unter `homepage/src/app/examples/` verwenden ausschließlich registrierte GoodUI-Komponenten. Angular-Kontrollfluss, Bindungen und Projektionsdirektiven bleiben zulässig. Es gibt keine nativen Präsentationselemente, eigenen CSS-Klassen, Style-Bindungen oder DOM-Renderer in den Anwendungen. Fachliche Daten und Verhalten bleiben Anwendungscode; Markup, Typografie, Abstände und Semantik gehören in GoodUI.

## Kennzahlen

```html
<good-metric-group label="Route" density="compact">
  <good-metric [value]="39" unit="min" emphasis="primary" />
  <good-metric [value]="9.2" unit="km" [precision]="1" />
</good-metric-group>
```

`good-metric`: erforderlicher `value` als Zahl oder String, optionale `unit`, `label`, `precision` und `emphasis="normal|primary"`. Zahlen werden über die aktive GoodLocale formatiert; bereits formatierte Strings bleiben unverändert. Einheiten und Beschriftungen verwenden GoodUI-Übersetzungen. `precision` begrenzt die Nachkommastellen auf einen sicheren Bereich von 0 bis 20.

`good-metric-group`: optionales zugängliches `label`, `layout="inline|grid"`, `density="default|compact"`. Das vorhandene `good-route-option` verwendet diese Komponenten intern. Seine bisherige API bleibt erhalten; Routendistanzen akzeptieren zusätzlich rohe Zahlen.

## Detailzeilen

```html
<good-detail-list>
  <good-detail-item label="Route" [value]="routeName" />
  <good-detail-item label="Status">
    <good-badge label="Aktiv" color="info" variant="light" />
  </good-detail-item>
</good-detail-list>
```

`good-detail-item` hat ein erforderliches `label` und optionales `value`. Ohne gebundenen Wert verwendet es den projizierten Inhalt. GoodDetailList erzeugt daraus native `dl`-/`dt`-/`dd`-Semantik. Die bisherige Direktive `div[goodDetailRow]` funktioniert für bestehende Konsumenten weiter.

## Formulare

```html
<good-form [formGroup]="form" (ngSubmit)="save()"
  [focusInvalidOnSubmit]="true" appearance="sheet" [sectionColumns]="2">
  <good-input label="Name" [showLabel]="true" formControlName="name" />
  <good-button type="submit">Speichern</good-button>
</good-form>
```

Das native Formular liegt im Renderer. Native Enter-Übermittlung und Angular Reactive Forms bleiben erhalten. `layout`, `fullWidth`, `appearance`, `density`, `sectionColumns` und `focusInvalidOnSubmit` entsprechen der vorhandenen GoodForm-Direktive. `label` benennt das Formular zugänglich. Standardmäßig steuert die Anwendung die Validierung; `nativeValidation=true` aktiviert zusätzlich die Browservalidierung. Formulare dürfen nicht ineinander verschachtelt werden.

Ohne `formGroup` wird das eigene Ereignis `submitted` verwendet:

```html
<good-form (submitted)="validate()" [focusInvalidOnSubmit]="true">
  <good-input label="Name" [showLabel]="true" [(value)]="name" />
  <good-button type="submit">Prüfen</good-button>
</good-form>
```

`focusInvalid()` fokussiert das erste sichtbare, aktivierte ungültige Feld nach dem Rendern. Die alte API `form[goodForm]` bleibt kompatibel, wird in den komponentenbasierten Anwendungen aber nicht mehr benötigt.

## Weitere öffentliche APIs

`good-nav-list` akzeptiert je Eintrag die semantische Farbrolle `tone="primary|secondary|tertiary"`. Die Anwendung muss keine CSS-Variablen kennen; das bestehende `color` bleibt unterstützt. GoodInput bietet `focus()`, GoodRichTextEditor `focus()` und `plainText()`. Anwendungen benötigen dafür keine DOM-Abfragen.

## Durchsetzung

`npm run check:examples` analysiert die tatsächlichen Angular-Templates inklusive Kontrollfluss und Templates. Nur registrierte Custom-Elemente sowie `ng-container` und `ng-template` sind zulässig; erfundene `good-*`-Tags reichen nicht. Eigene Darstellungsattribute, CSS-Bindungen und Styles werden abgewiesen. Die sechs Anwendungen werden zusätzlich auf direkte DOM-Renderer und CSS-Token geprüft. Übersetzungen und Rich-Text-Inhalte sind weiterhin Daten.

Diese Prüfung läuft automatisch im Generator der Quellcodeansichten vor `npm start` und `npm run build`. `npm run check:composition` prüft Zahlenformatierung und den Erhalt aller 52 Hauptformularfelder. Die interaktive API-Dokumentation liegt unter `/components/composition`.

Die Regeln betreffen die Anwendungsbeispiele und neue Kompositionsdokumentation. GoodUI selbst rendert weiterhin semantisches HTML und besitzt seine eigenen CSS-Klassen. Bestehende technische Referenzseiten behalten ihre ursprünglichen Direktiven-Beispiele. npm-Veröffentlichung und Penpot-Bibliothek werden durch diese Quellcode-Erweiterung nicht verändert.
