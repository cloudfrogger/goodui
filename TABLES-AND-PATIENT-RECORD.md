# Tabellen und Patientenakte

## Eine Implementierung, zwei Einstiege

`good-table` bleibt erhalten. Der neue Selektor `good-advanced-table` und der Import `GoodAdvancedTableComponent` sind ausdrücklich benannte Aliase derselben Angular-Komponente. Es gibt keine zweite Tabellen-Engine, kein kopiertes Rendering und keine neue Paketabhängigkeit. Bestehende Spalten, Zellen-Templates, Gruppen, Auswahl, Sortierung, Suche und Client-/Server-/Cursor-Pagination bleiben nutzbar.

`good-basic-table` bildet die gewöhnliche Tabelle mit einer kleinen typisierten Spalten-API auf diesen Kern ab:

```ts
interface Row {name:string; amount:number;}
columns: GoodBasicTableColumn<Row>[] = [
  {key:'name', label:'Position'},
  {key:'amount', label:'Betrag', format:'currency', currency:'EUR'}
];
```

```html
<good-basic-table [data]="rows" [columns]="columns" label="Positionen" />
```

Zusätzlich optional: `sortable`, `align` und `width` je einfacher Spalte; `title`, `tableStyle`, `frameAppearance`, `fillHeight`, `mobileLayout` und `emptyMessage` an der Tabelle. Ohne Konfiguration erscheinen keine Suche, Pagination oder Spaltenwerkzeuge. Projizierte `ng-template[goodTableCell]` bleiben auch in Basic nutzbar; Basic reicht die Templates an den gemeinsamen Renderer weiter. Komplexere Tabellen nutzen direkt die Advanced-API.

## Gemeinsame Erweiterungen

| API | Verhalten |
| --- | --- |
| `meta.format` | `text`, `number`, `currency`, `date`, `datetime`, `time`; Formatierung über aktive GoodLocale |
| `meta.currency` | Währungscode, Standard EUR bei `format='currency'` |
| `meta.minimumFractionDigits`, `maximumFractionDigits` | Optionales Zahlenformat |
| `meta.width`, `minWidth`, `maxWidth` | Spaltenbreiten und Grenzen in Pixeln |
| `[resizableColumns]` | Standard false; native Pointer-Capture-Griffe mit Tastaturbedienung |
| `[(columnWidths)]` | Spaltenbreiten als Objekt nach stabiler Spalten-ID |
| `[columnChooser]` | Standard false; zeigt eine Taste zum Auswählen sichtbarer Spalten |
| `openColumnChooser()` | Dieselbe Auswahl aus einer externen Commandbar öffnen |
| `[(hiddenColumns)]` | Manuell ausgeblendete Spalten; unabhängig von responsiven Mindestbreiten |
| `[showMobileSorting]` | Standard true; bei externer Sortiersteuerung abschaltbare mobile Sortierleiste |
| `meta.mobileHideEmpty` | Standard false; nur fehlende mobile Werte auslassen, niemals 0 oder false |
| `mobileLayout='records'` | Kompakte mobile Datensätze mit sämtlichen sichtbaren Feldern und vollständigem Text |
| `good-table-content` | Ruhige Zellhierarchie aus `title`, vollständiger `description` und optionalem `meta` |

Numerische Werte und Datumswerte bleiben für Sortierung und Filter unverändert; die Formatierung verändert nur die Ausgabe. Eigene Zellen-Templates haben Vorrang. Fehlende Werte und ungültige numerische/Datumswerte erscheinen als Gedankenstrich. Währungscodes und Intl-Formatoptionen müssen gültig sein.

Ein Spalten-Griff verwendet links/rechts für 10-Pixel-Schritte, Umschalt für 40, Pos1/Ende für die konfigurierten Grenzen. Die Richtung berücksichtigt RTL. Grenzen werden auf sichere Bereiche begrenzt. Die Spaltenauswahl lässt die letzte sichtbare Spalte nicht ausblenden; Zurücksetzen stellt Spalten und Breiten wieder her. Extern gebundene IDs sollten nur auf vorhandene Spalten verweisen. Die Header bleiben in einer `fillHeight`-Tabelle beim Scrollen sichtbar.

