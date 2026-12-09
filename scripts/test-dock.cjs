/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node regression runner */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://localhost:3000');
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  const dock = page.getByRole('navigation', { name: 'Application dock' });
  const profile = page.locator('.windows-layer .window-profile');
  await dock.getByRole('button', { name: 'Minimize Profile', exact: true }).click();
  await profile.waitFor({ state: 'hidden' });
  await dock.getByRole('button', { name: 'Open Profile', exact: true }).click();
  await profile.waitFor({ state: 'visible' });
  assert.equal(await page.locator('.windows-layer .window-profile').count(), 1);
  console.log('PASS Clicking the active dock app minimizes; clicking it again restores the same window');
  await dock.getByRole('button', { name: 'Open Projects', exact: true }).click();
  await page.locator('.window-projects').waitFor({ state: 'visible' });
  await dock.getByRole('button', { name: 'Open Profile', exact: true }).click();
  assert(await profile.evaluate(element => element.classList.contains('is-active')));
  assert(await page.locator('.window-projects').isVisible());
  console.log('PASS Clicking a background app brings it forward without minimizing it');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await dock.getByRole('button', { name: 'Minimize Profile', exact: true }).click();
  await page.locator('.genie-layer[data-app="profile"]').waitFor();
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await profile.waitFor({ state: 'hidden' });
  await dock.getByRole('button', { name: 'Open Profile', exact: true }).click();
  await page.locator('.genie-layer[data-app="profile"]').waitFor();
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await profile.waitFor({ state: 'visible' });
  console.log('PASS Dock toggling retains the Genie minimize/restore animation');
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
