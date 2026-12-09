/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node profiling runner */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(process.env.BENCHMARK_URL || 'http://localhost:3000');
  await page.locator('.boot-screen').waitFor({ state: 'detached' });
  const results = [];
  for (let round = 0; round < 3; round++) {
    for (const [app, key] of [['profile', 'Alt+1'], ['projects', 'Alt+2'], ['terminal', 'Alt+4']]) {
      await page.keyboard.press(key);
      await page.locator('.genie-layer').waitFor({ state: 'detached' });
      const measurement = await page.evaluate(async app => {
        await new Promise(requestAnimationFrame);
        const longTasks = [];
        const observer = new PerformanceObserver(list => longTasks.push(...list.getEntries().map(entry => entry.duration)));
        observer.observe({ type: 'longtask', buffered: false });
        const beforeNodes = document.querySelectorAll('*').length;
        const started = performance.now();
        document.querySelector(`.windows-layer .window-${app} .traffic-minimize`).click();
        const setupMs = performance.now() - started;
        const animationNodes = document.querySelectorAll('*').length - beforeNodes;
        const frameTimes = [];
        let previous = started;
        await new Promise(resolve => {
          const tick = now => {
            frameTimes.push(now - previous); previous = now;
            if (document.querySelector('.genie-layer')) requestAnimationFrame(tick);
            else resolve();
          };
          requestAnimationFrame(tick);
        });
        observer.disconnect();
        const sorted = frameTimes.toSorted((a, b) => a - b);
        return {
          setupMs: Math.round(setupMs * 10) / 10,
          animationNodes,
          frameP95Ms: Math.round(sorted[Math.floor(sorted.length * .95)] * 10) / 10,
          framesOver34Ms: frameTimes.filter(duration => duration > 34).length,
          longTaskMs: Math.round(longTasks.reduce((sum, duration) => sum + duration, 0)),
          totalMs: Math.round(performance.now() - started),
        };
      }, app);
      results.push({ round, app, ...measurement });
    }
  }
  const median = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
  const summary = Object.fromEntries(['setupMs', 'animationNodes', 'frameP95Ms', 'framesOver34Ms', 'longTaskMs', 'totalMs'].map(key => [key, median(results.map(result => result[key]))]));
  const output = { environment: 'Edge headless, 1440×900, 4× CPU throttle, nine minimize samples', summary, results };
  fs.mkdirSync('.impeccable/review/performance', { recursive: true });
  fs.writeFileSync(process.argv[2] || '.impeccable/review/performance/latest.json', JSON.stringify(output, null, 2));
  console.log(JSON.stringify(output, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
