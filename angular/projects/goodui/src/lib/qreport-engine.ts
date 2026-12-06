import {
  GoodQReportDocument,
  GoodQBand,
  GoodQObject,
  GoodQRecord,
  GoodQIssue,
  goodQOrderedBands,
  goodQLinkBands,
  goodQReadPath,
} from "./qreport-model";
import {
  GoodQReportValidationError,
  goodQValidateReport,
  goodQValidateData,
} from "./qreport-data";
export type GoodQReportCommand =
  | {
      readonly type: "insert-object";
      readonly bandId: string;
      readonly object: GoodQObject;
    }
  | {
      readonly type: "update-object";
      readonly id: string;
      readonly patch: Partial<Omit<GoodQObject, "id">>;
    }
  | {
      readonly type: "move-object";
      readonly id: string;
      readonly bandId: string;
      readonly x: number;
      readonly y: number;
    }
  | { readonly type: "remove-object"; readonly id: string }
  | {
      readonly type: "reorder-object";
      readonly id: string;
      readonly direction: "front" | "back";
    }
  | {
      readonly type: "insert-band";
      readonly band: GoodQBand;
      readonly afterId: string | null;
    }
  | {
      readonly type: "update-band";
      readonly id: string;
      readonly patch: Partial<Omit<GoodQBand, "id" | "objects" | "nextBandId">>;
    }
  | { readonly type: "remove-band"; readonly id: string }
  | {
      readonly type: "reorder-band";
      readonly id: string;
      readonly beforeId: string;
    }
  | {
      readonly type: "update-report";
      readonly patch: Partial<
        Pick<GoodQReportDocument, "title" | "locale" | "page" | "grid">
      >;
    }
  | { readonly type: "replace-report"; readonly report: GoodQReportDocument }
  | {
      readonly type: "transaction";
      readonly commands: readonly GoodQReportCommand[];
    };
