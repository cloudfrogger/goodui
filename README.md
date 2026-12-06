# GoodUI Angular Library und Homepage

GoodUI ist eine wiederverwendbare Angular-21.2-Library. Die aktuelle Studio-Oberfläche mit allen Beispielen liegt separat unter `homepage/` und verwendet das gebaute Paket `@cloudfrogger/goodui`. Alle 185 Selektoren, 76 Komponentenfamilien und neun Anwendungsbeispiele bleiben erhalten.

## Lokal starten

Node.js 22.12+ oder 24 verwenden. Beim ersten Start installiert `setup` beide Projekte anhand ihrer Lockfiles und baut die Library:

```sh
npm run setup
npm start
```

Die Homepage läuft unter http://localhost:4200. Die Bibliothek wird vor dem Start gebaut. Bei Änderungen an der Bibliothek den Homepage-Devserver stoppen, `npm run build:lib` und `npm --prefix homepage ci --install-links` ausführen und den Server neu starten. Die lokale Paketabhängigkeit wird als Kopie installiert. Änderungen an Homepage-Dateien lädt Angular automatisch nach.

```sh
npm run build:lib       # Angular-Paket: angular/dist/goodui/
npm run build:homepage  # Library + Produktionsbuild: homepage/dist/
npm run build          # identisch mit build:homepage
npm run pack:lib        # installierbares .tgz, keine Veröffentlichung
npm run check:boundaries
npm run check:package   # gebautes Paket in getrenntem Angular-Consumer prüfen
```

Nach `setup` funktioniert auch `npm --prefix homepage start`. Die Homepage ist ein eigenes Angular-Projekt mit eigenem `package.json` und Lockfile. Ihre lokale Paketabhängigkeit zeigt auf `file:../angular/dist/goodui`; es gibt keinen TypeScript-Alias auf Library-Quellen.

## Library in einer anderen Anwendung verwenden

Das mit `npm run pack:lib` erzeugte Archiv installieren und das fertige CSS einmal global einbinden:

```sh
npm install /pfad/zur/cloudfrogger-goodui-0.0.104.tgz
```

```css
@import "@cloudfrogger/goodui/styles.css";
```

Standalone-Komponenten und `provideGoodUI()` werden aus `@cloudfrogger/goodui` importiert. Das Paket enthält Angular Partial Compilation, Typdefinitionen, alle Komponentenstyles, die aktuelle kompakte Darstellung und Themes sowie den passenden PDF-Worker. Consumer benötigen weder Tailwind noch Homepage-Dateien. Die reine Token-Datei ist separat unter `@cloudfrogger/goodui/tokens.css` exportiert. Einstieg und Beispiel: [Library-README](angular/projects/goodui/README.md).

Version `0.0.104` ergänzt den QReport-Designer in der Library und der separat gebauten Homepage. SSR/Hydration und eine vollständige Accessibility-Konformität sind nicht nachgewiesen.

## Aufbau

- `angular/projects/goodui/src/lib/`: wiederverwendbare Controls, Layout, Interaktion und Datenverträge.
- `angular/projects/goodui/src/public-api.ts`: öffentliche Paket-API.
- `angular/projects/goodui/src/*.css`: Framework-CSS und gemeinsame Darstellung; `appearance.css` enthält die aus den bisherigen Studio-Themes übernommenen generischen Regeln.
- `angular/projects/goodui/ng-package.json`: Angular-Paketdistribution mit CSS-, Token-, README- und Lizenzdateien.
- `homepage/src/app/`: Studio-Shell, Katalog, Live-Dokumentation und Demo-Adapter.
- `homepage/src/app/examples/`: Komponenten-only-Beispiele; fachliche Daten bleiben hier.
- `homepage/src/reference/`: bisherige interaktive Referenzseiten.
- `homepage/src/*theme.css`: verbleibende Studio-/Seitenanpassungen; gemeinsame Komponentenregeln liegen in der Library.
- `homepage/public/goodui-catalog.json`: öffentlicher Selektorkatalog.
- `upstream/catalog-index.json`: unveränderte Referenz der 137 Basis-Selektoren; `workspace-extension.json` ergänzt die aktuellen 48 Erweiterungen.
- `scripts/`: Buildvorbereitung, Komponenten-, Katalog-, Architektur- und Paketprüfungen.
- `old-ingore-this/`: frühere Projektstruktur als historische Referenz; wird nicht gebaut oder paketiert.

