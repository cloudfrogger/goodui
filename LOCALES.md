# Sprache und Region

Die Locale-Auswahl liegt gemeinsam mit Farbthema und Hell/Dunkel im Avatar-Untermenü. Die Auswahl bleibt in diesem Browser gespeichert. Sie ändert Texte und regionale Formate zur Laufzeit, ohne Navigation oder Neuaufbau des Formulars.

## GoodUI-Komponente

```html
<good-select-locale
  mode="locale"
  [value]="locale.locale()"
  (valueChange)="$event && locale.setLocale($event)" />

<good-select-locale
  mode="language"
  [value]="locale.languageSelection()"
  (valueChange)="$event && locale.setLanguage($event)" />

<good-select-locale mode="locale" formControlName="preferredLocale" />
```

Die Komponente ist ein ControlValueAccessor. Sie setzt globale Einstellungen nicht selbst: `valueChange` oder das FormControl entscheidet, ob die Auswahl als Benutzervoreinstellung gespeichert oder sofort über `GoodLocaleService` angewendet wird. `disabled`, `error`, `size`, `label` und `showLabel` werden an GoodSelect weitergereicht. `languages` und `locales` erlauben eigene Einträge.

Im Sprachmodus: **Deutsch (German)**, **English (English)**, **Magyar (Hungarian)**, **Österreichisches Deutsch (Austrian German)**, **Schweizer Hochdeutsch (Swiss Standard German)**, **Français (French)**, **العربية (Arabic)**. Keine Flaggen. Österreichisches und Schweizer Deutsch sind regionale deutsche Varianten, keine erfundenen ISO-Sprachcodes.

Im Locale-Modus steht die Flagge für die Region, der Text für die Sprache. Die Unterzeile und der zugängliche Name enthalten Region und BCP-47-Code. Sprachbezeichnungen passen sich der aktuellen Oberflächensprache an.

| Locale | Region / Flagge | Bezeichnung bei deutscher Oberfläche |
| --- | --- | --- |
| `en-US` | US | Englisch |
| `en-GB` | GB | Englisch |
| `ar-GB` | GB | Arabisch |
| `de-DE` | DE | Deutsch |
| `de-AT` | AT | Österreichisch |
| `de-CH` | CH | Deutsch |
| `fr-CH` | CH | Französisch |
| `hu-HU` | HU | Ungarisch |

`ar-GB` wurde ausdrücklich so gewünscht. Die GB-Flagge bezeichnet die Region, nicht die Herkunft der arabischen Sprache. Die SVG-Flaggen kommen aus der bereits vorhandenen Abhängigkeit; es gibt keine Anfrage an einen Flaggen-CDN.

## Übersetzungen erweitern

```ts
import {provideGoodLocale, provideGoodTranslations, goodTranslations} from '@cloudfrogger/goodui';

providers: [
  provideGoodLocale({initialLocale:'de-DE', storageKey:'my-app-locale'}),
  provideGoodTranslations(goodTranslations([
    ['Speichern', 'Save', 'Mentés', 'Enregistrer', 'حفظ'],
  ])),
];
```

`goodTranslations` ist ein Komforthelfer für Deutsch, Englisch, Ungarisch, Französisch und Arabisch. Für weitere Sprachen kann `provideGoodTranslations` direkt ein Objekt `{es: {'Speichern':'Guardar'}}` erhalten. App-Kataloge erweitern oder überschreiben gemeinsame GoodUI-Texte. Unbekannte Sprachen fallen für Texte auf Englisch zurück; unbekannte Textschlüssel bleiben als Quelltext sichtbar. Locale-Codes werden mit Intl kanonisiert und validiert. Ohne App-Konfiguration verwendet GoodUI `en-US` und speichert keine Einstellung.

```html
<good-button>{{ 'Speichern' | goodT }}</good-button>
<span>{{ date | goodDate }}</span>
```

`GoodLocaleService.t(key, parameters)` ersetzt benannte `{parameters}`. `date` und `number` verwenden Intl. `document.lang` und `document.dir` folgen der Auswahl; Arabisch aktiviert RTL. Die Sprachwahl erhält eine bereits passende Region, z. B. bleibt Englisch bei `en-GB`. Beim Wechsel auf Arabisch ist `ar-GB` die konfigurierte Standardregion.

Übersetzt sind die Studio-Oberfläche, Formulare, Beispielbedienung und gemeinsame Komponentenbeschriftungen. Originale Referenzartikel, Quellcode, Orts- und Personennamen sowie selbst eingegebene Inhalte werden nicht automatisch übersetzt. Die deutschen Regionalvarianten teilen sich den deutschen Textkatalog. Datumsfelder speichern weiterhin ISO-Werte; ein Locale-Wechsel ändert nur die Darstellung und erhält den FormControl-Wert.

## Prüfung

`npm run check:locales` prüft Locale-Codes, Regionen, Eigennamen, Regionalerhalt, Katalogkollisionen und die Abdeckung aller expliziten Studio-Textschlüssel in fünf Sprachen. Weitere Prüfungen: Katalog, fünf Anwendungsbeispiele, Theme-Aliase und Kontraste sowie Angular-Produktionsbuild. Browserprüfung: Avatar-Menü, Flaggen, Sprachmodus, regionale Datumsdarstellung, Formularwerterhalt, mobile Breiten und RTL.
