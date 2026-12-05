import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
const temporary = mkdtempSync(join(tmpdir(), "goodui-messages-"));
try {
  const source = readFileSync("angular/projects/goodui/src/lib/message-utils.ts", "utf8");
  writeFileSync(
    join(temporary, "utils.mjs"),
    ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ES2022,
      },
    }).outputText,
  );
  const {
    goodSafeLink: link,
    goodSafeMediaUrl: media,
    goodAttachmentErrors: errors,
    goodMailAddressListValid: addresses,
    goodParseMessage: parse,
    goodParseMessageInline: inline,
    goodFormatBytes: bytes,
  } = await import(pathToFileURL(join(temporary, "utils.mjs")));
  for (const value of [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html,test",
    "file:///etc/passwd",
    "https:\n//example.test",
    "https://example.test/a b",
    "\u0000https://example.test",
    "//example.test",
  ]) {
    assert.equal(link(value), "");
    assert.equal(media(value), "");
  }
  assert(link("https://angular.dev/guide/components"));
  assert(link("mailto:hello@example.test"));
  assert.equal(media("mailto:hello@example.test"), "");
  assert(media("blob:https://example.test/123"));
  assert.equal(link("blob:https://example.test/123"), "");
  assert(addresses("one@example.test;two@example.test", true));
  assert(addresses(""));
  assert(!addresses("", true));
  assert(!addresses("one@example.test;wrong", true));
  assert(!addresses("Display <one@example.test>", true));
  const limits = {
    accept: "image/*,.pdf",
    maxFiles: 2,
    maxFileBytes: 10,
    maxTotalBytes: 15,
  };
  const image = { name: "one.png", type: "image/png", size: 8 },
    pdf = { name: "file.PDF", type: "application/pdf", size: 4 };
  assert.deepEqual(errors([image, pdf], [], limits), []);
  assert(errors([image], [], { ...limits, accept: ".txt" }).length);
  assert(errors([image, image, image], [], limits).length);
  assert(errors([{ ...image, size: 11 }], [], limits).length);
  assert(errors([image], [image], limits).length);
  assert(errors([{ ...image, size: NaN }], [], limits).length);
  assert.deepEqual(errors([{ ...image, size: 0 }], [], limits), []);
  assert.equal(bytes(1024, "en-US"), "1 KB");
  assert.equal(bytes(-1), "0 B");
  assert.equal(bytes(NaN), "0 B");
  const blocks = parse(
    '# Heading\n\n**Bold** [Link](https://example.test)\n\n> quoted\n> second\n\n```typescript\nconst value = "<img onerror=alert(1)>";\n```\n\n- first\n- second\n\n1. ordered\n2. again\n\n![Example](https://example.test/image.png)',
  );
  assert.deepEqual(
    blocks.map((block) => block.type),
    ["heading", "paragraph", "quote", "code", "list", "list", "image"],
  );
  assert.equal(blocks[3].language, "typescript");
  assert.equal(blocks[3].text, 'const value = "<img onerror=alert(1)>";');
  assert.equal(blocks[2].text, "quoted\nsecond");
  assert.equal(blocks[5].ordered, true);
  assert.equal(parse("```js\nincomplete")[0].text, "incomplete");
  assert.equal(parse("![bad](javascript:alert)")[0].type, "paragraph");
  assert.equal(
    parse("<script>alert(1)</script>")[0].text,
    "<script>alert(1)</script>",
  );
  assert(
    !inline("[bad](javascript:alert)").some((part) => part.type === "link"),
  );
  assert(
    inline("**bold** and `code` and [link](https://example.test)").some(
      (part) => part.type === "strong",
    ),
  );
  assert(inline("http://example.test").some((part) => part.type === "link"));
  const composer = readFileSync("angular/projects/goodui/src/lib/chat.ts", "utf8");
  assert(/event\.isComposing\s*\|\|\s*event\.repeat/.test(composer));
  assert(!composer.includes("bypassSecurityTrust"));
  assert(!composer.includes("[innerHTML]"));
  const mail = readFileSync("homepage/src/app/examples/mail.html", "utf8");
  assert(!mail.includes("composerOpen"));
  assert(
    readFileSync("homepage/src/main.ts", "utf8").includes(
      "path:'showcase/mail/compose'",
    ),
  );
  console.log(
    "Verified safe link/media protocols, escaped message AST, incomplete streaming fences, Markdown blocks, attachment type/count/per-file/total limits, address lists, byte formatting and dedicated mail compose route.",
  );
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
