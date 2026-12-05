# Erweiterbare GoodUI-Themes

## Die äußere Wurzel entscheidet

```html
<good-theme [theme]="selectedTheme">
  <good-app-shell brand="Meine App">
    <good-app-header />
    <router-outlet />
  </good-app-shell>
</good-theme>
```

Importiere `GoodThemeComponent` in der Standalone-Komponente. Verwende genau eine äußere Theme-Wurzel pro Dokument. Sie setzt gemeinsame CSS-Tokens auf dem Dokument, damit Body-Hintergrund, native Dialoge und Overlays dieselbe Palette erhalten. Beim Entfernen der Wurzel werden die vorherigen Inline-Werte wiederhergestellt. Theme-IDs und Hell/Dunkel-Modus sind unabhängig.

```html
<good-theme theme="nord" mode="dark">...</good-theme>
```

Ohne `mode` folgt die Wurzel dem bestehenden `GoodThemeService`. Ein explizites `mode` ist kontrolliert und hat Vorrang; für interaktives Umschalten über den Service wird es weggelassen. Der optionale Wert akzeptiert `light`, `dark` und `system`. Der bestehende Service, seine API und seine Cookie-Präferenz bleiben erhalten. Die Root-Komponente besitzt keine eigene Persistenz; diese gehört der konsumierenden Anwendung.

## Auswahl

```html
<good-theme-picker
  label="Farbthema wählen"
  [(value)]="selectedTheme" />
```

Importiere `GoodThemePickerComponent`. Die Vorschauen verwenden den aktuellen Hell/Dunkel-Modus. Optionales `mode="light"` oder `mode="dark"` ändert ausschließlich die Vorschauen. Das gewählte Theme ist durch Rahmen, Haken und `aria-pressed` erkennbar. Tastaturfokus bleibt sichtbar. Im Studio verwenden Kopfleiste und Einstellungen dieselbe `WorkspaceStore.themeId`-Auswahl; sie wird unter `studio-theme-id` im lokalen Browser gespeichert.

## Zusätzliche Themes registrieren

```ts
import {
  GOOD_THEME_PRESETS, GoodThemeDefinition,
  provideGoodUI, provideGoodThemes,
} from '@cloudfrogger/goodui';

const base = GOOD_THEME_PRESETS[0];
export const brandTheme: GoodThemeDefinition = {
  ...base,
  id: 'brand',
  name: 'Meine Marke',
  description: 'Unser eigenes Theme.',
  dark: {
    ...base.dark,
    primary: {
      ...base.dark.primary,
      name: 'Brand Blue',
      color: '#91baff',
      ink: '#adcfff',
      soft: '#203552',
      onColor: '#11243b',
      hover: '#b2d0ff',
    },
  },
};

export const appConfig = {
  providers: [provideGoodUI(), provideGoodThemes([brandTheme])],
};
```

Danach ist `<good-theme theme="brand">` verfügbar. Der Eintrag erscheint automatisch in allen Pickern. Für dynamisch geladene Definitionen kann die Anwendung `inject(GoodThemeRegistry).register(brandTheme)` verwenden. Die Registrierung ist reaktiv und additiv; vorhandene IDs werden nicht unbemerkt ersetzt. Unbekannte IDs fallen auf Carbon zurück.

## Datenvertrag

`GoodThemeDefinition` enthält `id`, `name`, `description`, `light` und `dark`. IDs folgen `[a-z][a-z0-9-]*` und sind eindeutig. Beide Paletten sind vollständig, alle Farben sechsstellige Hex-Werte.

| Palette | Bedeutung |
| --- | --- |
| `canvas`, `surface`, `subtle` | Hintergrund, Inhaltsfläche und Navigation/sekundäre Fläche |
| `text`, `muted`, `border` | Primärer Text, sekundärer Text, Konturen |
| `primary` | Aktionen und Auswahl |
| `secondary` | Orientierung und Organisation |
| `tertiary` | Prioritäten und Hervorhebungen |

Jede Akzentrolle besitzt `name`, `color`, `ink`, `soft` und `onColor`. `ink` ist Text auf `soft`; `onColor` ist Text auf der Vollfarbe `color`. Optionales `hover` fällt auf `color` zurück; optionales `deep` auf `soft`.

Es sind weder CSS-Dateien pro Theme noch Änderungen an Picker, Mail, Planner oder anderen konsumierenden Komponenten erforderlich. `goodThemeVariables()` übersetzt die Palette gemeinsam in die vorhandenen Studio- und GoodUI-Tokens. Das Theme verändert keine Layout-Geometrie. Die Erweiterung liegt in dieser Quellcode-Edition; das ursprüngliche npm-Paket und Penpot wurden nicht verändert.

## Prüfung

