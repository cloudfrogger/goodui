// Copyright Cloudfrogger, Inc.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, firefox } from 'playwright';

const root = fileURLToPath(new URL('../dist/homepage/browser/', import.meta.url));
const types = { '.pdf': 'application/pdf', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let server;
let base = process.env.GOODUI_BROWSER_BASE_URL;
if (!base) {
  await readFile(path.join(root, 'index.html'));
  server = createServer(async (req, res) => {
    try {
      const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = path.resolve(root, '.' + (path.extname(name) ? name : '/index.html'));
      if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
}
try {
  for (const [name, engine] of [['Firefox', firefox], ['Chromium', chromium]]) {
    const browser = await engine.launch();
    try {
      for (const width of [1440, 390, 320]) for (const theme of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: { width, height: 844 }, acceptDownloads: true });
        try {
          const errors = []; page.on('pageerror', e => errors.push(e.message));
          await page.context().addCookies([{ name: 'goodui-theme', value: theme, url: base }]);
          await page.goto(`${base}/examples/pdf-reader`);
          const viewer = page.locator('good-pdf-preview');
          const full = page.getByRole('switch', { name: 'Full view', exact: true });
          const single = viewer.getByRole('switch', { name: 'Single page', exact: true });
          const count = viewer.locator('.good-pdf-page-count');
          const ready = number => viewer.locator(`[data-page-number="${number}"][data-rendered="true"]`).waitFor();
          const current = number => page.waitForFunction(number => document.querySelector('.good-pdf-page-count')?.textContent?.trim() === `${number} / 2`, number);
          const fit = async (layout, number) => {
            await page.waitForFunction(({ layout, number }) => {
              const el = document.querySelector('good-pdf-preview'), vp = el?.querySelector('.good-pdf-viewport');
              const paper = el?.querySelector(`[data-page-number="${number}"]`);
              if (!el || !vp || !paper || el.dataset.layout !== layout) return false;
              const style = getComputedStyle(vp), padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
              return (layout === 'full' ? padding === 0 : padding >= 16) && Math.abs(paper.getBoundingClientRect().width - (vp.clientWidth - padding)) <= 1;
            }, { layout, number });
            const geometry = await viewer.evaluate((el, number) => {
              const vp = el.querySelector('.good-pdf-viewport'), paper = el.querySelector(`[data-page-number="${number}"]`);
              return { border: getComputedStyle(el).borderTopWidth, shadow: getComputedStyle(paper).boxShadow,
                left: paper.getBoundingClientRect().left - vp.getBoundingClientRect().left,
                scrollWidth: vp.scrollWidth, clientWidth: vp.clientWidth, documentWidth: document.documentElement.scrollWidth,
                documentHeight: document.documentElement.scrollHeight, width: innerWidth, height: innerHeight };
            }, number);
            assert(geometry.documentWidth <= geometry.width + 1, JSON.stringify(geometry));
            assert(geometry.documentHeight <= geometry.height + 1, JSON.stringify(geometry));
            assert(geometry.scrollWidth <= geometry.clientWidth + 1, JSON.stringify(geometry));
            if (layout === 'full') {
              assert.equal(geometry.border, '0px'); assert.equal(geometry.shadow, 'none');
              assert(Math.abs(geometry.left) <= 1, JSON.stringify(geometry));
            }
          };
          await ready(1); await current(1); await fit('full', 1);
          assert(await full.isChecked()); assert.equal(await viewer.locator('[goodPdfPage]').count(), 2);
          await viewer.getByRole('button', { name: 'Next page', exact: true }).click();
          await current(2); await ready(2);
          await full.uncheck(); await fit('default', 2); await current(2);
          await page.getByRole('button', { name: 'More actions', exact: true }).click();
          await page.getByRole('menuitem', { name: /^Show frame/ }).click();
          await page.waitForFunction(() => getComputedStyle(document.querySelector('good-pdf-preview')).borderTopWidth === '1px');
          await full.check(); await fit('full', 2); await current(2);
          await single.check(); await page.waitForFunction(() => document.querySelectorAll('[goodPdfPage]').length === 1); await ready(2); assert.equal(await viewer.locator('[goodPdfPage]').count(), 1);
          await fit('full', 2);
          await viewer.getByRole('button', { name: 'Zoom in', exact: true }).click();
          await page.waitForFunction(() => { const el = document.querySelector('.good-pdf-viewport'); return el && el.scrollWidth > el.clientWidth; });
          await viewer.getByRole('button', { name: 'Zoom out', exact: true }).click(); await fit('full', 2);
          await viewer.getByRole('button', { name: 'Rotate clockwise', exact: true }).click();
          await ready(2); await fit('full', 2);
          // Rotation can replace a previously visible text layer while rendering settles.
          await page.waitForFunction(() => {
            const layer = document.querySelector('[data-page-number="2"][data-rendered="true"] .good-pdf-text-layer');
            if (!layer?.textContent?.trim()) return false;
            const range = document.createRange(); range.selectNodeContents(layer);
            const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
            return selection.toString().length > 0;
          });
          if (width === 390 && theme === 'light') {
            const downloadEvent = page.waitForEvent('download');
            await viewer.getByRole('button', { name: 'Download PDF', exact: true }).click();
            const download = await downloadEvent, stream = await download.createReadStream(), chunks = [];
            for await (const chunk of stream) chunks.push(chunk);
            assert.deepEqual(Buffer.concat(chunks), await readFile(new URL('../public/pdf/welcome-guide.pdf', import.meta.url)));
          }
          await single.uncheck(); await page.waitForFunction(() => document.querySelectorAll('[goodPdfPage]').length === 2); await fit('full', 2); assert.equal(await viewer.locator('[goodPdfPage]').count(), 2);
          if (process.env.GOODUI_BROWSER_ARTIFACTS) {
            await mkdir(process.env.GOODUI_BROWSER_ARTIFACTS, { recursive: true });
            await page.screenshot({ path: path.join(process.env.GOODUI_BROWSER_ARTIFACTS, `pdf-full-${name}-${width}-${theme}.png`) });
          }
          assert.deepEqual(errors, []);
          console.log(`PASS ${name} PDF ${width} ${theme}: full width, live refit, retained page, frame precedence, both reading modes, zoom/rotation/text`);
        } finally { await page.close(); }
      }
    } finally { await browser.close(); }
  }
} finally { if (server) await new Promise(resolve => server.close(resolve)); }