Die Tailwind-Verarbeitung der Homepage ist in `homepage/.postcssrc.json` konfiguriert. CSS-Imports stehen vor `@source`; die Klassensuche ist auf Homepage-Dateien beschränkt. Die Library baut ihr CSS separat, einschließlich ihrer internen Utility-Klassen. Der PDF-Worker und die Beispiel-Quellcodeansichten werden automatisch erzeugt und nicht manuell bearbeitet.

Die Homepage verwendet weiterhin Hash-Routing für statisches Hosting. Bestehende Hosting-Identität und Audience werden nicht geändert.

## Container und CI

```sh
docker build -f deploy/Dockerfile -t goodui:local .
docker run --rm -p 127.0.0.1:8080:8080 goodui:local
```

Das Image enthält ausschließlich den Produktionsbuild der Homepage und läuft mit dem bisherigen nginx-Benutzer auf Port 8080. `/healthz` dient als Healthcheck. Der Docker-Kontext schließt lokale Alt-Kopien, Abhängigkeiten, Buildausgaben und npm-Zugangsdaten aus.

Die lokale Library-Abhängigkeit der Homepage wird als Paket installiert. `homepage/.npmrc` setzt dafür `install-links=true`; CI-Befehle setzen `--install-links` ausdrücklich, damit npm 9 und die npm-Version des Node-22-Images dieselbe Lockfile-Semantik verwenden. `npm run check:all` führt alle bestehenden Struktur-/Verhaltensprüfungen einschließlich der Deployment-Skripttests aus.

Der Push auf `master` startet wie zuvor den Drone-Imagebuild und den vorhandenen Kubernetes-Rollout. npm-Veröffentlichungen bleiben an einen stabilen Release-Tag mit passender Paketversion und veröffentlichter GitHub-Release gebunden. GitHub-Release-Assets enthalten das installierbare Library-Archiv statt der nicht mehr vorhandenen alten AI-Archive.

## Verhalten

Workspace-Projekte lassen sich erstellen, bearbeiten, nach Status filtern, durchsuchen und als CSV exportieren. Projekte, Akzentfarbe, Dichte und Tabellenmodus bleiben lokal im Browser erhalten. Diagrammdaten sind ausdrücklich Beispieldaten. Es ist kein Backend angebunden.

Auf Desktop erscheinen Projekte als sortierbare Tabelle. Auf Mobilgeräten werden dieselben Felder in kompakten zweispaltigen Datensatzblöcken dargestellt. In den Einstellungen lässt sich alternativ die horizontal scrollbar bleibende Tabelle wählen. Navigation und Dialoge sind für kleine Bildschirme angepasst. Alle Komponentenfamilien sind über Katalog und globale Suche erreichbar.

Die neue Oberfläche ist deutsch; die übernommenen technischen Referenzbeispiele bleiben englisch. Die aktuelle GoodUI-Implementierung bildet jetzt die Library; die ursprüngliche Penpot-Bibliothek bleibt unverändert.

## QReport Reportdesigner

Der neue `good-qreport` liegt im aktuellen Entwicklungsstand: Millimeterpapier mit Linealen, verkettete Bänder, Datenbindungen, Text/Bild/Form/Code-39/QR/SVG, Eigenschafteneditor und Command-Historie mit Undo/Redo. Die Seiteneinstellungen bieten DPI, Farbraum, Standard-Papier-/Umschlagformate, mm/cm/inch und den regionalen Locale-Selektor. Beispiel: `/showcase/qreport`; Live-Dokumentation und Schema-Download: `/components/qreport`. API, Modell und Ausführungsregeln stehen in [QREPORT.md](QREPORT.md). Der Reportdesigner ist ab Version `0.0.104` enthalten.

