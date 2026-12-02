// Copyright Cloudfrogger, Inc.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, firefox } from 'playwright';

const root = fileURLToPath(new URL('../dist/homepage/browser/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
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
        const reduced = width === 320 && theme === 'dark';
        const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
        try {
          const errors = []; page.on('pageerror', e => errors.push(e.message));
          await page.context().addCookies([{ name: 'goodui-theme', value: theme, url: base }]);
          await page.goto(`${base}/components/thumbnails`);
          await page.getByRole('heading', { name: 'Thumbnails', exact: true }).waitFor();
          for (const size of [64, 96]) {
            await page.waitForFunction(size => {
              const group = document.querySelector(`[aria-label="${size} pixel thumbnail states"]`);
              return group && [...group.querySelectorAll('good-thumbnail')].map(el => el.dataset.state).join(',') === 'loaded,loaded,loading,unavailable,error';
            }, size);
            const group = page.getByRole('group', { name: `${size} pixel thumbnail states`, exact: true });
            const geometry = await group.locator('good-thumbnail').evaluateAll(elements => elements.map(el => {
              const box = el.getBoundingClientRect(), img = el.querySelector('img');
              return { width: box.width, height: box.height, image: img && el.dataset.state === 'loaded' ? { fit: getComputedStyle(img).objectFit,
                naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, alt: img.alt } : null };
            }));
            for (const box of geometry) { assert.equal(box.width, size); assert.equal(box.height, size); if (box.image) assert.equal(box.image.fit, 'contain'); }
            assert(geometry[0].image.naturalWidth > geometry[0].image.naturalHeight);
            assert(geometry[1].image.naturalWidth < geometry[1].image.naturalHeight);
            assert.equal(geometry[0].image.alt, 'Landscape example');
            assert.equal(await group.getByRole('button').count(), 0, 'Static thumbnails must not be buttons');
            await group.getByRole('img', { name: 'Unavailable example. Thumbnail unavailable', exact: true }).waitFor();
            await group.getByRole('img', { name: 'Failed example. Thumbnail failed to load', exact: true }).waitFor();
            assert.equal(await group.locator('.good-thumbnail-placeholder[data-state="loading"] svg').evaluate(el => getComputedStyle(el).animationName), reduced ? 'none' : 'good-thumbnail-spin');
          }
          const initialUrl = page.url();
          const counter = count => page.getByText(`Activations: ${count}`, { exact: false }).waitFor();
          const portrait = page.getByRole('button', { name: 'Select portrait example', exact: true });
          await portrait.click(); await counter(1);
          await portrait.press('Enter'); await counter(2);
          await portrait.press('Space'); await counter(3);
          await portrait.press('Tab'); await page.keyboard.press('Shift+Tab');
          assert(await portrait.evaluate(el => el === document.activeElement && getComputedStyle(el).outlineStyle !== 'none'));
          const unavailable = page.getByRole('button', { name: 'Select unavailable example', exact: true });
          await unavailable.press('Space'); await counter(4);
          const disabled = page.getByRole('button', { name: 'Disabled thumbnail action', exact: true });
          assert(await disabled.isDisabled()); await disabled.evaluate(el => el.click()); await counter(4);
          await page.getByRole('group', { name: '64 pixel thumbnail states', exact: true }).locator('good-thumbnail').first().click(); await counter(4);
          const table = page.locator('good-table');
          assert.equal(await table.locator('table').count(), width > 640 ? 1 : 0);
          if (width > 640) await table.getByRole('cell', { name: 'Landscape sample', exact: true }).click();
          else await table.locator('.good-table-record').filter({ hasText: 'Landscape sample' }).getByRole('button', { name: 'Select record', exact: true }).click();
          await page.getByText('Table selection: wide', { exact: true }).waitFor();
          const tallButton = table.getByRole('button', { name: 'Select image for Portrait sample', exact: true });
          await tallButton.click(); await counter(5); await tallButton.press('Enter'); await counter(6);
          await page.getByText('Table selection: wide', { exact: true }).waitFor();
          await page.getByRole('switch', { name: '96 px thumbnails', exact: true }).check();
          await page.waitForFunction(() => [...document.querySelectorAll('good-table good-thumbnail')].every(el => el.dataset.size === '96'));
          const boxes = await table.locator('good-thumbnail').evaluateAll(elements => elements.map(el => el.getBoundingClientRect().width));
          assert(boxes.every(value => value === 96));
          if (width <= 640) {
            const layout = await table.locator('.good-table-record').first().evaluate(el => {
              const content = el.querySelector('dl').getBoundingClientRect();
              return { textWidth: el.querySelector('[data-role="primary"] dd').getBoundingClientRect().width,
                contentBottom: content.bottom, selectTop: el.querySelector('.good-table-record-select').getBoundingClientRect().top };
            });
            assert(layout.textWidth >= 80, JSON.stringify(layout));
            assert(layout.selectTop >= layout.contentBottom - 1, JSON.stringify(layout));
          }
          assert.equal(page.url(), initialUrl); assert.equal(await page.getByRole('dialog').count(), 0);
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'No horizontal page overflow');
          if (process.env.GOODUI_BROWSER_ARTIFACTS) {
            await mkdir(process.env.GOODUI_BROWSER_ARTIFACTS, { recursive: true });
            await table.scrollIntoViewIfNeeded();
            await page.screenshot({ path: path.join(process.env.GOODUI_BROWSER_ARTIFACTS, `thumbnail-table-${name}-${width}-${theme}.png`) });
            await page.getByRole('heading', { name: 'Thumbnails', exact: true }).scrollIntoViewIfNeeded();
            await page.screenshot({ path: path.join(process.env.GOODUI_BROWSER_ARTIFACTS, `thumbnail-gallery-${name}-${width}-${theme}.png`) });
          }
          assert.deepEqual(errors, []);
          console.log(`PASS ${name} thumbnails ${width} ${theme}: 64/96, fitted images, states/alt, native activation, disabled, table/cards and independent selection`);
        } finally { await page.close(); }
      }
    } finally { await browser.close(); }
  }
} finally { if (server) await new Promise(resolve => server.close(resolve)); }
