/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node regression runner */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  fs.mkdirSync('.impeccable/review/boot', { recursive: true });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.locator('.boot-screen').waitFor();
  assert(await page.locator('.zeus-desktop').evaluate(element => element.parentElement.inert));
  await page.keyboard.press('Alt+2');
  assert.equal(await page.locator('.windows-layer .window-projects').count(), 0);
  await page.screenshot({ path: '.impeccable/review/boot/desktop.png' });
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  assert(!(await page.locator('.zeus-desktop').evaluate(element => element.parentElement.inert)));
  assert(await page.locator('.window-profile').evaluate(element => element === document.activeElement));
  console.log('PASS Boot appears before desktop, blocks background controls, then hands off focus');

  await page.addInitScript(() => {
    const fontGate = new Promise(resolve => { window.__releaseFonts = resolve; });
    Object.defineProperty(document.fonts, 'ready', { get: () => fontGate });
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1400);
  assert(await page.locator('.boot-screen').isVisible());
  await page.evaluate(() => window.__releaseFonts());
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  console.log('PASS Boot waits for actual font readiness rather than a fake percentage');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.boot-screen').waitFor();
  await page.screenshot({ path: '.impeccable/review/boot/mobile.png' });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  console.log('PASS Mobile layout and Skip intro escape hatch');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.boot-screen').waitFor({ state: 'detached', timeout: 7000 });
  console.log('PASS Stalled fonts cannot trap visitors behind the loader');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  const animation = await page.locator('.boot-progress>span').evaluate(element => getComputedStyle(element).animationName);
  assert.equal(animation, 'none');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  console.log('PASS Reduced-motion boot remains functional without looping motion');
  const noJS = await browser.newContext({ javaScriptEnabled: false });
  const plain = await noJS.newPage();
  await plain.goto('http://localhost:3000');
  await plain.getByRole('link', { name: 'Read portfolio instead' }).click();
  await plain.waitForURL('**/readme');
  assert((await plain.locator('main').innerText()).includes('Hello, I’m Zeus.'));
  console.log('PASS Server-rendered loader offers a working no-JavaScript portfolio fallback');
  assert.deepEqual(errors, []);
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
