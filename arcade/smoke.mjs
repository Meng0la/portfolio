import {
  chromium
} from 'playwright';
import assert from 'node:assert/strict';
import {
  createServer
} from 'node:http';
import {
  readFile
} from 'node:fs/promises';
import {
  resolve,
  extname,
  sep
} from 'node:path';
const root = resolve('dist');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
  '.json': 'application/json',
  '.zip': 'application/zip',
  '.webp': 'image/webp'
};
const server = createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    if (!u.pathname.startsWith('/portfolio/')) {
      res.writeHead(404).end();
      return;
    }
    const p = resolve(root, decodeURIComponent(u.pathname.slice(11)) || 'index.html');
    if (p !== root && !p.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    const data = await readFile(p);
    res.writeHead(200, {
      'Content-Type': mime[extname(p)] || 'application/octet-stream'
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port + '/portfolio/';
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({
    reducedMotion: 'reduce'
  });
  const errors = [];
  const failedAssets = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => {
    if (r.url().includes('/vendor/') && r.status() >= 400) failedAssets.push(r.url() + ' ' + r.status());
  });
  await page.goto(base, {
    waitUntil: 'domcontentloaded'
  });
  await page.locator('#case-study').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('.ev-panel').count(), 6);
  for (const src of await page.locator('.ev-panel img').evaluateAll(imgs => imgs.map(i => i.src))) {
    const r = await page.request.get(src);
    assert.equal(r.status(), 200);
  }
  await page.locator('#ev-next').click();
  assert.equal(await page.locator('#ev-counter').innerText(), '02 / 06');
  assert.equal(await page.locator('#ev-title').innerText(), 'Página falsa');
  await page.locator('#ev-zoom').click();
  assert.equal(await page.locator('#ev-lightbox').evaluate(d => d.open), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#ev-lightbox').evaluate(d => d.open), false);
  await page.locator('#lang').click();
  await page.waitForFunction(() => document.querySelector('#ev-title').textContent === 'Fake page');
  await page.locator('#lang').click();
  await page.locator('#ev-prev').click();
  assert.equal(await page.locator('#ev-counter').innerText(), '01 / 06');
  await page.locator('#playground').scrollIntoViewIfNeeded();
  await page.locator('#farmSpeed').selectOption('4');
  await page.locator('#farmExample').click();
  await page.locator('#farmRun').click();
  await page.waitForFunction(() => /Missão concluída|Mission complete/.test(document.querySelector('#farmFeedback').textContent), {}, {
    timeout: 90000
  });
  assert.match(await page.locator('#farmLog').innerText(), /Pyodide/);
  await page.locator('#sqlTab').click();
  await page.locator('#sqlSpeed').selectOption('4');
  await page.locator('#sqlExample').click();
  await page.locator('#sqlRun').click();
  await page.waitForFunction(() => /Missão concluída|Mission complete/.test(document.querySelector('#sqlFeedback').textContent), {}, {
    timeout: 60000
  });
  assert.equal(await page.locator('#sqlResult tbody tr').count(), 5);
  assert.match(await page.locator('#sqlEngine').innerText(), /browser/);
  await page.locator('#sqlFree').check();
  await page.locator('#sqlCode').fill('CREATE TABLE demo (id INTEGER PRIMARY KEY, qty INTEGER); INSERT INTO demo VALUES (1,42); SELECT qty FROM demo;');
  await page.locator('#sqlRun').click();
  await page.waitForFunction(() => /Modo livre: alterações preservadas|Free mode: changes retained/.test(document.querySelector('#sqlFeedback').textContent), {}, {
    timeout: 60000
  });
  assert.equal(await page.locator('#sqlResult tbody td').first().innerText(), '42');
  assert.deepEqual(failedAssets, []);
  assert.deepEqual(errors, []);
  console.log('PASS: Pyodide, SQLite, mission checks and free-mode writes, under /portfolio/.');
} finally {
  await browser?.close();
  await new Promise(r => server.close(r));
}
