# GoodUI Workspace-Erweiterung

Diese Erweiterung ist Teil der GoodUI Angular-Library unter `angular/projects/goodui`. Die npm-Veröffentlichung von GoodUI und die ursprüngliche Penpot-Bibliothek wurden nicht verändert.

## Layoutvertrag

`GoodAppShell` begrenzt den Clientbereich auf die Viewport-Höhe. Ein über Angular Router eingesetzter Seitenhost verwendet `hostDirectives: [GoodFillHostDirective]`. `good-workspace` füllt diesen Bereich aus; Header und Footer bleiben sichtbar. Die Panels teilen den verbleibenden Bereich auf. `good-scroll-area`, Mail-Liste, Mail-Reader, Kalender und Karte verwalten ihre eigenen Scrollflächen. Die konsumierenden Beispiele verwenden ausschließlich registrierte GoodUI-Komponenten. CSS-Klassen, native Präsentationselemente und `calc(100vh - …)` gehören nicht in die Anwendungstemplates. Die Regel wird vor Start/Build automatisch geprüft. Neue Kompositions-APIs: [COMPOSITION.md](COMPOSITION.md).

Auf Mobilgeräten wird ein Panel angezeigt. `[(activePane)]` hält den sichtbaren Bereich in der Anwendung; standardmäßig bleiben zugängliche Panel-Schaltflächen oberhalb des Inhalts. Mit `navigation="commandbar"` übernimmt stattdessen die Commandbar die Bereichswahl. Listen- und Detailzustand bleiben beim Wechsel erhalten.

| Selektor | Aufgabe / wichtige Inputs |
| --- | --- |
| `[goodFillHost]` / `GoodFillHostDirective` | Flex-Höhenkette des Routenhosts, als Angular `hostDirective` verwenden |
| `good-workspace` | Begrenzt den Arbeitsbereich, `label`, `[(activePane)]` |
| `good-workspace-commandbar` | Gemeinsame Werkzeugleiste, mobile Bereichswahl und bedarfsweise Werkzeuge; API unten |
| `good-workspace-header` | Fester Titel und projizierte Aktionen, `title`, `eyebrow`, `icon`, `badge` |
| `good-workspace-body` | Desktop-Spalten und mobile Bereichswahl |
| `good-workspace-pane` | `value`, `label`, `size=navigation/list/main/inspector`, `padding` |
| `good-workspace-footer` | Fester sekundärer Status, `text` und projizierte Inhalte |
| `good-pane-header` | Fester Paneltitel und Filter, `title`, `count`, `[goodPaneActions]` |
| `good-scroll-area` | Eigenständige Scrollfläche mit `label` und `padding` |
| `good-stack` | Wiederverwendbare Zeilen-/Spalten-Komposition: `direction`, `gap`, `align`, `justify`, `padding`, `grow`, `wrap` |
| `good-nav-list` | Vertikale Navigation mit Icon/Farbe, Zähler und Beschreibung, `items`, `[(value)]`, `(activated)` auch bei erneutem Klick auf den aktuellen Eintrag |
| `good-info-card` | Ruhiger Informationsblock, `title`, `description`, `icon`, `tone` |
| `good-example-grid` | Responsive, verlinkte Beispielkarten, `items` |
| `good-example-source` | Tatsächlicher Template-/TS-Quellcode in einem Dialog, `title`, `templateCode`, `logicCode`, `[(open)]` |
| `good-message-list` | Scrollende Mail-Liste, `messages`, `[(selectedId)]`, `(messageOpened)`, `(starToggled)` |
| `good-message-reader` | Nachricht mit festen Werkzeugen und scrollendem Inhalt, `message`, `[goodMessageTools]`, projizierte Antwortaktionen |
| `good-route-map` | Schematische SVG-Karte: `routes`, `[(selectedId)]`, `origin`, `destination`, `progress`; Zoom/Pan und Tastatur |
| `good-route-option` | Wählbare Routenalternative: `route`, `selected`, `(chosen)` |
| `good-route-steps` | Wegbeschreibung mit aktivem Schritt, `steps`, `active` |
| `good-onboarding` | Geteilter, mobiler Formulararbeitsbereich |
| `good-onboarding-aside` | Marken-/Informationsbereich, `brandName`, `eyebrow`, `title`, `description`, `features` |
| `good-onboarding-content` | Begrenzte Formularbreite und eigene Scrollfläche |
| `good-step-indicator` | Semantische Fortschrittsanzeige, `steps`, `current` |

