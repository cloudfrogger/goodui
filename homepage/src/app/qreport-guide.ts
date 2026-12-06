import { Component } from "@angular/core";
import {
  GoodMainViewComponent,
  GoodStackComponent,
  GoodHeading1Component,
  GoodParagraphComponent,
  GoodGroupComponent,
  GoodLinkComponent,
  GoodCodeBlockComponent,
  GoodDetailListComponent,
  GoodDetailItemComponent,
  GoodTranslatePipe,
  GOOD_QREPORT_SCHEMA,
} from "@cloudfrogger/goodui";
@Component({
  selector: "studio-qreport-guide",
  standalone: true,
  imports: [
    GoodMainViewComponent,
    GoodStackComponent,
    GoodHeading1Component,
    GoodParagraphComponent,
    GoodGroupComponent,
    GoodLinkComponent,
    GoodCodeBlockComponent,
    GoodDetailListComponent,
    GoodDetailItemComponent,
    GoodTranslatePipe,
  ],
  template: `<good-main-view layout="page"
    ><good-stack gap="large">
      <good-heading-1>{{ "QReport Reportdesigner" | goodT }}</good-heading-1>
      <good-paragraph>{{
        "Ein bandbasierter WYSIWYG-Reportdesigner mit Millimetergeometrie, Datenfeldern, Eigenschafteneditor und Command-Historie. Der Report bleibt ein portables JSON-Dokument; ein externer Dienst kann ihn unabhängig ausführen."
          | goodT
      }}</good-paragraph>
      <good-stack direction="responsive"
        ><good-link route="/showcase/qreport">{{
          "Reportdesigner öffnen" | goodT
        }}</good-link
        ><good-link
          href="/schemas/qreport-v1.schema.json"
          download="qreport-v1.schema.json"
          >{{ "Report-Schema herunterladen" | goodT }}</good-link
        ></good-stack
      >
      <good-group [title]="'Verwendung' | goodT"
        ><good-code-block
          language="html"
          [code]="templateCode" /><good-code-block
          language="typescript"
          [code]="logicCode"
      /></good-group>
      <good-group [title]="'Daten und Schema' | goodT"
        ><good-paragraph>{{
          "Eine Datenquelle ist ein JSON-Array von Objekten. Ein explizites dataSchema hat Vorrang vor Beispieldaten. Ohne explizites Schema werden Felder aus den Beispielen abgeleitet. Unterdetails verwenden eine benannte Kindquelle und den Pfad zum verschachtelten Array."
            | goodT
        }}</good-paragraph
        ><good-code-block language="json" [code]="dataCode" /><good-paragraph>{{
          "Feldbindungen verwenden sourceId und einen Punktpfad. Textvorlagen erlauben [projects.customer.name], [projects.date|date] und [$page.number]. Es werden keine JavaScript-Ausdrücke ausgewertet. Auch Bild-, SVG-, Barcode- und QR-Inhalte können aus Feldern stammen."
            | goodT
        }}</good-paragraph></good-group
      >
      <good-group [title]="'Layout und Bedienung' | goodT"
        ><good-paragraph>{{
          "Alle Positionen, Größen, Ränder und Bandhöhen sind Millimeterwerte; Schriftgrößen sind Punkte. Die Lineale skalieren mit dem Zoom. Objekte können aus der Werkzeugleiste gezogen, im Band verschoben und an acht Griffen skaliert werden. Doppelklick bearbeitet Text direkt auf dem Papier."
            | goodT
        }}</good-paragraph
        ><good-paragraph>{{
          "Pfeiltasten verschieben die Auswahl, Umschalt vergrößert den Schritt, Alt und Pfeiltasten ändern die Größe. Strg/⌘+Z, Strg/⌘+Umschalt+Z und Strg+Y steuern Undo/Redo; Strg/⌘+D dupliziert. Escape verwirft eine laufende Geste. Auf Mobilgeräten öffnet das Symbol an der Auswahl die Eigenschaften."
            | goodT
        }}</good-paragraph
        ><good-paragraph>{{
          "Title erscheint einmal, Page header und Page footer auf jeder Vorschauseite. Gruppen werden in der Reihenfolge der Daten gebildet; wiederholte Gruppenüberschriften begleiten Seitenwechsel. Detail wird je Hauptdatensatz wiederholt, Subdetail je Datensatz im Kind-Array. Die Vorschau verwendet feste Bandhöhen und begrenzte Seiten- und Datensatzanzahlen."
            | goodT
        }}</good-paragraph></good-group
      >
      <good-paragraph>{{
        "Die Seiteneinstellungen bieten Standardformate, DPI, RGB/CMYK/HSL/OKLab/OKLCH, mm/cm/inch und den Locale-Selektor mit Flaggen. Maße bleiben im JSON in Millimetern; DPI und Farbraum sind Vorgaben für den externen Renderer. Die Bildschirmvorschau bleibt RGB."
          | goodT
      }}</good-paragraph>
      <good-paragraph>{{
        "In der Zeichenfläche zoomt das Mausrad am Zeiger. Die mittlere Maustaste oder zwei Finger verschieben die Ansicht; Pinch-Gesten zoomen. Zoom und Ansichtsposition ändern weder Reportmaße noch Undo-Historie."
          | goodT
      }}</good-paragraph>
      <good-group [title]="'Öffentliche API' | goodT"
        ><good-detail-list>
          <good-detail-item
            label="report / reportChange"
            value="GoodQReportDocument · two-way model"
          /><good-detail-item
            label="dataSchema"
            value="JSON Schema · primary source contract"
          /><good-detail-item
            label="sampleData"
            value="readonly JSON record[] · primary source preview"
          /><good-detail-item
            label="dataSources"
            value="readonly GoodQDataSource[] · additional schemas and samples"
          /><good-detail-item
            label="mode / modeChange"
            value="design | preview"
          /><good-detail-item
            label="readonly / allowRemoteAssets"
            value="boolean · remote HTTPS assets disabled by default"
          /><good-detail-item
            label="maxPreviewPages / maxPreviewRows"
            value="100 / 1000 by default"
          /><good-detail-item
            label="commandExecuted / historyChange / reportError"
            value="command audit · undo/redo availability · diagnostics"
          /> </good-detail-list
        ><good-code-block language="typescript" [code]="commandCode"
      /></good-group>
      <good-group [title]="'Portables Reportformat' | goodT"
        ><good-paragraph>{{
          "Das versionierte Report-Schema verwendet JSON Schema 2020-12 und wird mit dem npm-Paket exportiert. Es beschreibt ausschließlich Vorlage und Datenverträge. Beispieldatensätze, Auswahl, Zoom und Historie werden nicht exportiert. Bandverkettung, Referenzen und Geometrie werden zusätzlich semantisch geprüft."
            | goodT
        }}</good-paragraph
        ><good-code-block language="json" [code]="schemaCode"
      /></good-group>
      <good-group [title]="'Prüfumfang und Grenzen' | goodT"
        ><good-paragraph>{{
          "Der Designer enthält eine Client-Vorschau, keinen PDF-Druckdienst. CSS-Millimeter sind keine Bildschirmkalibrierung. Ein externer Renderer muss Maße, Schriften, Bandregeln und URL-Richtlinien selbst einhalten. Code 39 unterstützt Großbuchstaben, Ziffern und seine Standard-Sonderzeichen; QR-Codes werden lokal codiert."
            | goodT
        }}</good-paragraph
        ><good-paragraph>{{
          "Datenschemas werden ohne eval interpretiert: lokale Referenzen, Objekte, Arrays, Pflichtfelder, Typen, Alternativen, Aufzählungen und Größen-/Zahlengrenzen. Nicht unterstützte Prüf-Keywords werden abgelehnt; format dient als Feldmetadatum. SVG ist auf eine inaktive Teilmenge ohne Skripte oder externe Referenzen beschränkt. Eingaben bleiben bis zum expliziten Export im Speicher."
            | goodT
        }}</good-paragraph></good-group
      >
    </good-stack></good-main-view
  >`,
})
export class QReportGuideComponent {
  readonly templateCode =
    '<good-qreport\n  [(report)]="report"\n  [dataSchema]="schema"\n  [sampleData]="exampleRows"\n  (commandExecuted)="audit($event)" />';
  readonly logicCode =
    "import { signal } from '@angular/core';\nimport { GoodQReportComponent, goodQNewReport, GoodQJsonSchema } from '@cloudfrogger/goodui';\n\nreadonly report = signal(goodQNewReport());\nreadonly schema: GoodQJsonSchema = {\n  type: 'array',\n  items: { type: 'object', properties: {\n    name: { type: 'string' },\n    date: { type: 'string', format: 'date' },\n  } },\n};\nreadonly exampleRows = [{ name: 'Example', date: '2026-12-06' }];";
  readonly dataCode = JSON.stringify(
    {
      projects: [
        {
          code: "PR-1042",
          customer: { name: "Studio Morgen" },
          date: "2026-12-06",
          tasks: [{ description: "Konzeption", hours: 8 }],
        },
      ],
    },
    null,
    2,
  );
  readonly commandCode =
    "const history = new GoodQReportHistory(report);\nhistory.execute({ type: 'update-object', id: 'heading', patch: { x: 12, width: 70 } });\nhistory.undo();\nhistory.redo();\n// Transactions, imports, bands, page setup and all object edits use the same command boundary.";
  readonly schemaCode = JSON.stringify(
    {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id:
        typeof GOOD_QREPORT_SCHEMA === "object"
          ? GOOD_QREPORT_SCHEMA["$id"]
          : "",
      type: "object",
      required:
        typeof GOOD_QREPORT_SCHEMA === "object"
          ? GOOD_QREPORT_SCHEMA["required"]
          : [],
    },
    null,
    2,
  );
}