`mobileLayout='scroll'` behält die klassische Tabelle. `cards` bleibt ebenfalls erhalten. `records` verwendet dieselben Daten, Spalten und Zellen, mit dichterem Layout. Es blendet keine Nutzdaten automatisch aus. `meta.mobileHidden` bleibt eine ausdrückliche Entscheidung der Anwendung. Die neue Patientenakte verwendet `mobileHidden` nicht. Sie lässt lediglich fehlende Beträge bei Notizen über `mobileHideEmpty` aus; echte Beträge und Nullwerte bleiben sichtbar. Die Reihenfolge steuert ihre Commandbar, deshalb entfällt dort die zusätzliche mobile Sortierleiste. Breite Tabellen scrollen innerhalb ihrer Datenfläche.

## Aktenbeispiel

`/showcase/patient-record` ist ein begrenzter GoodUI-Workspace mit einer kompakten Commandbar und intern scrollendem Verlauf. Die Anwendung verwendet ausschließlich GoodUI-Komponenten und Angular-Templates; CSS und natives Markup liegen in den GoodUI-Renderern. Die vorhandene Prüfung vor Start und Build gilt auch für das neue Beispiel.

Die Startdaten sind 18 ausdrücklich fiktive Einträge zu Mila Beispiel. Daten und medizinischer Inhalt der hochgeladenen Vorlage wurden nicht übernommen. Es gibt keine Anbindung an eine Praxis, ein Kartenlesegerät, einen Zahlungsdienst oder ein Backend. Eingaben werden nicht persistiert; Verlassen oder Neuladen verwirft Änderungen.

Der Verlauf ist nach Datum oder Eintragsart gruppierbar, alternativ ungegliedert. Textsuche, Typ, Datumsgrenzen und Entwurfs-/Offen-Status lassen sich kombinieren. Wichtig: Textnotizen bleiben direkt in der Historie sichtbar. Der Detaildialog ergänzt Metadaten und Rechnungspositionen; er ersetzt die sichtbare Dokumentation nicht.

Die Beispielrechnung RE-2026-104 enthält 120 EUR und eine Teilzahlung von 70 EUR. Der Startsaldo ist daher 50 EUR. Der Gesamtsaldo bezieht sich immer auf die gesamte Akte, auch bei gefiltertem Verlauf. Offene Posten werden je Rechnung über zugeordnete Zahlungen berechnet. Rechnungen und Zahlungen rechnen intern mit ganzen Centbeträgen; eine Demozahlung darf den offenen Rechnungsbetrag nicht überschreiten.

Neue Behandlungs- und Gesprächsnotizen können als Entwurf oder dokumentierter Eintrag übernommen werden. Nur Entwürfe sind bearbeitbar. Dokumentierte Einträge werden durch die Oberfläche nicht verändert. Neue Demorechnungen und zugeordnete Demozahlungen sind ebenfalls möglich. Dies demonstriert einen Ablauf; es ist keine rechtssichere Patientenakte, medizinische Beratung, Gebührenberechnung oder reale Zahlung.

Die ursprüngliche GoodTable-Referenz bleibt unter `/components/tables` erreichbar. `/components/table-composition` zeigt Basic und Advanced nebeneinander, einschließlich Formatierung, Spaltenauswahl und Größenänderung.

Prüfungen: `npm run check:record-table` testet Formate, Spaltenbegrenzung und Tastatur/RTL, Chronologie, kombinierte Filter, Rechnungspositionen und Zahlungszuordnung. Ergänzend gelten die bestehenden Katalog-, Komponenten-, Theme-, Locale- und Build-Prüfungen. Browserprüfungen decken den tatsächlichen Tabellenrenderer und die interaktiven Beispielabläufe ab.
