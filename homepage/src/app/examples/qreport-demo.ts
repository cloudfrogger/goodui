import {
  GoodQReportDocument,
  GoodQJsonSchema,
  GoodQRecord,
  GoodQBand,
  GoodQObject,
  goodQObject,
  goodQLinkBands,
  GOOD_QREPORT_SCHEMA_ID,
} from "@cloudfrogger/goodui";
export const qreportDataSchema: GoodQJsonSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  type: "array",
  items: { $ref: "#/$defs/Project" },
  $defs: {
    Project: {
      type: "object",
      required: ["code", "team", "customer", "date", "hours", "tasks", "badge"],
      properties: {
        code: { type: "string", title: "Projektnummer" },
        team: { type: "string", title: "Team" },
        customer: {
          type: "object",
          properties: {
            name: { type: "string", title: "Auftraggeber" },
            city: { type: "string", title: "Ort" },
          },
        },
        date: { type: "string", format: "date", title: "Datum" },
        hours: { type: "number", title: "Stunden" },
        badge: { type: "string", title: "Logo (Bild)" },
        link: { type: "string", title: "Projektlink" },
        tasks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              description: { type: "string" },
              hours: { type: "number" },
              status: { type: "string" },
            },
          },
        },
      },
    },
  },
};
const badge =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAA9klEQVR4nLWVQRLDIAhFOUT3nrTbHqC7ntbYsZMo/E8xg4478b2MEJDH8wV3eX/gXo2XrfR2BASJdCDIpWtBOn0S7KBfgk30n2Af/Stg0XVYjM5i/gvaAbwc/IgxHgj6WZ0XfBlf0GO04DyuZi0JzhiBdCiwjkieBNKZYHQE8ySswpigO2wMq2Bh9auIygEFsCBxu7YC6IBPFxIoHMyqfTdY8XQe2MvB5KuqofNAXV6t4KtV3OszvmDqRbf7DBOoMDoPfIGfJy2ABeAIInm6BKx+2f+xGk/nQQq9OPMghQ4EuXQtSKcXZx6k0IszD1LoxZkHKfS2D1T48ID1qVrtAAAAAElFTkSuQmCC";
export const qreportSamples: readonly GoodQRecord[] = Array.from(
  { length: 12 },
  (_, i) => ({
    code: "PR-" + (1042 + i),
    team: i < 6 ? "Design & Produkt" : "Engineering",
    customer: {
      name: [
        "Studio Morgen",
        "Kontor Nord",
        "Werkstatt West",
        "Atelier Linden",
      ][i % 4],
      city: ["Hamburg", "Leipzig", "Berlin", "Köln"][i % 4],
    },
    date: "2026-12-" + String(i + 1).padStart(2, "0"),
    hours: 12 + i * 2,
    badge,
    link: "https://example.test/projects/PR-" + (1042 + i),
    tasks: [
      {
        description: [
          "Konzeption und Abstimmung",
          "Komponenten und Prototyp",
          "Umsetzung und Qualitätssicherung",
        ][i % 3],
        hours: 8 + i,
        status: "Dokumentiert",
      },
      {
        description: "Review und Übergabe",
        hours: 4 + i,
        status: "Abgeschlossen",
      },
    ],
  }),
);
function text(
  id: string,
  value: string,
  x: number,
  y: number,
  width: number,
  height = 7,
  extra: Partial<GoodQObject> = {},
): GoodQObject {
  return {
    ...goodQObject("text", id),
    x,
    y,
    width,
    height,
    value: { kind: value.includes("[") ? "template" : "literal", text: value },
    fontSize: 9,
    ...extra,
  };
}
const bands: GoodQBand[] = [
  {
    id: "title",
    kind: "title",
    name: "Reporttitel",
    height: 37,
    nextBandId: null,
    objects: [
      {
        ...goodQObject("svg", "brand-mark"),
        x: 0,
        y: 1,
        width: 10,
        height: 10,
        value: {
          kind: "literal",
          text: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#147d86"/><path d="M10 28V12h5l10 16V12h5v16h-5L15 14v14z" fill="#fff"/></svg>',
        },
      },
      text("brand-name", "NORDLICHT / STUDIO", 14, 2, 110, 5, {
        fontSize: 9,
        bold: true,
        color: "#147d86",
      }),
      text("report-title", "Projektjournal", 0, 15, 145, 13, {
        fontSize: 25,
        bold: true,
        color: "#202b40",
      }),
      text(
        "report-subtitle",
        "Leistungen, Teams und dokumentierte Arbeitsschritte",
        0,
        30,
        155,
        5,
        { fontSize: 9, color: "#65718a" },
      ),
      {
        ...goodQObject("qrcode", "project-qr"),
        x: 158,
        y: 1,
        width: 22,
        height: 22,
        value: { kind: "field", sourceId: "projects", text: "link" },
      },
      text("report-edition", "DEZEMBER 2026", 143, 27, 37, 5, {
        fontSize: 8,
        align: "right",
        color: "#65718a",
      }),
    ],
  },
  {
    id: "header",
    kind: "pageHeader",
    name: "Spaltenüberschriften",
    height: 12,
    nextBandId: null,
    objects: [
      {
        ...goodQObject("shape", "header-background"),
        x: 0,
        y: 1,
        width: 180,
        height: 10,
        background: "#edf2f7",
        color: "#edf2f7",
        strokeWidth: 0,
      },
      text("header-code", "PROJEKT / AUFTRAGGEBER", 3, 4, 91, 5, {
        fontSize: 7,
        bold: true,
      }),
      text("header-date", "DATUM", 111, 4, 32, 5, { fontSize: 7, bold: true }),
      text("header-hours", "STUNDEN", 145, 4, 32, 5, {
        fontSize: 7,
        bold: true,
        align: "right",
      }),
    ],
  },
  {
    id: "group",
    kind: "groupHeader",
    name: "Team",
    height: 12,
    nextBandId: null,
    sourceId: "projects",
    groupBy: "team",
    repeatOnPage: true,
    objects: [
      text("team-name", "[projects.team]", 0, 4, 170, 7, {
        fontSize: 11,
        bold: true,
        color: "#147d86",
      }),
    ],
  },
  {
    id: "detail",
    kind: "detail",
    name: "Projekt",
    height: 19,
    nextBandId: null,
    sourceId: "projects",
    objects: [
      {
        ...goodQObject("image", "project-badge"),
        x: 0,
        y: 3,
        width: 9,
        height: 9,
        value: { kind: "field", sourceId: "projects", text: "badge" },
      },
      text("project-code", "[projects.code]", 13, 2, 90, 6, {
        bold: true,
        fontSize: 10,
      }),
      text(
        "customer-name",
        "[projects.customer.name] · [projects.customer.city]",
        13,
        9,
        92,
        5,
        { fontSize: 8, color: "#65718a" },
      ),
      {
        ...text("project-date", "", 111, 3, 33, 7, { fontSize: 8 }),
        value: {
          kind: "field",
          sourceId: "projects",
          text: "date",
          format: "date",
        },
      },
      {
        ...text("project-hours", "", 148, 3, 29, 7, {
          bold: true,
          align: "right",
        }),
        value: {
          kind: "field",
          sourceId: "projects",
          text: "hours",
          format: "number",
        },
      },
    ],
  },
  {
    id: "tasks",
    kind: "subdetail",
    name: "Arbeitsschritte",
    height: 9,
    nextBandId: null,
    sourceId: "tasks",
    parentBandId: "detail",
    objects: [
      text("task-description", "↳ [tasks.description]", 13, 1, 128, 6, {
        fontSize: 8,
        color: "#65718a",
      }),
      text("task-hours", "[tasks.hours|number] h", 149, 1, 28, 6, {
        fontSize: 8,
        color: "#65718a",
        align: "right",
      }),
    ],
  },
  {
    id: "group-end",
    kind: "groupFooter",
    name: "Teamabschluss",
    height: 7,
    nextBandId: null,
    groupHeaderId: "group",
    objects: [
      {
        ...goodQObject("shape", "team-line"),
        x: 0,
        y: 3,
        width: 180,
        height: 1,
        shape: "line",
        color: "#cbd5e1",
        strokeWidth: 0.25,
      },
    ],
  },
  {
    id: "footer",
    kind: "pageFooter",
    name: "Seitenfuß",
    height: 17,
    nextBandId: null,
    objects: [
      {
        ...goodQObject("shape", "footer-rule"),
        x: 0,
        y: 0,
        width: 180,
        height: 1,
        shape: "line",
        color: "#cbd5e1",
        strokeWidth: 0.25,
      },
      text(
        "footer-demo",
        "NORDLICHT STUDIO · Fiktive Beispieldaten",
        0,
        4,
        130,
        5,
        { fontSize: 7, color: "#65718a" },
      ),
      text(
        "page-number",
        "Seite [$page.number] / [$page.count]",
        140,
        4,
        40,
        5,
        { fontSize: 7, color: "#65718a", align: "right" },
      ),
      {
        ...goodQObject("barcode", "report-barcode"),
        x: 0,
        y: 10,
        width: 42,
        height: 7,
        value: { kind: "literal", text: "REPORT-2026" },
      },
    ],
  },
];
export const qreportDemo: GoodQReportDocument = {
  $schema: GOOD_QREPORT_SCHEMA_ID,
  version: 1,
  id: "project-journal",
  title: "Projektjournal · Dezember",
  locale: "de-DE",
  page: {
    dpi: 300,
    colorSpace: "rgb",
    unit: "mm",
    width: 210,
    height: 297,
    marginTop: 14,
    marginRight: 15,
    marginBottom: 12,
    marginLeft: 15,
  },
  grid: 1,
  rootSourceId: "projects",
  sources: [
    { id: "projects", name: "Projekte", schema: qreportDataSchema },
    {
      id: "tasks",
      name: "Arbeitsschritte",
      parentSourceId: "projects",
      relationPath: "tasks",
      schema: {
        type: "array",
        items: {
          type: "object",
          required: ["description", "hours", "status"],
          properties: {
            description: { type: "string", title: "Beschreibung" },
            hours: { type: "number", title: "Stunden" },
            status: { type: "string", title: "Status" },
          },
        },
      },
    },
  ],
  firstBandId: "title",
  bands: goodQLinkBands(bands),
};
