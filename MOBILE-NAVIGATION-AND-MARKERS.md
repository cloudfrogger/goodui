# Mobile Navigation und farbige Reiter

## Mobile Navigation

`good-mobile-navigation` übernimmt die bisherige mobile Leiste der Anwendung. Ziele lassen sich deklarativ mit GoodUI-Elementen oder über ein typisiertes `items`-Array konfigurieren. Der Renderer erzeugt native Links für Routen und native Buttons für lokale Aktionen. Es handelt sich nicht um ein künstliches Tab- oder Menü-Widget.

```html
<good-mobile-navigation variant="standard"
  (occupiedHeight)="bottomInset.set($event)">
  <good-mobile-navigation-item value="home" label="Übersicht"
    route="/" [exact]="true" [icon]="homeIcon" />
  <good-mobile-navigation-item value="catalog" label="Bausteine"
    route="/catalog" [activeRoutes]="['/components']" [icon]="layersIcon" />
  <good-mobile-navigation-item value="mail" label="Nachrichten"
    route="/mail" [badge]="3" [icon]="mailIcon" />
</good-mobile-navigation>
```

| API | Bedeutung / Standard |
| --- | --- |
| `variant` | `standard`: Icon mit Beschriftung; `pills`: aktive Fläche als Pille; `compact`: nur Symbole, mit zugänglichen Beschriftungen |
| `appearance` | `bar` oder `floating` für eine abgesetzte, abgerundete Leiste |
| `placement` | `fixed` am unteren Viewportrand, alternativ `inline` im Dokumentfluss |
| `visibleBelow` | Exklusive Viewportgrenze, Standard 761 px; 0 zeigt die Komponente bei jeder Breite |
| `label` | Zugänglicher Name der Navigation; Standard „Mobile Navigation“ |
| `[(value)]` | Aktiver Wert bei lokalen Buttons |
| `itemActivated` | Gewählter Eintrag, ohne den normalen Router-Link zu ersetzen |
| `occupiedHeight` | Tatsächlich belegte untere Viewporthöhe inklusive Safe Area und schwebendem Abstand; 0 bei Inline-/ausgeblendeter Navigation |
| `items` | Optionales Array von `GoodMobileNavigationEntry`; ein nichtleeres Array hat Vorrang vor deklarierten Kind-Elementen |

`good-mobile-navigation-item` bietet `value`, `label`, `icon`, `route`, `exact`, `activeRoutes`, `disabled`, `badge` und `ariaLabel`. Im Array heißen dieselben Daten `id`, `label`, `icon`, `route`, `exact`, `activeRoutes`, `disabled`, `badge` und `ariaLabel`. IDs müssen eindeutig sein. Icons verwenden den üblichen GoodButtonIcon-Vertrag. Ohne Icon bleibt auch in der kompakten Variante die Beschriftung sichtbar.

Routen aktivieren den zugehörigen Abschnitt automatisch, inklusive Unterseiten. `/` ist immer exakt; `exact=true` erzwingt exakte Pfade für andere Ziele. `activeRoutes` erlaubt zusätzliche zugehörige Pfade, etwa Komponentendokumentation unter dem Katalog. Query und Fragment verändern den aktiven Abschnitt nicht. Route-Ziele benötigen Angular Router; reine Button-Konfiguration funktioniert auch ohne Router. Strg-/Cmd-Klick auf Links bleibt native Browserbedienung.

Labels werden mit GoodLocale übersetzt, numerische Zähler regional formatiert. Auch der Wert 0 bleibt darstellbar. Deaktivierte Ziele sind echte deaktivierte Buttons. Aktive Links verwenden `aria-current`, lokale Buttons `aria-pressed`. Tab und Enter funktionieren nativ; Icon-Varianten behalten ihre zugänglichen Namen. Sichere Bildschirmränder und RTL werden berücksichtigt. Die Anwendung reserviert den unteren Platz anhand von `occupiedHeight`; feste Höhenannahmen sind dadurch entfallen.

Live-Dokumentation: `/components/mobile-navigation`, mit drei Varianten, deaktiviertem Ziel, Zähler und schwebender Darstellung. Die echte Anwendung verwendet dieselbe Komponente mit Kind-Elementen.

## Farbige Reiter

`good-record-markers` zeigt kleine, nicht interaktive Farbblöcke:

```ts
const markers: readonly GoodRecordMarker[] = [
  {id:'clinical', label:'Behandlung', color:'blue'},
  {id:'followup', label:'Wiedervorlage', color:'amber'}
];
```

```html
<good-record-markers [items]="markers" direction="vertical"
  [reserveSpace]="true" />
<good-record-markers [items]="legend" [showLabels]="true" />
```

Jede Markierung hat eine stabile `id`, ein verständliches `label` und optional `color` oder `tone`. `color='blue|teal|amber'` verwendet feste Kategoriefarben mit einer hellen und dunklen Palette. Sie bleiben deshalb auch im neutralen Ink-Theme farbig. Alternativ folgt `tone='primary|secondary|tertiary|neutral'` den Theme-Rollen. Wenn beides angegeben ist, hat `color` Vorrang. Die CSS-Tokens `--good-record-marker-blue`, `--good-record-marker-teal` und `--good-record-marker-amber` sind überschreibbar.

`direction` ist horizontal oder vertikal; `showLabels=true` zeigt die Beschriftungen offen. Ohne sichtbare Labels bleiben sie für Screenreader und als Hinweis am Block erhalten. `reserveSpace=true` reserviert auch bei leeren Listen einen schmalen Platz, damit Eintragstitel ausgerichtet bleiben. Eine leere Liste erzeugt keine leere Markierungsliste. Es gibt keine Schaltflächen, Tabstopps, Zustandsmodelle oder Umschalt-Ereignisse an den Reitern.

In der Patientenakte kommen Standardmarkierungen aus den Anwendungsdaten: Behandlung, Abrechnung und Zahlung haben Vorgaben. Einzelne Einträge können eine ausdrückliche Liste besitzen, mehrere Reiter tragen oder über `markers: []` bewusst unmarkiert bleiben. Bearbeiten eines Entwurfs erhält seine ausdrücklichen Markierungen. Im Eintrag oder Editor sind sie nicht umschaltbar. Der Filterdialog enthält die Legende, der Detaildialog die vollständigen Beschriftungen. Notizen und Tabellenfelder bleiben erhalten.

Live-Dokumentation: `/components/record-markers`. `npm run check:navigation-markers` prüft Pfadzuordnung, Zähler, unveränderte Standard-/Sondermarkierungen und 30 Farbkontrastpaare der drei Kategorien in allen fünf Themes und beiden Modi. Das ersetzt keine Konformitätsprüfung der gesamten Anwendung.
