import schema from "../schemas/qreport-v1.schema.json";
import {
  GoodQJsonSchema,
  GoodQIssue,
  GoodQBand,
  GoodQReportDocument,
  GoodQRecord,
  GoodQField,
  GoodQSource,
  goodQOrderedBands,
  goodQReadPath,
} from "./qreport-model";
export const GOOD_QREPORT_SCHEMA: GoodQJsonSchema = schema;
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const forbidden = new Set(["__proto__", "prototype", "constructor"]);
const keywords = new Set(
  "$schema $id $ref $defs definitions $comment title description default examples readOnly writeOnly deprecated type properties required additionalProperties items minItems maxItems uniqueItems enum const anyOf oneOf allOf not minimum maximum exclusiveMinimum exclusiveMaximum multipleOf minLength maxLength format contentEncoding contentMediaType".split(
    " ",
  ),
);
function reference(
  root: GoodQJsonSchema,
  ref: unknown,
): GoodQJsonSchema | undefined {
  if (typeof ref !== "string" || !ref.startsWith("#/")) return undefined;
  let node: unknown = root;
  for (const k of ref
    .slice(2)
    .split("/")
    .map((k) => k.replaceAll("~1", "/").replaceAll("~0", "~"))) {
    if (forbidden.has(k) || !record(node) || !Object.hasOwn(node, k))
      return undefined;
    node = node[k];
  }
  return typeof node === "boolean" || record(node) ? node : undefined;
}
/** An interpreted, CSP-safe JSON Schema vocabulary. Unsupported assertions are errors, never silently ignored. */
export function goodQSchemaIssues(
  schema: GoodQJsonSchema,
): readonly GoodQIssue[] {
  const errors: GoodQIssue[] = [],
    seen = new WeakSet<object>();
  const visit = (node: unknown, path: string, depth: number) => {
    if (depth > 32 || errors.length > 50) {
      errors.push({ path, message: "Schema is too complex." });
      return;
    }
    if (typeof node === "boolean") return;
    if (!record(node)) {
      errors.push({ path, message: "Expected a JSON Schema object." });
      return;
    }
    if (seen.has(node)) return;
    seen.add(node);
    for (const key of Object.keys(node))
      if (!keywords.has(key))
        errors.push({
          path: path + "/" + key,
          message: "Unsupported data-schema keyword.",
        });
    if (node["$ref"] && !reference(schema, node["$ref"]))
      errors.push({
        path,
        message: "Only existing local schema references are supported.",
      });
    if (
      node["type"] &&
      !(Array.isArray(node["type"]) ? node["type"] : [node["type"]]).every(
        (t) =>
          [
            "object",
            "array",
            "string",
            "number",
            "integer",
            "boolean",
            "null",
          ].includes(String(t)),
      )
    )
      errors.push({ path, message: "Invalid schema type." });
    for (const k of ["$defs", "definitions", "properties"])
      if (record(node[k]))
        for (const [name, value] of Object.entries(node[k])) {
          if (forbidden.has(name))
            errors.push({ path, message: "Unsafe field name." });
          visit(value, path + "/" + k + "/" + name, depth + 1);
        }
    for (const k of ["items", "additionalProperties", "not"])
      if (Object.hasOwn(node, k)) visit(node[k], path + "/" + k, depth + 1);
    for (const k of ["anyOf", "oneOf", "allOf"])
      if (Array.isArray(node[k]))
        for (const [i, v] of (node[k] as unknown[]).entries())
          visit(v, path + "/" + k + "/" + i, depth + 1);
  };
  visit(schema, "#", 0);
  return errors;
}
export function goodQValidateData(
  value: unknown,
  schema: GoodQJsonSchema,
): readonly GoodQIssue[] {
  const issues: GoodQIssue[] = [],
    budget = { nodes: 0 };
  const test = (
    v: unknown,
    s: GoodQJsonSchema,
    path: string,
    depth: number,
    out: GoodQIssue[],
  ) => {
    if (out.length >= 50) return;
    if (++budget.nodes > 50000 || depth > 48) {
      out.push({ path, message: "Data is too complex." });
      return;
    }
    if (s === true) return;
    if (s === false) {
      out.push({ path, message: "Value is not allowed." });
      return;
    }
    const add = (message: string) => out.push({ path, message });
    if (s["$ref"]) {
      const target = reference(schema, s["$ref"]);
      if (target === undefined) add("Invalid schema reference.");
      else test(v, target, path, depth + 1, out);
    }
    const types = Array.isArray(s["type"])
      ? s["type"]
      : s["type"]
        ? [s["type"]]
        : [];
    const type = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
    if (
      types.length &&
      !types.some(
        (t) =>
          t === type ||
          (t === "integer" && typeof v === "number" && Number.isInteger(v)),
      )
    ) {
      add("Value does not match the schema type.");
      return;
    }
    if (typeof v === "number" && !Number.isFinite(v)) {
      add("Expected a finite number.");
      return;
    }
    if (
      Object.hasOwn(s, "const") &&
      JSON.stringify(v) !== JSON.stringify(s["const"])
    )
      add("Value does not match the required constant.");
    if (
      Array.isArray(s["enum"]) &&
      !s["enum"].some((x) => JSON.stringify(x) === JSON.stringify(v))
    )
      add("Value is not an allowed option.");
    for (const key of ["anyOf", "oneOf", "allOf"])
      if (Array.isArray(s[key])) {
        const results = (s[key] as GoodQJsonSchema[]).map((part) => {
          const e: GoodQIssue[] = [];
          test(v, part, path, depth + 1, e);
          return e;
        });
        const count = results.filter((e) => !e.length).length;
        if (
          (key === "anyOf" && count === 0) ||
          (key === "oneOf" && count !== 1) ||
          (key === "allOf" && count !== results.length)
        )
          add("Value does not match the schema alternatives.");
      }
    if (s["not"] !== undefined) {
      const e: GoodQIssue[] = [];
      test(v, s["not"] as GoodQJsonSchema, path, depth + 1, e);
      if (!e.length) add("Value matches a forbidden schema.");
    }
    if (typeof v === "string") {
      if (typeof s["minLength"] === "number" && [...v].length < s["minLength"])
        add("Text is too short.");
      if (typeof s["maxLength"] === "number" && [...v].length > s["maxLength"])
        add("Text is too long.");
    }
    if (typeof v === "number") {
      for (const [k, fail] of [
        ["minimum", (n: number) => v < n],
        ["maximum", (n: number) => v > n],
        ["exclusiveMinimum", (n: number) => v <= n],
        ["exclusiveMaximum", (n: number) => v >= n],
      ] as const)
        if (typeof s[k] === "number" && fail(s[k] as number))
          add("Number is outside the permitted range.");
      if (
        typeof s["multipleOf"] === "number" &&
        (s["multipleOf"] <= 0 ||
          Math.abs(v / s["multipleOf"] - Math.round(v / s["multipleOf"])) >
            1e-8)
      )
        add("Number is not an allowed multiple.");
    }
    if (Array.isArray(v)) {
      if (typeof s["minItems"] === "number" && v.length < s["minItems"])
        add("Array has too few records.");
      if (typeof s["maxItems"] === "number" && v.length > s["maxItems"])
        add("Array has too many records.");
      if (
        s["uniqueItems"] === true &&
        new Set(v.map((x) => JSON.stringify(x))).size !== v.length
      )
        add("Array contains duplicate values.");
      if (s["items"] !== undefined)
        for (let i = 0; i < Math.min(v.length, 5000); i++)
          test(
            v[i],
            s["items"] as GoodQJsonSchema,
            path + "/" + i,
            depth + 1,
            out,
          );
    }
    if (record(v)) {
      const props = record(s["properties"]) ? s["properties"] : {};
      if (Array.isArray(s["required"]))
        for (const key of s["required"])
          if (typeof key === "string" && !Object.hasOwn(v, key))
            out.push({
              path: path + "/" + key,
              message: "Required field is missing.",
            });
      for (const [key, val] of Object.entries(v)) {
        if (forbidden.has(key)) {
          out.push({ path: path + "/" + key, message: "Unsafe field name." });
          continue;
        }
        if (Object.hasOwn(props, key))
          test(
            val,
            props[key] as GoodQJsonSchema,
            path + "/" + key,
            depth + 1,
            out,
          );
        else if (s["additionalProperties"] === false)
          out.push({ path: path + "/" + key, message: "Unknown property." });
        else if (record(s["additionalProperties"]))
          test(
            val,
            s["additionalProperties"],
            path + "/" + key,
            depth + 1,
            out,
          );
      }
    }
  };
  try {
    test(value, schema, "$", 0, issues);
  } catch {
    issues.push({ path: "$", message: "Data must be finite JSON." });
  }
  return issues;
}
/** Infer only when no explicit schema was supplied. The schema describes an array of records. */
export function goodQInferSchema(
  rows: readonly GoodQRecord[],
): GoodQJsonSchema {
  const infer = (
    values: readonly unknown[],
    depth: number,
  ): GoodQJsonSchema => {
    if (depth > 8) return true;
    const types = [
      ...new Set(
        values.map((v) =>
          v === null ? "null" : Array.isArray(v) ? "array" : typeof v,
        ),
      ),
    ];
    const schemas = types.map((type) => {
      const vs = values.filter(
        (v) =>
          (v === null ? "null" : Array.isArray(v) ? "array" : typeof v) ===
          type,
      );
      if (type === "object") {
        const objects = vs.filter(record);
        const keys = [
          ...new Set(objects.flatMap((o) => Object.keys(o))),
        ].filter((k) => !forbidden.has(k));
        return {
          type: "object",
          properties: Object.fromEntries(
            keys.map((k) => [
              k,
              infer(
                objects.filter((o) => Object.hasOwn(o, k)).map((o) => o[k]),
                depth + 1,
              ),
            ]),
          ),
          required: keys.filter((k) =>
            objects.every((o) => Object.hasOwn(o, k)),
          ),
        };
      }
      if (type === "array")
        return {
          type: "array",
          items: infer(
            vs.flatMap((v) => (v as unknown[]).slice(0, 30)),
            depth + 1,
          ),
        };
      if (
        type === "string" &&
        vs.length &&
        vs.every((v) => /^\d{4}-\d{2}-\d{2}(T.*)?$/.test(String(v)))
      )
        return {
          type: "string",
          format: String(vs[0]).includes("T") ? "date-time" : "date",
        };
      return {
        type: ["number", "string", "boolean", "null"].includes(type)
          ? type
          : "null",
      };
    });
    return schemas.length === 0
      ? { type: "object", properties: {} }
      : schemas.length === 1
        ? schemas[0]
        : { anyOf: schemas };
  };
  return { type: "array", items: infer(rows.slice(0, 100), 0) };
}
function goodQJoinPath(path: string, key: string): string {
  const parts = path
    ? path.startsWith("/")
      ? path
          .slice(1)
          .split("/")
          .map((k) => k.replaceAll("~1", "/").replaceAll("~0", "~"))
      : path.split(".")
    : [];
  parts.push(key);
  return parts.every((k) => /^[\p{L}\p{N}_-]+$/u.test(k))
    ? parts.join(".")
    : "/" +
        parts
          .map((k) => k.replaceAll("~", "~0").replaceAll("/", "~1"))
          .join("/");
}
export function goodQFieldToken(
  sourceId: string,
  path: string,
  format?: string,
): string {
  const reference = path.startsWith("/")
    ? sourceId + ":" + encodeURIComponent(path)
    : sourceId + "." + path;
  return (
    "[" + reference + (format && format !== "text" ? "|" + format : "") + "]"
  );
}
export function goodQFields(source: GoodQSource): readonly GoodQField[] {
  const result: GoodQField[] = [];
  const root = source.schema;
  const walk = (schema: GoodQJsonSchema, path: string, depth: number) => {
    if (depth > 10 || result.length > 500 || typeof schema === "boolean")
      return;
    if (schema["$ref"]) {
      const target = reference(root, schema["$ref"]);
      if (target !== undefined) walk(target, path, depth + 1);
      return;
    }
    for (const k of ["anyOf", "oneOf", "allOf"])
      if (Array.isArray(schema[k]))
        for (const part of schema[k] as GoodQJsonSchema[])
          walk(part, path, depth + 1);
    if (
      ["anyOf", "oneOf", "allOf"].some((k) => Array.isArray(schema[k])) &&
      !schema["properties"] &&
      !schema["type"]
    )
      return;
    if (schema["type"] === "array") {
      if (!path && schema["items"] !== undefined)
        walk(schema["items"] as GoodQJsonSchema, "", depth + 1);
      return;
    }
    if (record(schema["properties"]))
      for (const [key, v] of Object.entries(schema["properties"])) {
        if (!forbidden.has(key))
          walk(v as GoodQJsonSchema, goodQJoinPath(path, key), depth + 1);
      }
    else if (path && schema["type"] !== "object" && schema["type"] !== "null")
      result.push({
        sourceId: source.id,
        path,
        type: String(
          schema["format"] ||
            (Array.isArray(schema["type"])
              ? schema["type"].find((t) => t !== "null")
              : schema["type"]) ||
            "string",
        ),
        title: String(schema["title"] || path),
      });
  };
  walk(root, "", 0);
  return [...new Map(result.map((f) => [f.path, f])).values()];
}
function finiteJson(
  value: unknown,
  active = new WeakSet<object>(),
  budget = { nodes: 0 },
  depth = 0,
): boolean {
  if (++budget.nodes > 50000 || depth > 48) return false;
  if (value === null || typeof value === "string" || typeof value === "boolean")
    return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value !== "object" || active.has(value)) return false;
  if (
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) !== Object.prototype &&
    Object.getPrototypeOf(value) !== null
  )
    return false;
  active.add(value);
  const valid = Object.values(value).every((v) =>
    finiteJson(v, active, budget, depth + 1),
  );
  active.delete(value);
  return valid;
}
export function goodQValidateReport(value: unknown): readonly GoodQIssue[] {
  if (!finiteJson(value))
    return [{ path: "$", message: "Data must be finite JSON." }];
  if (new TextEncoder().encode(JSON.stringify(value)).length > 2000000)
    return [{ path: "$", message: "Report file is too large." }];
  const errors = [...goodQValidateData(value, GOOD_QREPORT_SCHEMA)];
  if (errors.length) return errors;
  const r = value as GoodQReportDocument;
  const add = (path: string, message: string) => errors.push({ path, message });
  try {
    new Intl.DateTimeFormat(r.locale);
  } catch {
    add("locale", "Invalid report locale.");
  }
  if (new Set(r.sources.map((s) => s.id)).size !== r.sources.length)
    add("sources", "Identifiers must be unique.");
  const ids = new Set<string>();
  for (const entity of [...r.bands, ...r.bands.flatMap((b) => b.objects)]) {
    if (ids.has(entity.id)) add(entity.id, "Identifiers must be unique.");
    ids.add(entity.id);
  }
  for (const entity of [
    r,
    ...r.sources,
    ...r.bands,
    ...r.bands.flatMap((b) => b.objects),
  ])
    if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(entity.id))
      add(
        entity.id,
        "Use letters, digits, hyphens and underscores for identifiers.",
      );
  const sourceMap = new Map(r.sources.map((s) => [s.id, s]));
  if (!sourceMap.has(r.rootSourceId))
    add("rootSourceId", "Data source does not exist.");
  for (const s of r.sources) {
    for (const issue of goodQSchemaIssues(s.schema))
      add("sources/" + s.id + issue.path, issue.message);
    const sample = typeof s.schema === "object" ? s.schema : null;
    if (sample?.["type"] !== "array" && !sample?.["$ref"])
      add("sources/" + s.id, "A data source schema must describe an array.");
    if (
      s.parentSourceId &&
      (!sourceMap.has(s.parentSourceId) || !s.relationPath)
    )
      add(s.id, "Subdetail source requires a parent source and relation path.");
    let p: GoodQSource | undefined = s;
    const seen = new Set<string>();
    while (p) {
      if (seen.has(p.id)) {
        add(s.id, "Source relationships contain a cycle.");
        break;
      }
      seen.add(p.id);
      p = p.parentSourceId ? sourceMap.get(p.parentSourceId) : undefined;
    }
  }
  const { page } = r,
    w = page.width - page.marginLeft - page.marginRight,
    h = page.height - page.marginTop - page.marginBottom;
  if (w < 10 || h < 10)
    add("page", "Margins leave too little printable space.");
  let ordered: readonly GoodQBand[] = [];
  try {
    ordered = goodQOrderedBands(r);
  } catch (e) {
    add("bands", (e as Error).message);
  }
  const position = (id: string) => ordered.findIndex((b) => b.id === id);
  const title = ordered.find((b) => b.kind === "title"),
    header = ordered.find((b) => b.kind === "pageHeader"),
    footer = ordered.find((b) => b.kind === "pageFooter");
  if (title && position(title.id) !== 0)
    add(title.id, "Title must be the first band.");
  if (header && position(header.id) !== (title ? 1 : 0))
    add(header.id, "Page header must follow the title.");
  if (footer && position(footer.id) !== ordered.length - 1)
    add(footer.id, "Page footer must be the last band.");
  const details = ordered.filter(
      (b) => b.kind === "detail" || b.kind === "subdetail",
    ),
    first = details.length ? position(details[0].id) : ordered.length,
    last = details.length ? position(details[details.length - 1].id) : -1;
  for (const b of ordered) {
    if (b.kind === "groupHeader" && position(b.id) > first)
      add(b.id, "Group headers must precede detail bands.");
    if (b.kind === "groupFooter" && position(b.id) < last)
      add(b.id, "Group footers must follow detail bands.");
    if (
      b.kind === "subdetail" &&
      position(b.parentBandId ?? "") >= position(b.id)
    )
      add(b.id, "A subdetail must follow its parent band.");
    if (
      (b.kind === "detail" || b.kind === "groupHeader") &&
      b.sourceId !== r.rootSourceId
    )
      add(b.id, "Root bands must use the root data source.");
  }

  if (r.bands.reduce((n, b) => n + b.height, 0) > h + 0.01)
    add("bands", "Template bands exceed the printable page height.");
  for (const kind of ["title", "pageHeader", "pageFooter"])
    if (r.bands.filter((b) => b.kind === kind).length > 1)
      add("bands", "Only one title, page header and page footer are allowed.");
  const bandMap = new Map(r.bands.map((b) => [b.id, b]));
  for (const b of r.bands) {
    if (b.sourceId && !sourceMap.has(b.sourceId))
      add(b.id, "Data source does not exist.");
    if (["detail", "subdetail", "groupHeader"].includes(b.kind) && !b.sourceId)
      add(b.id, "This band requires a data source.");
    if (b.kind === "groupHeader" && !b.groupBy)
      add(b.id, "A group header requires a grouping field.");
    if (
      b.kind === "groupFooter" &&
      bandMap.get(b.groupHeaderId ?? "")?.kind !== "groupHeader"
    )
      add(b.id, "Group footer requires its group header.");
    if (b.kind === "subdetail") {
      const parent = bandMap.get(b.parentBandId ?? "");
      if (!parent || !["detail", "subdetail"].includes(parent.kind))
        add(b.id, "Subdetail requires its parent detail band.");
      if (sourceMap.get(b.sourceId ?? "")?.parentSourceId !== parent?.sourceId)
        add(b.id, "Subdetail source must belong to its parent band source.");
      let p: GoodQBand | undefined = b;
      const seen = new Set<string>();
      while (p) {
        if (seen.has(p.id)) {
          add(b.id, "Parent bands contain a cycle.");
          break;
        }
        seen.add(p.id);
        p = p.parentBandId ? bandMap.get(p.parentBandId) : undefined;
      }
    }
    for (const o of b.objects) {
      if (o.x + o.width > w + 0.01 || o.y + o.height > b.height + 0.01)
        add(o.id, "Object must fit within its band.");
      if (o.kind === "shape" && o.strokeWidth > Math.min(o.width, o.height))
        add(o.id, "Shape stroke must fit inside the object.");
      if (
        !/^(#[\da-f]{3}|#[\da-f]{6})$/i.test(o.color) ||
        !/^((#[\da-f]{3}|#[\da-f]{6})|transparent)$/i.test(o.background)
      )
        add(o.id, "Use an opaque hexadecimal color or transparent background.");
      if (
        o.value.kind === "field" &&
        (!sourceMap.has(o.value.sourceId ?? "") ||
          !o.value.text ||
          o.value.text.split(".").some((p) => forbidden.has(p)))
      )
        add(o.id, "Invalid field binding.");
    }
  }
  return errors;
}
export class GoodQReportValidationError extends Error {
  constructor(readonly issues: readonly GoodQIssue[]) {
    super(issues[0]?.message ?? "Invalid report.");
    this.name = "GoodQReportValidationError";
  }
}
export function goodQParseReport(text: string): GoodQReportDocument {
  if (text.length > 2000000) throw Error("Report file is too large.");
  const data: unknown = JSON.parse(text);
  const errors = goodQValidateReport(data);
  if (errors.length) throw new GoodQReportValidationError(errors);
  return data as GoodQReportDocument;
}
export function goodQSerializeReport(report: GoodQReportDocument): string {
  const errors = goodQValidateReport(report);
  if (errors.length) throw Error(errors[0].message);
  return JSON.stringify(report, null, 2);
}
export function goodQFormat(
  value: unknown,
  format: string | undefined,
  locale: string,
  currency = "EUR",
): string {
  if (value === undefined || value === null) return "—";
  if (format === "date") {
    const v = String(value);
    if (!/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(v)) return "—";
    const date = new Date(v);
    return Number.isNaN(date.valueOf())
      ? "—"
      : new Intl.DateTimeFormat(locale, {
          dateStyle: "medium",
          timeZone: "UTC",
        }).format(date);
  }
  if (
    (format === "number" || format === "currency") &&
    typeof value === "number"
  )
    try {
      return new Intl.NumberFormat(
        locale,
        format === "currency"
          ? { style: "currency", currency }
          : { maximumFractionDigits: 2 },
      ).format(value);
    } catch {
      return String(value);
    }
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}
export function goodQResolveValue(
  binding: import("./qreport-model").GoodQValue,
  context: Readonly<Record<string, unknown>>,
  locale: string,
): string {
  if (binding.kind === "literal") return binding.text;
  if (binding.kind === "field")
    return goodQFormat(
      goodQReadPath(context[binding.sourceId ?? ""], binding.text),
      binding.format,
      locale,
      binding.currency,
    );
  return binding.text.replace(
    /\[\[|\]\]|\[([^\[\]\n]+)\]/g,
    (match, spec: string | undefined) => {
      if (match === "[[") return "[";
      if (match === "]]") return "]";
      if (!spec) return match;
      const [path, format] = spec.split("|");
      const colon = path.indexOf(":");
      if (colon > 0) {
        try {
          return goodQFormat(
            goodQReadPath(
              context[path.slice(0, colon)],
              decodeURIComponent(path.slice(colon + 1)),
            ),
            format,
            locale,
            binding.currency,
          );
        } catch {
          return "—";
        }
      }
      const dot = path.indexOf(".");
      return goodQFormat(
        dot < 0
          ? goodQReadPath(context["$row"], path)
          : Object.hasOwn(context, path.slice(0, dot))
            ? goodQReadPath(context[path.slice(0, dot)], path.slice(dot + 1))
            : goodQReadPath(context["$row"], path),
        format,
        locale,
        binding.currency,
      );
    },
  );
}
