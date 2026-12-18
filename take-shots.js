// take-shots.js — ambil 4 screenshot: render ASLI game di headless Chromium.
// Usage: node serve.ts --port 8123 & node take-shots.js screenshots/
// Memakai playwright-core dari cache (NODE_PATH), tanpa install node_modules di repo.
const { chromium } = require('playwright-core');
const path = require('node:path');
const fs = require('node:fs');

const SHOTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'shots.json'), 'utf8'));

(async () => {
  const browser = await chromium.launch({
    executablePath: path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'),
    args: ['--no-sandbox', '--disable-gpu'],
  });
  const outDir = process.argv[2] || path.join(__dirname, 'screenshots');
  fs.mkdirSync(outDir, { recursive: true });
  for (const shot of SHOTS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 480 } });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`http://localhost:8123/index.html${shot.query}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(300);
    await page.locator('#game').screenshot({ path: path.join(outDir, shot.name), type: 'jpeg', quality: 85 });
    console.log('shot', shot.name, errors.length ? `CONSOLE ERRORS: ${errors.join(' | ')}` : 'ok');
    await page.close();
  }
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
