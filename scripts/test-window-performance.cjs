/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node regression runner */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    window.__geometryWrites = 0;
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'zeus.desktop.windows.v1') window.__geometryWrites++;
      return original.call(this, key, value);
    };
  });
  const page = await context.newPage();
  await page.goto('http://localhost:3000');
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  await page.waitForFunction(() => localStorage.getItem('zeus.desktop.windows.v1'));
  await page.evaluate(() => { window.__geometryWrites = 0; });
  await page.keyboard.press('Alt+2');
  await page.keyboard.press('Alt+1');
  assert.equal(await page.evaluate(() => window.__geometryWrites), 0);
  const title = await page.locator('.window-profile .window-titlebar').boundingBox();
  await page.mouse.move(title.x + title.width / 2, title.y + 20);
  await page.mouse.down();
  await page.mouse.move(title.x + title.width / 2 + 100, title.y + 85, { steps: 60 });
  await page.mouse.up();
  await page.waitForFunction(() => {
    const saved = JSON.parse(localStorage.getItem('zeus.desktop.windows.v1'));
    const live = document.querySelector('.window-profile').getBoundingClientRect();
    return Math.abs(saved.profile.x - live.x) < 1 && Math.abs(saved.profile.y - live.y) < 1;
  });
  const writes = await page.evaluate(() => window.__geometryWrites);
  assert(writes <= 2, `Expected debounced persistence, got ${writes} writes`);
  console.log('PASS Focus changes do not write geometry; a 60-step drag saves only ' + writes + ' time(s)');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.keyboard.press('Alt+2');
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  const detail = page.locator('.windows-layer .window-projects .project-detail');
  await detail.evaluate(element => { element.scrollTop = 190; });
  const originalScroll = await detail.evaluate(element => element.scrollTop);
  await page.locator('.windows-layer .window-projects .traffic-minimize').click();
  await page.locator('.genie-layer').waitFor();
  const scrolls = await page.locator('.genie-layer .project-detail').evaluateAll(elements => elements.filter(element => getComputedStyle(element).visibility !== 'hidden').map(element => element.scrollTop));
  assert(originalScroll > 0 && scrolls.length > 0);
  assert(scrolls.every(scroll => scroll === originalScroll));
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await page.keyboard.press('Alt+2');
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  assert.equal(await detail.evaluate(element => element.scrollTop), originalScroll);
  console.log('PASS Optimized snapshots preserve scrolled project content and restore the original state');
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
