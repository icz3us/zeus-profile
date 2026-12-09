/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node regression runner */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.__legacyWindowAnimations = [];
    window.__windowMotionFrames = [];
    document.addEventListener('animationstart', event => {
      if (event.target.matches('.windows-layer .desktop-window')) window.__legacyWindowAnimations.push(event.animationName);
    });
    const sample = () => {
      document.querySelectorAll('.genie-layer').forEach(layer => {
        const source = document.querySelector(`.windows-layer .window-${layer.dataset.app}`);
        if (source) window.__windowMotionFrames.push({ opacity: getComputedStyle(source).opacity, transform: getComputedStyle(source).transform });
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto('http://localhost:3000');
  await page.waitForFunction(() => !!localStorage.getItem('zeus.desktop.preferences.v1'));
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  const profile = page.locator('.windows-layer .window-profile');
  const expected = fs.readFileSync(process.env.ASCII_SOURCE || 'C:/Users/iconz/Downloads/ascii-art.txt', 'utf8').replace(/^\uFEFF/, '').trimEnd().replace(/\r\n/g, '\n');
  const actual = await profile.locator('.profile-portrait pre').textContent();
  assert.equal(actual, expected);
  assert.equal(await profile.locator('.organic-art').count(), 0);
  console.log('PASS Supplied ASCII portrait preserved character-for-character; moving art replaced');
  fs.mkdirSync('.impeccable/review/genie-fix/minimize', { recursive: true });
  fs.mkdirSync('.impeccable/review/genie-fix/restore', { recursive: true });
  fs.mkdirSync('.impeccable/review/genie-fix/reduced', { recursive: true });
  await page.screenshot({ path: '.impeccable/review/genie-fix/minimize/00-before.png' });
  await profile.getByRole('button', { name: 'Minimize Profile', exact: true }).click();
  await page.locator('.genie-layer').waitFor();
  const snapshotLayout = await page.evaluate(() => {
    document.querySelectorAll('.genie-band').forEach(band => band.getAnimations().forEach(animation => { animation.pause(); animation.currentTime = 0; }));
    return ['h1', '.fetch-info', '.profile-portrait pre', '.profile-actions .primary-button'].every(selector => {
      const original = document.querySelector('.windows-layer .window-profile ' + selector).getBoundingClientRect();
      return [...document.querySelectorAll('.genie-layer ' + selector)].filter(element => getComputedStyle(element).visibility !== 'hidden').every(element => {
        const clone = element.getBoundingClientRect();
        return Math.abs(original.top - clone.top) < 1 && Math.abs(original.height - clone.height) < 1;
      });
    });
  });
  assert(snapshotLayout);
  assert((await page.locator('.genie-layer *').count()) < 2000);
  console.log('PASS Pruned animation snapshots preserve text geometry with fewer than 2000 extra elements');
  await page.evaluate(() => document.querySelectorAll('.genie-band').forEach(band => band.getAnimations().forEach(animation => { animation.pause(); animation.currentTime = 340; })));
  assert.equal(await page.locator('.genie-band').count(), 40);
  const transforms = await page.locator('.genie-band').evaluateAll(bands => bands.map(band => getComputedStyle(band).transform));
  assert.notEqual(transforms[0], transforms[39]);
  assert.equal(await profile.evaluate(element => element.inert), true);
  await page.screenshot({ path: '.impeccable/review/genie-midpoint.png' });
  for (const [name, time] of [['01-early', 50], ['02-middle', 340], ['03-late', 630]]) {
    await page.evaluate(time => document.querySelectorAll('.genie-band').forEach(band => band.getAnimations().forEach(animation => { animation.currentTime = time; })), time);
    await page.screenshot({ path: `.impeccable/review/genie-fix/minimize/${name}.png` });
  }
  await page.evaluate(() => document.querySelectorAll('.genie-band').forEach(band => band.getAnimations().forEach(animation => animation.play())));
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await profile.waitFor({ state: 'hidden' });
  await page.screenshot({ path: '.impeccable/review/genie-fix/minimize/04-settled.png' });
  await page.screenshot({ path: '.impeccable/review/genie-fix/restore/00-before.png' });
  console.log('PASS Genie mesh deforms the window into the dock and cleans up');
  await page.locator('.dock').getByRole('button', { name: 'Open Profile', exact: true }).click();
  await page.locator('.genie-layer').waitFor();
  await page.evaluate(() => document.querySelectorAll('.genie-band').forEach(band => band.getAnimations().forEach(animation => animation.pause())));
  for (const [name, time] of [['01-early', 50], ['02-middle', 340], ['03-late', 630]]) {
    await page.evaluate(time => document.querySelectorAll('.genie-band').forEach(band => band.getAnimations().forEach(animation => { animation.currentTime = time; })), time);
    await page.screenshot({ path: `.impeccable/review/genie-fix/restore/${name}.png` });
  }
  await page.evaluate(() => document.querySelectorAll('.genie-band').forEach(band => band.getAnimations().forEach(animation => animation.play())));
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await page.screenshot({ path: '.impeccable/review/genie-fix/restore/04-settled.png' });
  assert.equal(await profile.evaluate(element => element.inert), false);
  await profile.getByRole('button', { name: 'Skills & tools', exact: true }).click();
  assert.equal(await profile.locator('.skills-terminal li').count(), 12);
  await page.keyboard.press('Alt+m');
  await page.locator('.genie-layer').waitFor();
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await profile.waitFor({ state: 'hidden' });
  console.log('PASS Reverse dock restoration, retained state and keyboard minimize');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.dock').getByRole('button', { name: 'Open Profile', exact: true }).click();
  assert.equal(await page.locator('.genie-layer').count(), 0);
  await page.screenshot({ path: '.impeccable/review/genie-fix/reduced/00-before.png' });
  await profile.getByRole('button', { name: 'Minimize Profile', exact: true }).click();
  await profile.waitFor({ state: 'hidden' });
  await page.screenshot({ path: '.impeccable/review/genie-fix/reduced/01-settled.png' });
  assert.equal(await page.locator('.genie-layer').count(), 0);
  console.log('PASS Reduced motion skips the Genie effect');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.keyboard.press('Alt+2');
  await page.locator('.genie-layer[data-app="projects"]').waitFor();
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  const projects = page.locator('.windows-layer .window-projects');
  assert.equal(await projects.evaluate(element => getComputedStyle(element).animationName), 'none');
  await projects.getByRole('button', { name: 'Close Projects', exact: true }).click();
  await page.locator('.genie-layer').waitFor();
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await projects.waitFor({ state: 'detached' });
  await page.keyboard.press('Alt+2');
  await page.locator('.genie-layer').waitFor();
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await page.keyboard.press('Alt+w');
  await page.locator('.genie-layer').waitFor();
  await page.locator('.genie-layer').waitFor({ state: 'detached' });
  await projects.waitFor({ state: 'detached' });
  const motion = await page.evaluate(() => ({ legacy: window.__legacyWindowAnimations, frames: window.__windowMotionFrames }));
  assert.deepEqual(motion.legacy, []);
  assert(motion.frames.length > 0);
  assert(motion.frames.every(frame => frame.opacity === '0' && frame.transform === 'none'));
  console.log('PASS Open, restore, minimize, close and reopen use only Genie, with no visible live-window frame or legacy animation');
  assert.deepEqual(errors, []);
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
