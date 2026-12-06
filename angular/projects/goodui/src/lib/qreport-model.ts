/** Versioned, JSON-only report interchange. All geometry is in millimetres; font sizes are points. */
export type GoodQJsonSchema = boolean | Readonly<Record<string, unknown>>;
export type GoodQUnit = "mm" | "cm" | "in";
export type GoodQColorSpace = "rgb" | "cmyk" | "hsl" | "oklab" | "oklch";
/** Canonical dimensions are millimetres. Unit is a reversible editor preference. */
export const GOOD_QREPORT_PAPER_FORMATS: readonly {
  readonly id: string;
  readonly width: number;
  readonly height: number;
}[] = [
  { id: "A0", width: 841, height: 1189 },
  { id: "A1", width: 594, height: 841 },
  { id: "A2", width: 420, height: 594 },
  { id: "A3", width: 297, height: 420 },
  { id: "A4", width: 210, height: 297 },
  { id: "A5", width: 148, height: 210 },
  { id: "A6", width: 105, height: 148 },
  { id: "A7", width: 74, height: 105 },
  { id: "B4", width: 250, height: 353 },
  { id: "B5", width: 176, height: 250 },
  { id: "B6", width: 125, height: 176 },
  { id: "C4", width: 229, height: 324 },
  { id: "C5", width: 162, height: 229 },
  { id: "C6", width: 114, height: 162 },
  { id: "C6/5", width: 114, height: 229 },
  { id: "DL", width: 110, height: 220 },
  { id: "Letter", width: 215.9, height: 279.4 },
  { id: "Legal", width: 215.9, height: 355.6 },
  { id: "Tabloid", width: 279.4, height: 431.8 },
  { id: "Ledger", width: 431.8, height: 279.4 },
  { id: "Executive", width: 184.15, height: 266.7 },
  { id: "Statement", width: 139.7, height: 215.9 },
  { id: "Envelope #10", width: 104.775, height: 241.3 },
];
export function goodQToMillimetres(value: number, unit: GoodQUnit): number {
  return value * (unit === "in" ? 25.4 : unit === "cm" ? 10 : 1);
}
export function goodQFromMillimetres(value: number, unit: GoodQUnit): number {
  return value / (unit === "in" ? 25.4 : unit === "cm" ? 10 : 1);
}
export type GoodQRecord = Readonly<Record<string, unknown>>;
export type GoodQBandKind =
  | "title"
  | "pageHeader"
  | "pageFooter"
  | "groupHeader"
  | "groupFooter"
  | "detail"
  | "subdetail";
export type GoodQObjectKind =
  "text" | "image" | "shape" | "barcode" | "qrcode" | "svg";
export interface GoodQValue {
  readonly kind: "literal" | "field" | "template";
  readonly text: string;
  readonly sourceId?: string;
  readonly format?: "text" | "date" | "number" | "currency";
  readonly currency?: string;
}
export interface GoodQObject {
  readonly id: string;
  readonly kind: GoodQObjectKind;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly value: GoodQValue;
  readonly color: string;
  readonly background: string;
  readonly fontSize: number;
  readonly fontFamily: "sans-serif" | "serif" | "monospace";
  readonly bold: boolean;
  readonly italic: boolean;
  readonly align: "left" | "center" | "right";
  readonly shape: "rectangle" | "ellipse" | "line";
  readonly strokeWidth: number;
  readonly fit: "contain" | "cover";
  readonly locked: boolean;
}
export interface GoodQBand {
  readonly id: string;
  readonly kind: GoodQBandKind;
  readonly name: string;
  readonly nextBandId: string | null;
  readonly height: number;
  readonly objects: readonly GoodQObject[];
  readonly sourceId?: string;
  readonly parentBandId?: string;
  /** A group footer points to its header. A header's groupBy is a path within its source row. */
  readonly groupHeaderId?: string;
  readonly groupBy?: string;
  readonly repeatOnPage?: boolean;
}
export interface GoodQSource {
  readonly id: string;
  readonly name: string;
  readonly schema: GoodQJsonSchema;
  readonly parentSourceId?: string;
  readonly relationPath?: string;
}
export interface GoodQReportDocument {
  readonly $schema: string;
  readonly version: 1;
  readonly id: string;
  readonly title: string;
  readonly locale: string;
  readonly page: {
    readonly dpi?: number;
    readonly colorSpace?: GoodQColorSpace;
    readonly unit?: GoodQUnit;
    readonly width: number;
    readonly height: number;
    readonly marginTop: number;
    readonly marginRight: number;
    readonly marginBottom: number;
    readonly marginLeft: number;
  };
  readonly grid: number;
  readonly rootSourceId: string;
  readonly sources: readonly GoodQSource[];
  readonly firstBandId: string;
  readonly bands: readonly GoodQBand[];
}
/** Runtime samples never become part of the serialized report. */
export interface GoodQDataSource {
  readonly id: string;
  readonly name?: string;
  readonly schema?: GoodQJsonSchema;
  readonly data?: readonly GoodQRecord[];
}
export interface GoodQField {
  readonly sourceId: string;
  readonly path: string;
  readonly type: string;
  readonly title: string;
}
export interface GoodQIssue {
  readonly path: string;
  readonly message: string;
}
export const GOOD_QREPORT_SCHEMA_ID =
  "https://goodui.cloudfrogger.com/schemas/qreport-v1.schema.json";