## Beispiele

- **Mail:** Ordner, Suche, gelesen/ungelesen, Sterne, Lesebereich, Archiv, Papierkorb mit Wiederherstellung sowie Rich-Text-Editor zum lokalen Speichern/Senden. Demo-Anhänge sind als solche gekennzeichnet. Kein IMAP/SMTP verbunden.
- **Navigation:** Verkehrsmittel, Start/Ziel, Alternativrouten, Zoom, Pan und animierte Demofahrt. Die SVG-Karte ist schematisch; Fahrzeiten/Distanzen sind Beispieldaten. Kein GPS oder externer Routing-Dienst.
- **Planner:** Kalenderfilter, Monatsnavigation, Tag/Woche/Monat/Liste, Terminanlage/-änderung, Drag-and-drop und Größenänderung; reversible Terminlöschung. Demo-Termine bleiben lokal im Browser.
- **Registrierung:** Drei Schritte, Angular Reactive Forms, erforderliche Felder, E-Mail-/Passwortprüfung, Länderwahl und Erfolgszustand. Es wird kein Konto angelegt; Passwörter werden nicht gespeichert oder übertragen.

`npm run check:examples` prüft die sechs konsumierenden Beispiele auf CSS-/Tailwind-Klassen und Viewport-Berechnungen. `npm run check` gleicht die Selektoren der Basis und der Erweiterung mit dem Katalog ab. Die Komponentenstyles liegen in `angular/projects/goodui/src/workspace.css` und `route-map.css`. Neue APIs werden durch `public-api.ts` exportiert.

## Precision-Edition

Indigo, Petrol und Kupfer sind die drei Akzentfarben. Graphit und Weiß bilden zusätzlich die neutralen Flächen. Aktionen, Organisation und Prioritäten besitzen feste Farbrollen in beiden Themes. Die App besitzt einen reduzierbaren Navigationsbereich und einen optionalen Mail-Inspektor. Er verwendet bestehende GoodUI-DetailList-Bausteine und erscheint mobil als vierter Arbeitsbereich. Die Basis-APIs bleiben erhalten; die gemeinsame kompakte Komponentendarstellung liegt in `angular/projects/goodui/src/appearance.css`; Studio-spezifische Regeln bleiben in `homepage/src/precision-theme.css`. Der Studio-Build enthält weiterhin Tailwind; die Beispiel-Templates benötigen keine eigenen Utility-Klassen.

Im Dark Mode verwenden dieselben drei Rollen Periwinkle, Jade und Apricot auf kühlen Carbon-Flächen. Die Farbrollen und bisherigen APIs bleiben erhalten. Die Palette in den Einstellungen folgt dem gewählten Theme.

## Erweiterbare Themes

`good-theme [theme]="selectedId"` ist die äußerste GoodUI-Wurzel. Optionales `mode` folgt sonst dem vorhandenen GoodThemeService. `good-theme-picker [(value)]="selectedId"` verwendet die Registry und zeigt zusätzliche Einträge automatisch an. Neue Paletten werden mit `provideGoodThemes([...])` oder `GoodThemeRegistry.register(...)` registriert. Die fünf Themes Carbon, Nord, Fruit Pop, High Contrast und Ink enthalten jeweils Hell/Dunkel sowie drei Akzentrollen. Siehe `THEMES.md` und `/components/themes`.

## Commandbar: mehr Platz für den Inhalt

`GoodWorkspaceCommandbarComponent` ergänzt die bestehenden GoodUI-APIs. `good-workspace-header`, die bisherigen Tabs und `good-action-bar` funktionieren unverändert. Der neue Baustein setzt auf vorhandene Buttons, Select, Dropdown und Modal. Die Auswahlliste folgt automatisch den vorhandenen Panels, einschließlich bedingt eingeblendeter Inspector-Panels. Die Standardnavigation bleibt `tabs`; zusammen mit einer Commandbar wird `navigation="commandbar"` gesetzt.

