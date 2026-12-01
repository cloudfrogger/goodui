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
      for (const [width, height] of [[1440, 844], [1000, 844], [641, 844], [640, 844], [390, 844], [320, 844], [390, 568]]) for (const theme of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: { width, height } });
        try {
          await page.context().addCookies([{ name: 'goodui-theme', value: theme, url: base }]);
          await page.goto(`${base}/examples/patient-records/example`);
          await page.getByRole('button', { name: 'New entry', exact: true }).waitFor();
          const check = async () => {
            const size = await page.evaluate(() => ({
              width: innerWidth, height: innerHeight, documentHeight: document.documentElement.scrollHeight,
              documentWidth: document.documentElement.scrollWidth, windowY: scrollY,
            }));
            assert(size.documentHeight <= size.height + 1, `${name} ${width} ${theme}: document overflow ${JSON.stringify(size)}`);
            assert(size.documentWidth <= size.width + 1, `${name}: horizontal document overflow`);
            assert.equal(size.windowY, 0, `${name}: workspace must scroll internally`);
          };
          await check();
          const activity = page.locator('good-tab:not([hidden]) good-table');
          await activity.locator(width > 640 ? 'table' : '.good-table-cards').waitFor();
          assert.equal(await activity.locator('table').count(), width > 640 ? 1 : 0, `${name} ${width}: desktop must retain native table`);
          assert.equal(await activity.locator('.good-table-cards').count(), width <= 640 ? 1 : 0);
          if (process.env.GOODUI_BROWSER_ARTIFACTS && name === 'Chromium' && [1000, 641, 640, 390].includes(width) && height === 844) {
            await mkdir(process.env.GOODUI_BROWSER_ARTIFACTS, { recursive: true });
            await page.screenshot({ path: path.join(process.env.GOODUI_BROWSER_ARTIFACTS, `activity-${width}-${theme}.png`) });
          }
          const cards = page.locator('.good-table-card-scroll');
          if (await cards.isVisible()) {
            await cards.evaluate(el => { el.scrollTop = 300; });
            assert(await cards.evaluate(el => el.scrollTop > 0));
            await check();
          }
          await page.evaluate(() => window.scrollTo(0, 10000));
          await check();
          await page.getByRole('button', { name: 'Open record entry', exact: true }).last().click();
          await page.getByRole('heading', { name: 'Record entry', exact: true }).waitFor();
          await page.keyboard.press('Escape');
          const screenshot = async section => {
            if (process.env.GOODUI_BROWSER_ARTIFACTS && name === 'Chromium' && [1440, 390].includes(width) && height === 844) {
              await mkdir(process.env.GOODUI_BROWSER_ARTIFACTS, { recursive: true });
              await page.screenshot({ path: path.join(process.env.GOODUI_BROWSER_ARTIFACTS, `${section}-${width}-${theme}.png`) });
            }
          };
          const checkInset = async layout => {
            await page.locator(`good-tab[data-layout="${layout}"]:not([hidden])`).waitFor();
            const geometry = await page.locator('good-tab:not([hidden])').evaluate(el => {
              const panel = el.getBoundingClientRect(), child = el.firstElementChild.getBoundingClientRect();
              return { layout: el.dataset.layout, left: child.left - panel.left, right: panel.right - child.right,
                padding: getComputedStyle(el).paddingLeft, overflow: el.scrollWidth - el.clientWidth };
            });
            assert.equal(geometry.layout, layout);
            assert.equal(geometry.padding, '16px');
            assert(Math.abs(geometry.left - 16) <= 1, JSON.stringify(geometry));
            assert(Math.abs(geometry.right - 16) <= 1, JSON.stringify(geometry));
            assert(geometry.overflow <= 1, JSON.stringify(geometry));
          };
          await page.getByRole('tab', { name: /^Documents/ }).click();
          await checkInset('fillpadded');
          await screenshot('documents');
          await check();
          await page.locator('input[type="file"]').setInputFiles({ name: 'example-document.txt', mimeType: 'text/plain', buffer: Buffer.from('Fictional example document') });
          await page.locator('good-tab:not([hidden]) good-table').getByText('example-document.txt', { exact: true }).waitFor();
          const boundedTable = await page.locator('good-tab:not([hidden])').evaluate(el => {
            const panel = el.getBoundingClientRect(), table = el.querySelector('good-table').getBoundingClientRect();
            return { bottomInset: panel.bottom - table.bottom, panelOverflow: el.scrollHeight - el.clientHeight };
          });
          assert(Math.abs(boundedTable.bottomInset - 16) <= 1, JSON.stringify(boundedTable));
          assert(boundedTable.panelOverflow <= 1, JSON.stringify(boundedTable));
          await page.getByRole('tab', { name: 'Details', exact: true }).click();
          await page.getByRole('button', { name: 'Edit patient details', exact: true }).waitFor();
          await checkInset('page');
          await screenshot('details');
          await check();
          const panel = page.locator('good-tab:not([hidden])');
          await panel.evaluate(el => { el.scrollTop = el.scrollHeight; });
          await page.getByRole('button', { name: 'Edit patient details', exact: true }).click();
          await page.getByRole('heading', { name: 'Edit patient details', exact: true }).waitFor();
          await page.keyboard.press('Escape');
          await page.getByRole('tab', { name: /^Documents/ }).click();
          await page.locator('good-tab:not([hidden]) good-table').getByText('example-document.txt', { exact: true }).waitFor();
          await check();
          console.log(`PASS ${name} ${width}x${height} ${theme}: document bounded, inner scrolling, panel insets, filled documents, retained upload and reachable editing`);
        } finally { await page.close(); }
      }
      for (const width of [1440, 390, 320]) for (const theme of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: { width, height: 844 } });
        try {
          await page.context().addCookies([{ name: 'goodui-theme', value: theme, url: base }]);
          await page.goto(`${base}/components/tabs`);
          const list = page.getByRole('tablist', { name: 'Tabs with actions', exact: true });
          await list.waitFor();
          const tabs = page.locator('good-tabs').filter({ has: list });
          const actions = tabs.locator('.good-tabs-actions');
          await actions.getByRole('button', { name: 'Refresh', exact: true }).click();
          await page.getByText('Refreshed overview', { exact: true }).waitFor();
          const before = await actions.boundingBox();
          await list.evaluate(el => { el.scrollLeft = el.scrollWidth; });
          const after = await actions.boundingBox();
          assert(Math.abs(before.x - after.x) <= 1, 'Actions must not move with the tab scroller');
          assert(after.x >= 0 && after.x + after.width <= width + 1, 'Actions must stay inside the viewport');
          if (width <= 390) {
            assert(await list.evaluate(el => el.scrollWidth > el.clientWidth), 'Mobile tabs must scroll independently');
            assert(await list.evaluate(el => el.clientWidth >= 112), 'Keep enough room to read a tab label beside scroll controls');
          }
          await list.getByRole('tab', { name: 'Settings', exact: true }).click();
          const alerts = actions.getByRole('switch', { name: 'Alerts', exact: true });
          await alerts.click();
          assert(await alerts.isChecked());
          assert.equal(await list.getByRole('tab', { name: 'Settings', exact: true }).getAttribute('aria-selected'), 'true');
          const menuButton = actions.getByRole('button', { name: 'Section actions', exact: true });
          await menuButton.click();
          const item = page.getByRole('menuitem', { name: 'Export settings', exact: true });
          await item.waitFor();
          const itemBox = await item.boundingBox();
          assert(itemBox.x >= 0 && itemBox.x + itemBox.width <= width + 1, 'Dropdown must remain reachable without clipping');
          await item.click();
          await page.getByText('Export settings', { exact: true }).waitFor();
          await menuButton.press('ArrowLeft');
          assert.equal(await list.getByRole('tab', { name: 'Settings', exact: true }).getAttribute('aria-selected'), 'true');
          await list.getByRole('tab', { name: 'Settings', exact: true }).press('ArrowRight');
          await actions.getByRole('button', { name: 'Refresh', exact: true }).waitFor();
          assert.equal(await list.getByRole('tab', { name: 'Full history', exact: true }).getAttribute('aria-selected'), 'true');
          await page.waitForFunction(() => {
            const list = document.querySelector('[role="tablist"][aria-label="Tabs with actions"]');
            const selected = list?.querySelector('[aria-selected="true"]');
            if (!list || !selected) return false;
            const strip = list.getBoundingClientRect(), tab = selected.getBoundingClientRect();
            return tab.left >= strip.left - 1 && tab.right <= strip.right + 1;
          });
          const empty = page.locator('good-tabs').filter({ has: page.getByRole('tablist', { name: 'Profile tabs', exact: true }) });
          assert.equal(await empty.locator('.good-tabs-actions').evaluate(el => getComputedStyle(el).display), 'none');
          assert(await empty.locator('.good-tabs-header').evaluate(el => Math.abs(el.getBoundingClientRect().height - el.querySelector('.good-tabs-bar').getBoundingClientRect().height) <= 1));
          if (process.env.GOODUI_BROWSER_ARTIFACTS) {
            await mkdir(process.env.GOODUI_BROWSER_ARTIFACTS, { recursive: true });
            await list.scrollIntoViewIfNeeded();
            await page.screenshot({ path: path.join(process.env.GOODUI_BROWSER_ARTIFACTS, `tabs-actions-${name}-${width}-${theme}.png`) });
          }
          console.log(`PASS ${name} tabs actions ${width} ${theme}: independent scrolling, button/dropdown/switch, active-tab state, keyboard and empty slot`);
        } finally { await page.close(); }
      }
    } finally { await browser.close(); }
  }
} finally { if (server) await new Promise(resolve => server.close(resolve)); }