export interface GoodQHistoryEntry {
  readonly command: GoodQReportCommand;
  readonly before: GoodQReportDocument;
  readonly after: GoodQReportDocument;
}
function freeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) freeze(v);
  }
  return value;
}
function apply(
  report: GoodQReportDocument,
  c: GoodQReportCommand,
): GoodQReportDocument {
  if (c.type === "replace-report") return structuredClone(c.report);
  if (c.type === "transaction") return c.commands.reduce(apply, report);
  if (c.type === "update-report")
    return { ...report, ...structuredClone(c.patch) };
  if (c.type === "insert-band") {
    const bands = [...goodQOrderedBands(report)],
      index =
        c.afterId === null ? -1 : bands.findIndex((b) => b.id === c.afterId);
    if (index < 0 && c.afterId !== null) throw Error("Band does not exist.");
    bands.splice(index + 1, 0, structuredClone(c.band));
    return {
      ...report,
      firstBandId: bands[0].id,
      bands: goodQLinkBands(bands),
    };
  }
  if (c.type === "remove-band") {
    const removed = new Set([c.id]);
    let previous = -1;
    while (previous !== removed.size) {
      previous = removed.size;
      for (const b of report.bands)
        if (
          removed.has(b.parentBandId ?? "") ||
          removed.has(b.groupHeaderId ?? "")
        )
          removed.add(b.id);
    }
    const bands = goodQOrderedBands(report).filter((b) => !removed.has(b.id));
    return {
      ...report,
      firstBandId: bands[0]?.id ?? "",
      bands: goodQLinkBands(bands),
    };
  }
  if (c.type === "reorder-band") {
    const bands = [...goodQOrderedBands(report)],
      index = bands.findIndex((b) => b.id === c.id);
    if (index < 0 || c.id === c.beforeId) return report;
    const [band] = bands.splice(index, 1),
      before = bands.findIndex((b) => b.id === c.beforeId);
    if (before < 0) throw Error("Band does not exist.");
    bands.splice(before, 0, band);
    return {
      ...report,
      firstBandId: bands[0].id,
      bands: goodQLinkBands(bands),
    };
  }
  if (c.type === "update-band")
    return {
      ...report,
      bands: report.bands.map((b) =>
        b.id === c.id ? { ...b, ...structuredClone(c.patch) } : b,
      ),
    };
  if (c.type === "insert-object") {
    if (!report.bands.some((b) => b.id === c.bandId))
      throw Error("Band does not exist.");
    return {
      ...report,
      bands: report.bands.map((b) =>
        b.id === c.bandId
          ? { ...b, objects: [...b.objects, structuredClone(c.object)] }
          : b,
      ),
    };
  }
  const owner = report.bands.find((b) => b.objects.some((o) => o.id === c.id)),
    object = owner?.objects.find((o) => o.id === c.id);
  if (!owner || !object) throw Error("Object does not exist.");
  if (
    object.locked &&
    !(c.type === "update-object" && c.patch.locked === false)
  )
    throw Error("Unlock the object before editing.");
  if (c.type === "move-object") {
    if (!report.bands.some((b) => b.id === c.bandId))
      throw Error("Band does not exist.");
    return {
      ...report,
      bands: report.bands.map((b) => ({
        ...b,
        objects: [
          ...b.objects.filter((o) => o.id !== c.id),
          ...(b.id === c.bandId ? [{ ...object, x: c.x, y: c.y }] : []),
        ],
      })),
    };
  }
  return {
    ...report,
    bands: report.bands.map((b) => {
      if (b.id !== owner.id) return b;
      if (c.type === "remove-object")
        return { ...b, objects: b.objects.filter((o) => o.id !== c.id) };
      if (c.type === "update-object")
        return {
          ...b,
          objects: b.objects.map((o) =>
            o.id === c.id ? { ...o, ...structuredClone(c.patch) } : o,
          ),
        };
      const rest = b.objects.filter((o) => o.id !== c.id);
      return {
        ...b,
        objects:
          c.direction === "front" ? [...rest, object] : [object, ...rest],
      };
    }),
  };
}
/** Each successful command is atomic. Pointer gestures dispatch once on completion; redo is invalidated on a new edit. */
export class GoodQReportHistory {
  private state: GoodQReportDocument;
  private past: GoodQHistoryEntry[] = [];
  private future: GoodQHistoryEntry[] = [];
  constructor(
    report: GoodQReportDocument,
    readonly limit = 100,
  ) {
    this.state = this.checked(report);
  }
  get document() {
    return this.state;
  }
  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }
  get entries(): readonly GoodQHistoryEntry[] {
    return [...this.past];
  }
  private checked(report: GoodQReportDocument) {
    const errors = goodQValidateReport(report);
    if (errors.length) throw new GoodQReportValidationError(errors);
    return freeze(structuredClone(report));
  }
  execute(command: GoodQReportCommand): boolean {
    const before = this.state,
      after = this.checked(apply(before, command));
    if (JSON.stringify(before) === JSON.stringify(after)) return false;
    this.past = [
      ...this.past,
      { command: freeze(structuredClone(command)), before, after },
    ].slice(-Math.max(1, this.limit));
    this.future = [];
    this.state = after;
    return true;
  }
  undo(): GoodQReportDocument {
    const entry = this.past.at(-1);
    if (entry) {
      this.past = this.past.slice(0, -1);
      this.future.push(entry);
      this.state = entry.before;
    }
    return this.state;
  }
  redo(): GoodQReportDocument {
    const entry = this.future.pop();
    if (entry) {
      this.past.push(entry);
      this.state = entry.after;
    }
    return this.state;
  }
  reset(report: GoodQReportDocument): void {
    this.state = this.checked(report);
    this.past = [];
    this.future = [];
  }
}
export interface GoodQPreviewBand {
  readonly key: string;
  readonly band: GoodQBand;
  readonly y: number;
  readonly context: Readonly<Record<string, unknown>>;
}
export interface GoodQPreviewPage {
  readonly number: number;
  readonly bands: readonly GoodQPreviewBand[];
}
export interface GoodQPreview {
  readonly pages: readonly GoodQPreviewPage[];
  readonly issues: readonly GoodQIssue[];
  readonly rows: number;
  readonly truncated: boolean;
}
/** Deterministic fixed-height band pagination. The runtime samples are never modified or serialized. */
export function goodQPreview(
  report: GoodQReportDocument,
  data: Readonly<Record<string, readonly GoodQRecord[]>>,
  maxPages = 100,
  maxRows = 1000,
): GoodQPreview {
  const issues: GoodQIssue[] = [...goodQValidateReport(report)];
  if (issues.length) return { pages: [], issues, rows: 0, truncated: false };
  for (const source of report.sources)
    if (data[source.id])
      issues.push(
        ...goodQValidateData(data[source.id], source.schema).map((i) => ({
          ...i,
          path: source.id + i.path,
        })),
      );
  if (issues.length) return { pages: [], issues, rows: 0, truncated: false };
  const ordered = goodQOrderedBands(report),
    header = ordered.find((b) => b.kind === "pageHeader"),
    footer = ordered.find((b) => b.kind === "pageFooter"),
    groups = ordered.filter((b) => b.kind === "groupHeader");
  const top = report.page.marginTop,
    limit =
      report.page.height - report.page.marginBottom - (footer?.height ?? 0),
    pages: { number: number; bands: GoodQPreviewBand[] }[] = [];
  const base: Record<string, unknown> = {
    $report: { title: report.title },
    $row: data[report.rootSourceId]?.[0] ?? {},
  };
  for (const s of report.sources) base[s.id] = data[s.id]?.[0] ?? {};
  let current: { number: number; bands: GoodQPreviewBand[] },
    y = top,
    serial = 0,
    truncated = false;
  let active: GoodQBand[] = [];
  let lastContext: Readonly<Record<string, unknown>> = base;
  const place = (
    band: GoodQBand,
    context: Readonly<Record<string, unknown>>,
    at: number,
  ) => current.bands.push({ key: String(++serial), band, y: at, context });
  const newPage = (
    context: Readonly<Record<string, unknown>>,
    repeat: boolean,
  ) => {
    if (pages.length >= Math.min(200, Math.max(1, maxPages))) {
      truncated = true;
      throw Error("Preview page limit reached.");
    }
    current = { number: pages.length + 1, bands: [] };
    pages.push(current);
    y = top;
    if (pages.length === 1)
      for (const title of ordered.filter((b) => b.kind === "title")) {
        place(title, context, y);
        y += title.height;
      }
    if (header) {
      place(header, context, y);
      y += header.height;
    }
    if (footer) place(footer, context, limit);
    if (repeat)
      for (const group of active.filter((g) => g.repeatOnPage)) {
        if (y + group.height > limit)
          throw Error("Repeated headers leave no room for detail.");
        place(group, context, y);
        y += group.height;
      }
  };
  const emit = (
    band: GoodQBand,
    context: Readonly<Record<string, unknown>>,
    keep = 0,
  ) => {
    if (y + band.height + keep > limit + 0.001) newPage(context, true);
    if (y + band.height > limit + 0.001)
      throw Error("Band is too large for the available page area.");
    place(band, context, y);
    y += band.height;
  };
  const rows = data[report.rootSourceId] ?? [];
  const count = Math.min(rows.length, maxRows);
  if (rows.length > count) truncated = true;
  try {
    newPage(base, false);
    const detail = ordered.filter((b) => b.kind === "detail");
    const child = (
      parent: GoodQBand,
      context: Readonly<Record<string, unknown>>,
      depth: number,
    ) => {
      if (depth > 10) throw Error("Subdetail nesting is too deep.");
      for (const band of ordered.filter(
        (b) => b.kind === "subdetail" && b.parentBandId === parent.id,
      )) {
        const source = report.sources.find((s) => s.id === band.sourceId)!;
        const values = goodQReadPath(
          context[source.parentSourceId!],
          source.relationPath!,
        );
        if (values !== undefined && !Array.isArray(values))
          throw Error("Subdetail relation must contain a JSON array.");
        const children = Array.isArray(values) ? values : [];
        const problems = goodQValidateData(children, source.schema);
        if (problems.length)
          throw Error("Subdetail records do not match their data schema.");
        if (children.length > maxRows) truncated = true;
        for (const row of children.slice(0, maxRows)) {
          const ctx = { ...context, [source.id]: row, $row: row };
          emit(band, ctx);
          child(band, ctx, depth + 1);
        }
      }
    };
    for (let i = 0; i < count; i++) {
      const context = {
          ...base,
          [report.rootSourceId]: rows[i],
          $row: rows[i],
        },
        firstChange = groups.findIndex(
          (g) =>
            i === 0 ||
            JSON.stringify(goodQReadPath(rows[i - 1], g.groupBy!)) !==
              JSON.stringify(goodQReadPath(rows[i], g.groupBy!)),
        );
      if (firstChange >= 0) {
        for (const group of active.slice(firstChange).reverse())
          for (const foot of ordered.filter(
            (b) => b.kind === "groupFooter" && b.groupHeaderId === group.id,
          ))
            emit(foot, lastContext);
        active = active.slice(0, firstChange);
        for (const group of groups.slice(firstChange)) {
          const first = detail[0]?.height ?? 0;
          emit(
            group,
            context,
            Math.min(first, limit - top - (header?.height ?? 0) - group.height),
          );
          active.push(group);
        }
      }
      for (const band of detail) {
        emit(band, context);
        child(band, context, 0);
      }
      lastContext = context;
    }
    for (const group of [...active].reverse())
      for (const foot of ordered.filter(
        (b) => b.kind === "groupFooter" && b.groupHeaderId === group.id,
      ))
        emit(foot, lastContext);
  } catch (error) {
    issues.push({ path: "preview", message: (error as Error).message });
  }
  // System page fields are resolved only after the final number of pages is known.
  return {
    pages: pages.map((p) => ({
      ...p,
      bands: p.bands.map((b) => ({
        ...b,
        context: {
          ...b.context,
          $page: { number: p.number, count: pages.length },
        },
      })),
    })),
    issues,
    rows: count,
    truncated,
  };
}
const code39Alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%";
const code39Patterns = [
  0x034, 0x121, 0x061, 0x160, 0x031, 0x130, 0x070, 0x025, 0x124, 0x064, 0x109,
  0x049, 0x148, 0x019, 0x118, 0x058, 0x00d, 0x10c, 0x04c, 0x01c, 0x103, 0x043,
  0x142, 0x013, 0x112, 0x052, 0x007, 0x106, 0x046, 0x016, 0x181, 0x0c1, 0x1c0,
  0x091, 0x190, 0x0d0, 0x085, 0x184, 0x0c4, 0x0a8, 0x0a2, 0x08a, 0x02a,
];
/** Basic Code 39, 3:1 wide:narrow ratio and ten-module quiet zones; no implicit case conversion. */
export function goodQCode39(value: string): {
  readonly width: number;
  readonly bars: readonly { x: number; width: number }[];
} | null {
  if (
    !value ||
    value.length > 100 ||
    [...value].some((c) => !code39Alphabet.includes(c))
  )
    return null;
  const patterns = [
      0x094,
      ...[...value].map((c) => code39Patterns[code39Alphabet.indexOf(c)]),
      0x094,
    ],
    bars: { x: number; width: number }[] = [];
  let x = 10;
  for (const [index, pattern] of patterns.entries()) {
    for (let bit = 8; bit >= 0; bit--) {
      const width = pattern & (1 << bit) ? 3 : 1;
      if (bit % 2 === 0) bars.push({ x, width });
      x += width;
    }
    if (index < patterns.length - 1) x++;
  }
  return { width: x + 10, bars };
}
/** SVG is rendered only as an image. This conservative subset rejects active content and external references. */
export function goodQSvgSource(value: string): string | null {
  const inspected = value.replace(
    /\sxmlns=["']http:\/\/www\.w3\.org\/2000\/svg["']/g,
    "",
  );
  if (
    value.length > 300000 ||
    !/^\s*<svg[\s>]/i.test(value) ||
    /<!|<\?|\bon\w+\s*=|(?:javascript|data|https?|blob):|url\s*\(\s*[^#]|\b(?:href|style)\s*=/i.test(
      inspected,
    )
  )
    return null;
  const allowed = new Set(
    "svg g path rect circle ellipse line polyline polygon text tspan title desc defs linearGradient radialGradient stop clipPath"
      .toLowerCase()
      .split(" "),
  );
  for (const match of value.matchAll(/<\/?\s*([\w:-]+)/g))
    if (!allowed.has(match[1].toLowerCase())) return null;
  if (!/\sxmlns=/.test(value.slice(0, value.indexOf(">") + 1)))
    value = value.replace(/<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg"');
  if (typeof DOMParser !== "undefined") {
    const parsed = new DOMParser().parseFromString(value, "image/svg+xml");
    if (
      parsed.documentElement.localName !== "svg" ||
      parsed.getElementsByTagName("parsererror").length
    )
      return null;
  }
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(value);
}
export function goodQImageSource(
  value: string,
  allowRemote = false,
): string | null {
  if (value.length > 1000000) return null;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[a-z\d+/=\s]+$/i.test(value))
    return value;
  if (/^blob:/i.test(value)) return value;
  if (allowRemote) {
    try {
      const u = new URL(value);
      if (u.protocol === "https:" && !u.username && !u.password) return u.href;
    } catch {}
  }
  return null;
}