| Input / Output | Vertrag |
| --- | --- |
| `title` | Erforderlicher Arbeitsbereichstitel |
| `contextLabel` | Kompakter Kontext auf dem Desktop, z. B. Ordner und Trefferzahl |
| `primaryAction` | Optionales `GoodActionBarCommand`; sein `id` wird bei Aktivierung ausgegeben |
| `actions` | Vorhandene `GoodDropdownItem[]` für das Menü „Weitere Aktionen“ |
| `(actionSelected)` | ID der ausgelösten primären oder zusätzlichen Aktion |
| `toolsLabel` | Beschriftung der Werkzeugtaste und Dialogüberschrift; leer blendet die Taste aus |
| `activeTools` | Anzahl aktiver Filter/Suchbedingungen, visuell und im zugänglichen Namen |
| `toolsSummary` | Optionaler Hinweis zum Suchbereich |
| `toolsDoneLabel` | Dialog-Abschlussaktion, z. B. aktuelle Trefferzahl |
| `(toolsApplied)` | Abschlussaktion ausgelöst; die Anwendung kann z. B. zur Ergebnisliste wechseln |
| `(toolsReset)` | Anwendung setzt ihren Such-/Filterzustand zurück |
| `[goodWorkspaceTools]` | Projektion beliebiger GoodUI-Eingaben in den Werkzeugdialog |
| `toolsOpen` | Signal für programmatisches Öffnen/Schließen, auch über eine Template-Referenz |

```html
<good-workspace label="Postfach" navigation="commandbar" [(activePane)]="pane">
  <good-workspace-commandbar title="Mail" [contextLabel]="folderLabel()"
    [primaryAction]="composeAction" [actions]="moreActions"
    (actionSelected)="handleAction($event)"
    toolsLabel="Suche & Filter" [activeTools]="activeFilterCount()"
    (toolsReset)="resetFilters()">
    <good-stack goodWorkspaceTools gap="large">
      <good-input label="Suche" [showLabel]="true" type="search" [(value)]="query" />
      <good-select label="Status" [showLabel]="true" [options]="statuses" [(value)]="status" />
    </good-stack>
  </good-workspace-commandbar>
  <good-workspace-body>
    <good-workspace-pane value="list" label="Nachrichten" size="list">
      <!-- Listen-Komponente mit eigenem Scrollbereich -->
    </good-workspace-pane>
    <good-workspace-pane value="reader" label="Lesen" size="main">
      <!-- Detailansicht -->
    </good-workspace-pane>
  </good-workspace-body>
</good-workspace>
```

Mobil bleibt eine Leiste über dem Inhalt; das Werkzeugdialog erscheint am unteren Rand und nimmt geschlossen keine Inhaltshöhe ein. Escape, nativer Fokusfang und Fokusrückgabe übernimmt das vorhandene GoodModal. Bereichswahl und zusätzliche Aktionen verwenden die Tastaturverträge von GoodSelect und GoodDropdown. Die sichtbaren Aktionstasten erhalten mindestens 44 × 44 Pixel. Der Filterzustand liegt weiterhin in der Anwendung und bleibt beim Öffnen, Schließen und Bereichswechsel erhalten. Im Mailbeispiel zeigt die Abschlussaktion die Nachrichtenliste; ein Ordnerwechsel setzt Suche/Filter bewusst zurück.

Validierung: mobiler Browser-Test bei 390 × 844 Pixeln (Liste ab y=102, 684 Pixel Scrollfläche, kein horizontaler Seitenüberlauf; zusätzlich 320 Pixel Breite geprüft), Suche + Filter + Zurücksetzen, Escape/Fokusrückgabe, Bereichswahl und Inspector. Das ersetzt keine vollständige WCAG-Konformitätsprüfung.

## Responsive Arbeitsflächen für Planner und Navigation