## Anwendungsbeispiele und Vollflächen-Layouts

Unter **Beispiele** stehen ein Mailclient, eine Navi-Demo, ein Kalender/Planner, eine dreistufige Registrierung, eine Patientenanlage, eine Patientenakte, ein Konfigurationsformular, ein Chat und der Reportdesigner zur Verfügung. Die konsumierenden Templates verwenden ausschließlich registrierte GoodUI-Komponenten und Angular-Kontrollfluss. Natives Präsentations-Markup sowie eigene CSS-/Tailwind-Klassen sind ausgeschlossen und werden vor jedem Start und Build geprüft. Wiederverwendbare Layout- und Inhaltsbausteine übernehmen die Darstellung. Mail und Planner speichern Demodaten lokal; Navigation und Registrierung verwenden keine externen Dienste.

`WORKSPACE-COMPONENTS.md` dokumentiert die neuen Bausteine und den Layoutvertrag. Der npm-Veröffentlichungsablauf und die ursprüngliche Penpot-Bibliothek bleiben unverändert. Über das Code-Symbol in jedem Beispiel lässt sich der tatsächliche Template- und TypeScript-Code öffnen. Diese Codeansicht wird vor Start/Build automatisch aus den Quelldateien erzeugt.

## Herkunft und Lizenz

GoodUI: https://github.com/cloudfrogger/goodui

Basis: Version 0.0.102, Commit `a045e5176bc9448a1e17b4c254fd9d00b2ef8c05`.

MIT-Lizenz und Copyright: Cloudfrogger, Inc. Siehe `LICENSE-GoodUI`. Weitere mitgelieferte Hinweise unter `homepage/public/` bleiben erhalten.

## Prüfung

Library, Homepage und ein getrennt installierter Archiv-Consumer wurden nach der Strukturumstellung gebaut. Die Homepage wurde mit allen Beispielen bei Desktop, 390 und 320 px sowie Ink/dunkel/RTL geprüft. Prüfdetails und Grenzen stehen in [FRAMEWORK-REVIEW.md](FRAMEWORK-REVIEW.md). Drone und GitHub Actions verwenden dieselben aktuellen Library-/Homepage-Befehle. Der Container-Build installiert die Root-Toolchain, baut die Library, installiert die Homepage mit `--install-links` und übernimmt `homepage/dist/` in das nginx-Image.


Der Angular-Produktionsbuild kompiliert alle Komponenten und lazy geladenen Referenzseiten. `npm run check` gleicht alle öffentlichen Selektoren mit dem ursprünglichen Katalog ab und prüft die zugehörigen Routen. Manuell im Browser geprüft: Projektvalidierung, Anlage und Bearbeitung, Projekt- und Komponentensuche, Select-Auswahl, Hell-/Dunkelmodus sowie die Darstellung bei Desktop- und 390-Pixel-Viewportbreite.

## Precision Edition