export const GOOD_QREPORT_PX_PER_MM = 96 / 25.4;
export const GOOD_QREPORT_BANDS: readonly GoodQBandKind[] = [
  "title",
  "pageHeader",
  "groupHeader",
  "detail",
  "subdetail",
  "groupFooter",
  "pageFooter",
];
export const GOOD_QREPORT_OBJECTS: readonly GoodQObjectKind[] = [
  "text",
  "image",
  "shape",
  "barcode",
  "qrcode",
  "svg",
];
export function goodQId(prefix = "object"): string {
  return prefix + "-" + globalThis.crypto.randomUUID();
}
export function goodQObject(
  kind: GoodQObjectKind,
  id = goodQId(),
): GoodQObject {
  return {
    id,
    kind,
    name: kind,
    x: 5,
    y: 3,
    width:
      kind === "qrcode" ? 22 : kind === "image" || kind === "svg" ? 30 : 50,
    height: kind === "text" ? 9 : kind === "barcode" ? 16 : 22,
    value: {
      kind: "literal",
      text:
        kind === "text"
          ? "Text"
          : kind === "barcode"
            ? "REPORT-001"
            : kind === "qrcode"
              ? "https://example.test"
              : "",
    },
    color: "#25314d",
    background: "transparent",
    fontSize: 11,
    fontFamily: "sans-serif",
    bold: false,
    italic: false,
    align: "left",
    shape: "rectangle",
    strokeWidth: 0.35,
    fit: "contain",
    locked: false,
  };
}
export function goodQNewReport(): GoodQReportDocument {
  const source: GoodQSource = {
    id: "data",
    name: "Data",
    schema: { type: "array", items: { type: "object", properties: {} } },
  };
  const specs: readonly [GoodQBandKind, number][] = [
    ["title", 30],
    ["pageHeader", 12],
    ["detail", 24],
    ["pageFooter", 12],
  ];
  const bands: GoodQBand[] = specs.map(([kind, height], i) => ({
    id: kind,
    kind,
    name: kind,
    height,
    nextBandId: specs[i + 1]?.[0] ?? null,
    objects:
      kind === "title"
        ? [
            {
              ...goodQObject("text", "heading"),
              value: { kind: "literal", text: "Report" },
              fontSize: 24,
              bold: true,
              width: 160,
              height: 15,
            },
          ]
        : [],
    ...(kind === "detail" ? { sourceId: "data" } : {}),
  }));
  return {
    $schema: GOOD_QREPORT_SCHEMA_ID,
    version: 1,
    id: goodQId("report"),
    title: "Report",
    locale: "en-GB",
    page: {
      dpi: 300,
      colorSpace: "rgb",
      unit: "mm",
      width: 210,
      height: 297,
      marginTop: 15,
      marginRight: 15,
      marginBottom: 15,
      marginLeft: 15,
    },
    grid: 1,
    rootSourceId: "data",
    sources: [source],
    firstBandId: "title",
    bands,
  };
}
export function goodQOrderedBands(
  report: GoodQReportDocument,
): readonly GoodQBand[] {
  const map = new Map(report.bands.map((b) => [b.id, b])),
    seen = new Set<string>(),
    result: GoodQBand[] = [];
  let id: string | null = report.firstBandId;
  while (id) {
    if (seen.has(id)) throw Error("Band chain contains a cycle.");
    seen.add(id);
    const band = map.get(id);
    if (!band) throw Error("Band chain references a missing band.");
    result.push(band);
    id = band.nextBandId;
  }
  if (result.length !== report.bands.length)
    throw Error("Band chain contains unreachable bands.");
  return result;
}
export function goodQLinkBands(
  bands: readonly GoodQBand[],
): readonly GoodQBand[] {
  return bands.map((b, i) => ({ ...b, nextBandId: bands[i + 1]?.id ?? null }));
}
export function goodQReadPath(record: unknown, path: string): unknown {
  let result: unknown = record;
  for (const key of path.startsWith("/")
    ? path
        .slice(1)
        .split("/")
        .map((p) => p.replaceAll("~1", "/").replaceAll("~0", "~"))
    : path.split(".")) {
    if (
      !key ||
      ["__proto__", "prototype", "constructor"].includes(key) ||
      result === null ||
      typeof result !== "object" ||
      !Object.hasOwn(result, key)
    )
      return undefined;
    result = (result as Record<string, unknown>)[key];
  }
  return result;
}