Die Beispiele teilen jetzt einen einzelnen kompakten Kopf mit dem Mailclient. Auf Mobilgeräten beanspruchen zusätzliche Such-, Datums- oder Routenfelder geschlossen keine Höhe über der Hauptansicht. Planner: Datum öffnet die Planung, Vor/Zurück wechselt den Zeitraum, Plus legt einen Termin an. Navigation: ETA/Ziel öffnet Start, Ziel und Verkehrsmittel; das Listen-Symbol öffnet Alternativen und Wegbeschreibung; die Karte ist die Startansicht. Die Simulation bleibt über die primäre Aktion erreichbar. Zusätzliche Beispielköpfe, Bereichs-Tabs und erklärende Footer entfallen in diesen beiden Beispielen.

### Bestehendes `good-workspace-pane` erweitern

| API | Verhalten |
| --- | --- |
| `mobilePresentation="pane"` | Standard: bisheriger Austausch des mobilen Panels |
| `mobilePresentation="sheet"` | Desktop: normale Spalte. Mobil bis 760 px: natives modales Panel über der Hauptansicht |
| `sheetDoneLabel` | Beschriftung der Rückkehr zur Hauptansicht |
| `open()` | Öffnet das mobile Sheet bzw. fokussiert das Desktop-Panel |
| `sheetOpen()` | Aktueller mobiler Offen-Zustand, etwa für `aria-expanded` am Auslöser |

Das erste Panel mit `size="main"` bleibt mobil unter einem Sheet sichtbar. Seine Abmessungen und sein Scrollzustand bleiben erhalten. Schließen per Escape, Schließen-Taste oder Abschlussaktion stellt diesen Bereich wieder als aktives Panel her. Ein GoodScrollArea innerhalb des Sheets wird in dessen nativen Dialog-Scrollbereich integriert. Lange Werkzeugsammlungen scrollen innerhalb des begrenzten Sheets. Viewportwechsel verwenden denselben Anwendungszustand; es gibt keine doppelte mobile/desktop Datenhaltung.

```html
<good-workspace-pane #planning value="overview" label="Kalender & Ansicht"
  size="navigation" mobilePresentation="sheet" sheetDoneLabel="Kalender anzeigen">
  <good-scroll-area label="Kalenderoptionen">…</good-scroll-area>
</good-workspace-pane>
```

### Commandbar-Ergänzungen

| API | Verhalten |
| --- | --- |
| `contextAction` | Optionales GoodActionBarCommand für einen aussagekräftigen Kontext-Auslöser, etwa Datum oder ETA/Ziel; ersetzt mobil die Panel-Auswahlliste |
| `contextExpanded`, `contextPopup` | Zugänglicher Zustand bzw. Popup-Typ dieses Auslösers |
| `[goodWorkspaceQuickActions]` | Projektion direkt erreichbarer Aktionen wie Vor/Zurück oder Wegbeschreibung |
| `showToolsTrigger` | Standard `true`; bei `false` bleibt der vorhandene Werkzeugdialog programmatisch erreichbar |
| `toolsIcon` | Optionales GoodButtonIcon statt des Standards Suchsymbol |

Ein `activeTools`-Zähler wird auch bei einem Kontext-Auslöser sichtbar und zugänglich ausgegeben. Die vorhandenen Mail-APIs und Standardnavigation funktionieren weiterhin.

### Kalender mit externen Werkzeugen

`GoodCalendarComponent.showToolbar` ist standardmäßig `true`. Mit `[showToolbar]="false"` übernimmt die umgebende Commandbar die Bedienung. Die bisherigen `date`-/`view`-Modelle und `navigate()`, `setView()` sowie Terminereignisse bleiben nutzbar. Es wird keine zweite Kalenderlogik eingeführt.

`showEmptyAllDay` ist standardmäßig `true`. Mit `false` entfällt eine leere Ganztagszeile; vorhandene Ganztagstermine werden weiterhin automatisch angezeigt. `showDayStrip` bleibt separat einstellbar. Das Planner-Beispiel nutzt mobil zunächst die Tagesansicht; Woche, Monat und Agenda bleiben über das Planungs-Panel erreichbar. Eine breite Wochenansicht scrollt innerhalb des Kalenders und erweitert nicht die Seite.