The shared appearance in `angular/projects/goodui/src/appearance.css` and Studio adapters in `homepage/src/precision-theme.css` uses three chromatic accents: indigo (#5955d8) for primary actions, petrol (#147d86) for organization, and copper (#a55833) for attention. Graphite and white remain independent neutral surfaces. Each accent includes light/dark foreground and soft-surface roles. Compact spacing is applied to chrome, workspaces, controls, tables, and messages. Component logic and public base APIs are preserved. Semantic errors retain their distinct error styling. The Studio build still uses Tailwind internally; consuming example templates require no Tailwind classes.

Desktop navigation can collapse to a 64 px icon rail. Its state is stored locally. Mail has an optional fourth details pane built from the existing GoodUI DetailList; on mobile it participates in the same panel switcher. Workspace headers and footers remain outside their internal scroll regions. Example cards now show schematic application previews rather than decorative icon blocks.

Planner colors follow categories consistently, including existing locally saved events: Team/Personal → petrol, Design → indigo, Focus → copper. Calendar names, status labels, selected states, and star buttons retain their non-color indicators. Mail stars use copper, navigation uses petrol, selected messages and primary actions use indigo. The route map uses petrol for water and positioning, indigo for the active route, and copper for the alternative.

### Dark palette

Carbon dark mode uses cool carbon surfaces (canvas #0d1118, navigation #111720, surface #181f2b), periwinkle #93a6ff, jade #5fd0b4, and apricot #e2ad83. Readable ink/soft-surface pairs are independent of filled accents. The settings swatches name the active theme's palette. The light palette and layout geometry are unchanged.

## Extensible theme selection

`good-theme` is the outermost GoodUI element. Its `theme` input selects a registry entry; optional `mode` accepts light/dark/system and otherwise follows the existing GoodThemeService. Carbon, Nord, Fruit Pop, High Contrast, and Ink each have light/dark palettes. The avatar submenu contains the theme selector, appearance switch and locale selector. The settings page uses the reusable `good-theme-picker`. The app stores the selected ID locally. Register new definitions with `provideGoodThemes([definition])` or `GoodThemeRegistry.register(definition)`; the picker updates automatically. Root token updates also reach dialogs and overlays. Unknown names fall back to Carbon. Duplicate IDs and malformed palettes are rejected. Use one outer theme root per document.

See `THEMES.md` and the interactive `/components/themes` guide. Run `npm run check:themes` for registration, fallback, token aliases and 72 preset contrast pairs.

## Kompakte Arbeitsbereiche

Der Mailclient verwendet `good-workspace-commandbar`: eine gemeinsame Leiste für Ansicht, Suche/Filter, primäre Aktion und Überlaufmenü. Mobil entfallen die zusätzlichen Panel-Tabs (`navigation="commandbar"`). Werkzeuge öffnen sich im bestehenden GoodUI-Dialog; aktive Filter bleiben über einen Zähler sichtbar. API und Beispiel: [WORKSPACE-COMPONENTS.md](./WORKSPACE-COMPONENTS.md).

Introduction und WCAG 2.2 / ISO 40500 sind unter „Grundlagen“ wieder direkt verlinkt. Die WCAG-Seite dokumentiert den vorhandenen Unterstützungsstand, keine Zertifizierung der neuen Anwendung.

Planner und Navigation verwenden jetzt dieselbe Commandbar und responsive Workspace-Panels: Desktop-Seitenspalten werden mobil zu bedarfsweise geöffneten Sheets über dem Hauptinhalt. Der Planner steuert den bestehenden GoodCalendar über seine bisherigen Modelle und Methoden; die interne Toolbar ist optional. Navigation beginnt mit der Karte, Start/Ziel und Wegbeschreibung liegen in getrennten Panels. Details und API-Verträge stehen in WORKSPACE-COMPONENTS.md.

Aubergine wurde durch **High Contrast** ersetzt. Das Theme unterstützt starke Hell-/Dunkel-Kontraste, sichtbaren Tastaturfokus, größere Beschriftungen und CSS-System-Kontrastfarben. Der Build prüft die definierten Textpaare auf mindestens 7:1; Prüfumfang und offene Punkte stehen in [ACCESSIBILITY-HIGH-CONTRAST.md](./ACCESSIBILITY-HIGH-CONTRAST.md). Das ist keine Zertifizierung der gesamten Anwendung.


## Patientenanlage

Das fünfte Anwendungsbeispiel (`/showcase/patients`) ist ein durchgehender, zentrierter Formularbogen. Die sieben Abschnitte Personalien, Kontaktdaten, Adresse, Versicherung, Abrechnung, medizinische Stammdaten und Zuordnung/Verwaltung folgen derselben Breite und denselben Feldkanten. Feldpaare verwenden zwei gleich breite Spalten; schmale Ansichten wechseln in eine Spalte. Alle bisherigen Hauptformularfelder stehen offen im Dokumentfluss. Es gibt keine Klappbereiche und keine getrennten Scrollspalten. Die gemeinsame Commandbar hält Speichern erreichbar; am Formularende stehen Abbrechen und Übernehmen erneut bereit. Die Darstellung wird ausschließlich über die optionale GoodUI-Formvariante `appearance="sheet"` gesteuert.

Bankverbindung, Hauptversicherung, Risikofaktoren, Biometrie und weitere Hinweise öffnen im bestehenden GoodModal. Die Chipkartenaktion ist eindeutig als Simulation markiert und lädt ausschließlich fiktive Daten. Pflichtfelder und Datentypen werden geprüft; die Übernahme erzeugt eine Demo-Zusammenfassung. Eingaben werden weder übertragen noch in LocalStorage, SessionStorage oder einer Datenbank gespeichert. Beim Verlassen/Neuladen gehen sie verloren. Das Beispiel ist keine Praxissoftware, Abrechnung oder medizinische Beratung. Das Referenzbild und seine Patientendaten sind nicht Bestandteil des Projekts oder Exports.

GoodFormRow unterstützt additiv `distribution="wide-start"` bzw. `wide-end` für zweispaltige Felder mit 3:1-/1:3-Verteilung; Standard bleibt `equal`, der vorhandene mobile Umbruch bleibt erhalten. Der Beispielkatalog unterstützt zusätzlich die generische Formularvorschau `tone="record"`.

## Languages and regional formats

The avatar menu switches theme and locale without navigation or reloading the application. The UI supports German, English, Hungarian, French and Arabic, with eight region-specific locales including the explicitly configured `ar-GB`. German UI messages are shared by Germany, Austria and Switzerland; dates, numbers and country names use the selected regional locale. Arabic sets the document to RTL. Selection is stored locally; changing it does not reset current forms.

`good-select-locale` supports `mode="language"` (endonyms and English names, no flags) and `mode="locale"` (region flags and language labels), configurable option lists, `[(value)]` and Angular forms. See [LOCALES.md](LOCALES.md) and `/components/locales`. Application UI and shared controls are translated; original reference prose, example source code and user-authored content retain their source language.

Validation: `npm run check:locales`, `npm run check`, `npm run check:examples`, `npm run check:themes`, `npm run build`.

## Mail-Panes und zugängliche Eingaben

Der Mailclient verwendet den vorhandenen GoodResizable: ab 1280 px nebeneinander, darunter übereinander. Die Trennlinie ist verschiebbar und per Tastatur bedienbar; „Bereiche anpassen“ bietet eine Alternative ohne Ziehen. Getrennte Größen je Ausrichtung, F6-Bereichswechsel und Pfeiltasten in der Nachrichtenliste.

GoodInput und GoodTextarea ergänzen `helpText`, `errorText`, `ariaDescription`, `labelledBy`, `controlTabIndex`, `shortcut` und `shortcutEnabled`. GoodForm bietet optional `focusInvalidOnSubmit`. Vorhandene CVAs und APIs bleiben bestehen. Details, WCAG-Bezug und Prüfgrenzen in [ACCESSIBILITY.md](ACCESSIBILITY.md); Live-Beispiel unter `/components/accessibility`.

## Komponentenbasierte Komposition

`good-metric` und `good-metric-group` vereinheitlichen Werte mit Einheiten und sprachabhängiger Zahlenformatierung. `good-detail-item` erstellt semantische Detailzeilen ohne natives Markup im Anwendungstemplate. `good-form` kapselt das native Formular und integriert Angular Reactive Forms. Bestehende GoodUI-Direktiven bleiben erhalten. APIs, Beispiele und Richtlinie: [COMPOSITION.md](COMPOSITION.md); interaktive Dokumentation unter `/components/composition`.

`npm run check:examples` prüft die tatsächlichen Angular-Templates per AST auf registrierte Komponenten, Darstellungsattribute und CSS-Bindungen. Der Generator für die Quellcodeansicht ruft dieselbe Prüfung automatisch vor Start und Build auf. `npm run check:composition` prüft die Zahlenformatierung und den Erhalt aller 52 Hauptformularfelder.

## Passwortfeld und verstellbare Arbeitsbereiche

`good-input-password` ergänzt CVA-/Validator-Integration, lokale Stärkeschätzung, kombinierbare Regeln und eine optional freigeschaltete Aufdecken-Taste. Im Katalog unter `/components/password` lassen sich Länge, Entropie und zusammengesetzte Regeln ausprobieren. Die Registrierung verwendet denselben Baustein. API und Grenzen: [PASSWORD-INPUT.md](PASSWORD-INPUT.md), Prüfung: `npm run check:password`.

Navigation und Planner verwenden den bestehenden GoodResizable, mit begrenzten, per Maus oder Tastatur verstellbaren Seitenbereichen. Unter 761 px behält `collapseStartBelow` die Hauptfläche vollständig sichtbar und die Werkzeuge in ihren GoodUI-Sheets. Die Desktop-Aufteilung bleibt beim Viewportwechsel erhalten.

## Patientenakte und Tabellen

Das sechste Beispiel `/showcase/patient-record` zeigt einen durchgehenden Patientenverlauf aus Behandlungs- und Gesprächsnotizen, Rechnungen, Zahlungen und Dokumentverweisen. Volltexte bleiben im Verlauf sichtbar. Datum, Eintragsart, Text und Zustand sind kombinierbar filterbar. Die Standardgruppierung folgt Behandlungstagen; Art und ungegliederter Verlauf sind ebenfalls wählbar. Entwürfe können bearbeitet, neue Notizen/Rechnungen und zugeordnete Demozahlungen erfasst werden. Die Daten sind ausdrücklich fiktiv und bleiben nur im Speicher der Ansicht.

`good-basic-table` bietet eine kleine `key`-/`label`-Spalten-API. `good-advanced-table` und `good-table` verwenden identischen Code. Gemeinsame Formate, Spaltenauswahl, Spaltenbreiten und mobile Datensatzdarstellung sind additive Funktionen. Live-Dokumentation: `/components/table-composition`, ursprüngliche Referenz unverändert unter `/components/tables`. API und Grenzen: [TABLES-AND-PATIENT-RECORD.md](TABLES-AND-PATIENT-RECORD.md).

Prüfung: `npm run check:record-table`, bestehende Katalog-/Kompositions-/Locale-Prüfungen und Produktionsbuild.

## Mobile Navigation und farbige Reiter

Die mobile Leiste ist jetzt `good-mobile-navigation`, konfiguriert durch `good-mobile-navigation-item` oder ein typisiertes Array. Standard-, Pillen- und Symbolvarianten teilen native Navigation, Router-Zuordnung, Zähler und eine gemessene Platzreservierung. Alte `.mobile-bottom`-Styles sind entfernt.

Die Aktenansicht nutzt unveränderliche `good-record-markers`: kleine farbige Blöcke mit zugänglichen Beschriftungen, anwendungsseitigen Standardwerten und ausdrücklichen Ausnahmen je Eintrag. Blau, Türkis und Amber bleiben auch im Ink-Theme farbig. APIs und Beispiele: [MOBILE-NAVIGATION-AND-MARKERS.md](MOBILE-NAVIGATION-AND-MARKERS.md), Live-Katalog unter `/components/mobile-navigation` und `/components/record-markers`. Prüfung: `npm run check:navigation-markers`.

## Mail, Chat und Konfigurationsformulare

Der Mail-Editor liegt unter `/showcase/mail/compose` als eigene Vollansicht mit Cc/Bcc, Originalzitat, gemeinsamen Anhängen und wieder aufnehmbaren lokalen Entwürfen. `/showcase/environment` überträgt das Konfigurationsformular der Vorlage in native GoodUI-Auswahlkarten und Formularbausteine. `/showcase/chat` zeigt denselben wiederverwendbaren Chat als Assistentenansicht und Messenger mit Bildern, Zitaten, Code, Links und Anhängen.

API und Beispiele: [COMMUNICATION-COMPONENTS.md](COMMUNICATION-COMPONENTS.md). Arbeitsregeln und Projektstand: [AGENTS.md](AGENTS.md). Architekturbeurteilung und Grenzen: [FRAMEWORK-REVIEW.md](FRAMEWORK-REVIEW.md). Prüfung der Inhalts- und Dateigrenzen: `npm run check:communication`. Die Demos versenden keine E-Mails, verbinden kein KI-Modell und verändern keine Cloud-Ressourcen.