`npm run check:themes` prüft benutzerdefinierte Registrierung, Duplikate, ungültige Daten, Fallbacks, Token-Aliase und 90 Text-Kontrastpaare der fünf mitgelieferten Themes in beiden Modi. Eigene Paletten sollten separat auf Kontrast und ihre tatsächlichen Komponenten geprüft werden; die Registrierung erzwingt keine ästhetischen oder Kontrastentscheidungen.

## Fruit Pop

`fruit-pop` ersetzt das frühere Evergreen-Preset. Die bisherige ID `evergreen` bleibt als Fallback-Alias verwendbar, damit gespeicherte Auswahlen erhalten bleiben. Eine explizit registrierte eigene Definition mit ID `evergreen` hat weiterhin Vorrang.

Die dunklen Grundflächen sind neutral: Canvas `#101010`, Navigation `#151515`, Oberfläche `#1b1b1b`, Auswahlflächen `#292929`. Die Akzente sind Neon-Pink `#ff3fa4`, Neon-Limette `#c6ff3d` und Neon-Mandarine `#ff942e`. Gefüllte Neon-Aktionen verwenden dunkle Schrift. Die helle Variante nutzt kräftige, für Text und Bedienelemente dunkler abgestimmte Fruchttöne. Carbon bleibt unverändert.

## High Contrast

`high-contrast` ersetzt Aubergine und liefert eine helle und eine dunkle Palette. Die historische ID `aubergine` bleibt als Fallback-Alias erhalten. Das optionale Feld `contrast: 'high'` aktiviert zusätzlich die wiederverwendbaren Regeln für Konturen, Beschriftungen, Fokus und System-Kontrastfarben. Ohne dieses Feld bleibt das bisherige Verhalten erhalten. Die äußere Theme-Wurzel spiegelt den Modus als `data-good-contrast` auf das Dokument.

Der automatische Bericht in `public/high-contrast-report.json` prüft 56 Textpaare auf mindestens 7:1 und 36 Kontur-/Grafik-/Fokuspaare auf mindestens 3:1. `npm run build` führt diese Prüfung aus. Umsetzung, WCAG-Beiträge und offene Prüfungen sind in [ACCESSIBILITY-HIGH-CONTRAST.md](./ACCESSIBILITY-HIGH-CONTRAST.md) dokumentiert. Ein Theme allein begründet keine vollständige WCAG-Konformität.


## Ink

`ink` (Anzeigename **Ink**) adaptiert die neutrale Schwarz-Weiß-Palette von [shadcn/ui](https://ui.shadcn.com/docs/theming) an den vorhandenen GoodUI-Datenvertrag. Es ist eine eigenständige GoodUI-Palette und benötigt kein zusätzliches UI-Paket.

| Rolle | Hell | Dunkel |
| --- | --- | --- |
| Canvas | `#ffffff` | `#0a0a0a` |
| Oberfläche | `#ffffff` | `#171717` |
| Navigation / subtile Fläche | `#fafafa` | `#171717` |
| Text | `#0a0a0a` | `#fafafa` |
| Sekundärer Text | `#737373` | `#a3a3a3` |
| Konturen | `#e5e5e5` | `#303030` |
| Primäre Aktion | `#171717` mit heller Schrift | `#e5e5e5` mit dunkler Schrift |

Die drei vorhandenen Akzentrollen bleiben erhalten und verwenden unterschiedliche neutrale Graustufen. Semantische Fehleranzeigen bleiben als solche erkennbar. Rahmen und Schattierungen bilden die Hierarchie; das Layout und die Komponentenlogik ändern sich nicht. Beide Theme-Picker erhalten den Eintrag aus der Registry. Die vorhandene Hell-/Dunkel-Auswahl und Speicherung funktionieren unverändert.

```html
<good-theme theme="ink" mode="dark">...</good-theme>
```

Die primären Badge-Tokens (unter anderem für den Standardavatar) sind ebenfalls an die primäre Theme-Rolle angebunden; damit bleibt keine alte blaue Standardfläche in der monochromen Palette zurück.

Prüfung: Produktionsbuild und alle 90 Palette-Text-Kontrastpaare erfolgreich. Im Browser geprüft: Auswahl in Kopfleiste und Theme-Vorschau, Auswahl nach Neuladen, Hell/Dunkel am Desktop sowie bei 390 × 844 Pixeln, neutrale Avatarflächen und Formular ohne horizontalen Überlauf.

Die optionale Formvariante `appearance="sheet"` ergänzt eine gefüllte Eingabefläche. Der Theme-Check prüft dafür weitere 20 Text-/Platzhalterpaare mit mindestens 4,5:1; High Contrast behält seine eigenen Flächen und Konturen.

Der öffentliche Name der neutralen Palette ist **Ink**, die ID `ink`. Bestehende gespeicherte `shadcn`-Auswahlen werden auf `ink` migriert; `resolveGoodTheme` akzeptiert den alten Namen weiterhin als Alias.