Die konsumierenden Beispiele benötigen weiterhin keine CSS-Klassen oder Tailwind-Klassen. Alle Ergänzungen liegen in den GoodUI-Komponenten dieser Quellcode-Edition; npm und Penpot wurden nicht verändert.

### Verifikation dieser Umsetzung

Browserprüfung bei 390 × 844 und 320 × 740 Pixeln: Kalender bzw. Karte beginnen bei y=102; die Hauptansicht ist 684 bzw. 580 Pixel hoch. Der Arbeitsbereichskopf ist 53 Pixel hoch. Kein horizontaler Seitenüberlauf; die Wochenansicht scrollt bei Bedarf innerhalb des Kalenderbereichs. Zusätzlich geprüft: Zeitraumnavigation, Tag/Monat/Woche, Auswahl einer Alternativroute, Verkehrsmittel und Ziel, Simulation starten/pausieren, Escape/Fokusrückgabe, verschachtelte Terminbearbeitung, Wechsel eines geöffneten Panels zwischen mobiler und Desktopbreite. Desktop zeigt die Seitenspalten gleichzeitig; bestehende Mail-Panels und die originale Kalender-Werkzeugleiste bleiben funktionsfähig. Dies ist keine vollständige WCAG-Konformitätsprüfung.


## Patientenanlage als fünftes Beispiel

`/showcase/patients` komponiert GoodWorkspace, eine GoodScrollArea, ein natives `form[goodForm]`, GoodGroup, GoodFormRow und vorhandene Eingabekomponenten mit Angular Reactive Forms. Der Editor benötigt keine eigenen CSS-/Tailwind-Klassen. Eine einzige Scrollfläche enthält den gesamten Formularbogen.

### Durchgehender Formularbogen

`form[goodForm] appearance="sheet"` ergänzt den bestehenden Vertrag optional. Die bisherige Standarddarstellung bleibt erhalten. Der Formularbogen erhält eine zentrierte maximale Breite von 60 rem, gleichmäßige Innenabstände, leicht gefüllte Eingabeflächen und gemeinsame Abschnittskanten. Vorhandene GoodGroup-Titel werden als einheitliche Abschnittsüberschriften mit einer feinen Trennlinie dargestellt. Die normalen GoodFormRows bilden zwei gleich breite Spalten. Unter 500 px Containerbreite gilt weiterhin ihr regulärer Umbruch in eine Spalte.

Die sieben Abschnitte stehen untereinander: Personalien, Kontaktdaten, Adresse, Versicherung, Abrechnung, medizinische Stammdaten und Zuordnung/Verwaltung. Sämtliche bisherigen Hauptformularfelder bleiben erhalten und stehen offen. Das Beispiel enthält keine GoodExpandable-Bereiche mehr. Die bisherigen zusätzlichen Modalansichten für Hauptversicherung, Bankverbindung, Risiken, Biometrie und weitere Hinweise bleiben über ihre beschrifteten Aktionen erreichbar.

Die normale Eingabefläche ist 44 px hoch. Beschriftungen, Inhalte und Fehlermeldungen behalten ihre zugänglichen Zuordnungen. Fehlermeldungen vergrößern eine Zeile nach unten, während die Oberkanten der benachbarten Felder stabil bleiben. High Contrast erhält seine kontrastreichen Flächen und Konturen. Bestehende Themes, Registry und Komponentenlogik werden nicht umgebaut. Die äußere GoodTheme-Wurzel wird auf Vollbild-Clientrouten fest im Viewport verankert; ihr Clipping hält den Rahmen auch beim Fokussieren entfernter Felder stabil. Die innere GoodScrollArea bleibt der einzige Formular-Scrollbereich.

Pflichtfelder sind Vorname, Nachname und Geburtsdatum, bei gesetzlicher Versicherung außerdem die Kasse. Die Übernahme zeigt eine lokale Demo-Zusammenfassung. Eingaben werden nicht übertragen und nicht dauerhaft gespeichert. Die Chipkartensimulation ergänzt nur fiktive Versicherungsdaten; andere Eingaben werden erhalten. Das Beispiel ist keine produktive Praxis- oder Abrechnungssoftware.

