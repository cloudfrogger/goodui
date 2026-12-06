import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
const temporary = mkdtempSync(join(tmpdir(), "goodui-qreport-"));
try {
  mkdirSync(join(temporary, "lib"));
  mkdirSync(join(temporary, "schemas"));
  const compile = (source, dest) =>
    writeFileSync(
      dest,
      ts
        .transpileModule(source, {
          compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
            esModuleInterop: true,
          },
        })
        .outputText.replace(
          /require\("\.\/(qreport-[\w-]+)"\)/g,
          'require("./$1.cjs")',
        )
        .replace(
          'require("@cloudfrogger/goodui")',
          'require("./public-api.cjs")',
        ),
    );
  for (const name of ["qreport-model", "qreport-data", "qreport-engine"])
    compile(
      readFileSync(`angular/projects/goodui/src/lib/${name}.ts`, "utf8"),
      join(temporary, "lib", name + ".cjs"),
    );
  const schema = JSON.parse(
    readFileSync(
      "angular/projects/goodui/src/schemas/qreport-v1.schema.json",
      "utf8",
    ),
  );
  writeFileSync(
    join(temporary, "schemas/qreport-v1.schema.json"),
    JSON.stringify(schema),
  );
  writeFileSync(
    join(temporary, "lib/public-api.cjs"),
    "module.exports={...require('./qreport-model.cjs'),...require('./qreport-data.cjs'),...require('./qreport-engine.cjs')};",
  );
  compile(
    readFileSync("homepage/src/app/examples/qreport-demo.ts", "utf8"),
    join(temporary, "lib/demo.cjs"),
  );
  const require = createRequire(import.meta.url),
    m = require(join(temporary, "lib/qreport-model.cjs")),
    d = require(join(temporary, "lib/qreport-data.cjs")),
    e = require(join(temporary, "lib/qreport-engine.cjs")),
    { qreportDemo: report, qreportSamples: rows, qreportDataSchema } = require(
      join(temporary, "lib/demo.cjs"),
    );
  assert.deepEqual(d.goodQValidateReport(report), []);
  assert.deepEqual(d.goodQValidateReport(m.goodQNewReport()), []);
  assert.deepEqual(d.goodQSchemaIssues(qreportDataSchema), []);
  assert.deepEqual(d.goodQValidateData(rows, qreportDataSchema), []);
  const Ajv = require("ajv/dist/2020").default,
    validate = new Ajv({ strict: false }).compile(schema);
  assert(validate(report), JSON.stringify(validate.errors));
  assert(!validate({ ...report, unexpected: true }));
  const settings = new e.GoodQReportHistory(report);
  const geometry = () =>
    JSON.stringify({
      bands: settings.document.bands,
      grid: settings.document.grid,
    });
  const originalGeometry = geometry();
  for (const unit of ["cm", "in", "mm"]) {
    settings.execute({
      type: "update-report",
      patch: {
        page: { ...settings.document.page, unit, dpi: 600, colorSpace: "cmyk" },
      },
    });
    assert.equal(
      geometry(),
      originalGeometry,
      "Changing units/output must preserve physical geometry",
    );
    assert(
      Math.abs(
        m.goodQToMillimetres(m.goodQFromMillimetres(215.9, unit), unit) - 215.9,
      ) < 1e-10,
    );
  }
  assert.equal(m.goodQFromMillimetres(25.4, "in"), 1);
  assert.equal(m.goodQToMillimetres(2.54, "cm"), 25.4);
  assert.equal(
    m.GOOD_QREPORT_PAPER_FORMATS.find((p) => p.id === "Legal").height,
    355.6,
  );
  assert.deepEqual(
    m.GOOD_QREPORT_PAPER_FORMATS.find((p) => p.id === "C5"),
    { id: "C5", width: 162, height: 229 },
  );
  for (const bad of [
    { dpi: 0 },
    { dpi: 300.5 },
    { dpi: 9601 },
    { unit: "px" },
    { colorSpace: "unknown" },
  ]) {
    const before = settings.document;
    assert.throws(() =>
      settings.execute({
        type: "update-report",
        patch: { page: { ...before.page, ...bad } },
      }),
    );
    assert.equal(settings.document, before);
  }
  const saved = d.goodQParseReport(d.goodQSerializeReport(settings.document));
  assert.equal(saved.page.dpi, 600);
  assert.equal(saved.page.colorSpace, "cmyk");
  assert(validate(saved), JSON.stringify(validate.errors));
  settings.undo();
  assert.equal(settings.document.page.unit, "in");
  settings.redo();
  assert.equal(settings.document.page.unit, "mm");
  const legacy = structuredClone(report);
  delete legacy.page.dpi;
  delete legacy.page.colorSpace;
  delete legacy.page.unit;
  assert.deepEqual(d.goodQValidateReport(legacy), []);
  const clone = () => structuredClone(report),
    history = new e.GoodQReportHistory(report, 3),
    before = JSON.stringify(history.document);
  history.execute({
    type: "update-object",
    id: "report-title",
    patch: { x: 1 },
  });
  assert.equal(history.entries.length, 1);
  assert.equal(
    history.document.bands[0].objects.find((o) => o.id === "report-title").x,
    1,
  );
  assert.equal(
    report.bands[0].objects.find((o) => o.id === "report-title").x,
    0,
  );
  history.undo();
  assert.equal(JSON.stringify(history.document), before);
  history.redo();
  assert.equal(
    history.document.bands[0].objects.find((o) => o.id === "report-title").x,
    1,
  );
  history.undo();
  history.execute({ type: "update-report", patch: { title: "New report" } });
  assert(!history.canRedo);
  const committed = JSON.stringify(history.document);
  assert.throws(() =>
    history.execute({
      type: "transaction",
      commands: [
        { type: "update-report", patch: { title: "Should roll back" } },
        { type: "update-object", id: "report-title", patch: { width: 999 } },
      ],
    }),
  );
  assert.equal(JSON.stringify(history.document), committed);
  assert.throws(() => {
    history.document.title = "Mutation";
  });
  assert.throws(() =>
    history.execute({
      type: "update-object",
      id: "report-title",
      patch: { x: NaN },
    }),
  );
  const leading = new e.GoodQReportHistory(report);
  const oldTitle = report.bands.find((b) => b.kind === "title");
  leading.execute({ type: "remove-band", id: oldTitle.id });
  const withoutTitle = leading.document;
  leading.execute({
    type: "insert-band",
    band: { ...oldTitle, id: "new-title" },
    afterId: null,
  });
  assert.equal(leading.document.firstBandId, "new-title");
  assert.equal(m.goodQOrderedBands(leading.document)[0].id, "new-title");
  leading.undo();
  assert.deepEqual(leading.document, withoutTitle);
  assert(
    d.goodQValidateData("short", {
      $defs: { text: { type: "string" } },
      $ref: "#/$defs/text",
      minLength: 10,
    }).length,
  );
  const bad = clone();
  bad.bands[1].nextBandId = bad.firstBandId;
  assert(d.goodQValidateReport(bad).some((i) => i.message.includes("cycle")));
  const dangling = clone();
  dangling.bands.find((b) => b.kind === "subdetail").parentBandId = "missing";
  assert(d.goodQValidateReport(dangling).length);
  const extra = clone();
  extra.bands[0].objects[0].unsafe = "no";
  assert(d.goodQValidateReport(extra).length);
  const cyclic = clone();
  cyclic.sources[0].schema.default = cyclic;
  assert(d.goodQValidateReport(cyclic).length);
  const unsafe = clone();
  unsafe.sources[0].schema.default = () => {};
  assert(d.goodQValidateReport(unsafe).length);
  const json = d.goodQSerializeReport(report);
  assert.deepEqual(d.goodQParseReport(json), report);
  assert(!json.includes("Studio Morgen"));
  assert(!json.includes("Review und Übergabe"));
  assert.throws(() => d.goodQParseReport("{invalid"));
  assert(d.goodQSchemaIssues({ type: "array", pattern: "(a+)+$" }).length);
  assert(d.goodQSchemaIssues({ $ref: "https://example.test/schema" }).length);
  assert.deepEqual(
    d.goodQSchemaIssues({
      $defs: {
        row: { type: "object", properties: { title: { type: "string" } } },
      },
      type: "array",
      items: { $ref: "#/$defs/row" },
    }),
    [],
  );
  assert(
    d.goodQFields(report.sources[0]).some((f) => f.path === "customer.name"),
  );
  assert(
    !d.goodQFields(report.sources[0]).some((f) => f.path.startsWith("tasks.")),
  );
  const inferred = d.goodQInferSchema([
    { customer: { name: "Example" }, amount: 1 },
    { customer: { name: "Other" }, amount: null },
  ]);
  assert(
    d
      .goodQFields({ id: "s", name: "s", schema: inferred })
      .some((f) => f.path === "customer.name"),
  );
  const unusual = {
    id: "s",
    name: "s",
    schema: {
      type: "array",
      items: {
        type: "object",
        properties: {
          "display.name": { type: "string" },
          "value [x]": { type: "number" },
          "na/me": { type: "string" },
        },
      },
    },
  };
  for (const field of d.goodQFields(unusual)) {
    const record = {
      "display.name": "Literal dot",
      "value [x]": 7,
      "na/me": "Slash",
    };
    const token = d.goodQFieldToken("s", field.path);
    assert.equal(
      d.goodQResolveValue(
        { kind: "template", text: token },
        { s: record },
        "en-GB",
      ),
      String(m.goodQReadPath(record, field.path)),
    );
  }
  assert.equal(
    d
      .goodQFields({ id: "s", name: "s", schema: inferred })
      .find((f) => f.path === "amount").type,
    "number",
  );
  const override = {
    id: "s",
    name: "s",
    schema: {
      type: "array",
      items: { type: "object", properties: { fixed: { type: "number" } } },
    },
  };
  assert.deepEqual(
    d.goodQFields(override).map((f) => f.path),
    ["fixed"],
  );
  assert.equal(
    m.goodQReadPath(Object.create({ secret: "no" }), "secret"),
    undefined,
  );
  assert.equal(m.goodQReadPath({ x: { value: 2 } }, "x.value"), 2);
  assert.equal(m.goodQReadPath({}, "__proto__.polluted"), undefined);
  const context = { projects: rows[0], $page: { number: 2, count: 3 } };
  assert.equal(
    d.goodQResolveValue(
      {
        kind: "template",
        text: "[projects.code] · [$page.number]/[$page.count]",
      },
      context,
      "en-GB",
    ),
    "PR-1042 · 2/3",
  );
  assert.equal(
    d.goodQResolveValue(
      { kind: "field", sourceId: "projects", text: "missing" },
      context,
      "en-GB",
    ),
    "—",
  );
  assert.equal(
    d.goodQResolveValue(
      { kind: "template", text: "[name] · [[literal]]" },
      { $row: { name: "Example" } },
      "en-GB",
    ),
    "Example · [literal]",
  );
  const preview = e.goodQPreview(report, { projects: rows });
  assert.equal(preview.issues.length, 0, JSON.stringify(preview.issues));
  assert(preview.pages.length >= 2);
  assert.equal(
    preview.pages.flatMap((p) => p.bands).filter((b) => b.band.id === "detail")
      .length,
    rows.length,
  );
  assert.equal(
    preview.pages.flatMap((p) => p.bands).filter((b) => b.band.id === "tasks")
      .length,
    rows.length * 2,
  );
  for (const p of preview.pages) {
    assert(p.bands.some((b) => b.band.kind === "pageHeader"));
    assert(p.bands.some((b) => b.band.kind === "pageFooter"));
    for (const b of p.bands) {
      assert(b.y >= report.page.marginTop - 0.01);
      assert(
        b.y + b.band.height <=
          report.page.height - report.page.marginBottom + 0.01,
      );
      assert.equal(b.context.$page.number, p.number);
      assert.equal(b.context.$page.count, preview.pages.length);
    }
  }
  assert.equal(
    preview.pages
      .flatMap((p) => p.bands)
      .filter((b) => b.band.id === "group-end").length,
    2,
  );
  assert.equal(
    preview.pages.flatMap((p) => p.bands).filter((b) => b.band.kind === "title")
      .length,
    1,
  );
  const limited = e.goodQPreview(report, { projects: rows }, 1);
  assert(limited.truncated);
  assert(limited.pages.length === 1);
  assert(e.goodQPreview(report, { projects: [{}] }).issues.length);
  const detached = new e.GoodQReportHistory(report);
  detached.execute({ type: "remove-band", id: "detail" });
  assert(!detached.document.bands.some((b) => b.kind === "subdetail"));
  assert.deepEqual(d.goodQValidateReport(detached.document), []);
  assert(
    e.goodQSvgSource(
      '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h10v10z"/></svg>',
    ),
  );
  for (const unsafe of [
    '<svg onload="alert(1)"></svg>',
    "<svg><script>alert(1)</script></svg>",
    '<svg><image href="https://example.test/x"/></svg>',
    "<svg><foreignObject>bad</foreignObject></svg>",
    '<svg><path style="fill:url(https://example.test)"/></svg>',
  ])
    assert.equal(e.goodQSvgSource(unsafe), null);
  assert.equal(e.goodQImageSource("javascript:alert(1)", true), null);
  assert.equal(e.goodQImageSource("https://example.test/a.png"), null);
  assert.equal(
    e.goodQImageSource("https://example.test/a.png", true),
    "https://example.test/a.png",
  );
  const code = e.goodQCode39("ABC-123");
  assert(code);
  assert.equal(code.bars.length, 45);
  assert.equal(code.width, 163);
  assert.equal(code.bars[0].x, 10);
  assert.equal(e.goodQCode39("lowercase"), null);
  assert.equal(e.goodQCode39(""), null);
  console.log(
    "Verified QReport schema, immutable atomic commands, undo/redo branches, geometry and reference boundaries, nested data, grouped pagination, safe bindings/media and Code 39 geometry.",
  );
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