```html
<good-scroll-area label="Aufnahmeformular" padding="content">
  <form goodForm appearance="sheet" density="compact" [formGroup]="form">
    <good-group title="Personalien" appearance="plain">
      <good-form-row>
        <good-form-field><!-- Vorname --></good-form-field>
        <good-form-field><!-- Nachname --></good-form-field>
      </good-form-row>
    </good-group>
  </form>
</good-scroll-area>
```


### Verifikation

Produktionsbuild sowie Komponenten-/Beispielprüfungen erfolgreich (164 Selektoren, 68 Familien). Der Feldvergleich vor/nach der Umordnung erhält alle 52 FormControl-Bindungen des Hauptformulars ohne Duplikate; die readonly-Biometrieanzeige und Zusatzdialoge bleiben separat bestehen. Sieben Hauptabschnitte, keine GoodExpandable-Bereiche im Formular.

Browserprüfung am Desktop in Hell/Dunkel: sämtliche Abschnitte haben dieselbe linke Kante und Breite; die regulären Feldpaare messen jeweils 444 px bei 960 px Formularbreite. Bei 320 × 740 und 390 × 844 Pixeln gelten einspaltige Zeilen, ein gemeinsamer Formular-Scrollbereich und kein horizontaler Überlauf. Geprüft: fester Clientrahmen auch beim Fokuswechsel zu entfernten Feldern, stabile benachbarte Eingabekanten bei einseitigen Fehlermeldungen, Fehlerfokus, Haupt-/Abschlussknopf, fiktive Anlage, Selbstzahler ohne Kassenpflicht, Biometriedialog sowie High Contrast bei 320 Pixeln. Mailclient bleibt eine begrenzte Clientansicht; Introduction verwendet weiterhin den normalen Seitenrahmen.

`check:themes` prüft zusätzlich 20 Text-/Platzhalterpaare auf den gefüllten Sheet-Flächen aller fünf Themes in beiden Modi mit mindestens 4,5:1. Dies ist keine vollständige WCAG-Konformitätsprüfung.

## Mail-Panes und zugängliche Eingaben

Der Mailclient verwendet den vorhandenen GoodResizable: ab 1280 px nebeneinander, darunter übereinander. Die Trennlinie ist verschiebbar und per Tastatur bedienbar; „Bereiche anpassen“ bietet eine Alternative ohne Ziehen. Getrennte Größen je Ausrichtung, F6-Bereichswechsel und Pfeiltasten in der Nachrichtenliste.

GoodInput und GoodTextarea ergänzen `helpText`, `errorText`, `ariaDescription`, `labelledBy`, `controlTabIndex`, `shortcut` und `shortcutEnabled`. GoodForm bietet optional `focusInvalidOnSubmit`. Vorhandene CVAs und APIs bleiben bestehen. Details, WCAG-Bezug und Prüfgrenzen in [ACCESSIBILITY.md](ACCESSIBILITY.md); Live-Beispiel unter `/components/accessibility`.

## Verstellbare Seitenbereiche

Navigation und Planner verwenden `good-workspace-body layout="split"` mit einem bestehenden `good-resizable` und zwei `good-resizable-pane`-Komponenten. Die Workspace-Panes bleiben darin erhalten; der Workspace erkennt auch verschachtelte Panels für Navigation und Bereichswahl.

`GoodResizable.collapseStartBelow` ist optional (Standard 0). Unter dieser Viewportbreite beanspruchen erster Bereich und Trennlinie keinen Platz. Der projizierte Komponentenbaum bleibt erhalten, damit ein `good-workspace-pane mobilePresentation="sheet"` weiterhin sein modales Werkzeugpanel öffnen kann. Die Aufteilung wird dabei nicht überschrieben; ab der Desktopbreite gilt wieder der vorherige Wert. Diese Option ist für solche Sheet-Seitenbereiche gedacht, nicht zum ersatzlosen Verbergen wichtiger Inhalte.

Beide Beispiele verwenden `orientation="horizontal"`, `[collapseStartBelow]="761"`, `handle="line"`, Grenzen 24–55 Prozent und `[(split)]`. Pfeiltasten, Umschalt, Pos1/Ende, Doppelklick-Reset sowie zugängliche Separatorwerte stammen unverändert aus GoodResizable.
