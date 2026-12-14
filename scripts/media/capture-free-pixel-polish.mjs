import { chromium } from '@playwright/test';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [stage, output, origin = 'http://127.0.0.1:5198', sourceOrigin = 'http://127.0.0.1:5199'] =
  process.argv.slice(2);
if (!['before', 'after'].includes(stage) || !output)
  throw new Error(
    'Usage: capture-free-pixel-polish.mjs before|after OUT [BUILD_ORIGIN] [SOURCE_ORIGIN]',
  );
const out = resolve(output);
await mkdir(out, { recursive: true });
const seasons = ['spring', 'summer', 'autumn', 'winter', 'christmas'];
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [],
  results = [];
try {
  for (const width of stage === 'before' ? [1000, 390] : [1000, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
      deviceScaleFactor: 1,
    });
    page.setDefaultTimeout(20000);
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Math.random = () => 0.25;
    });
    await page.goto(origin + '/examples/blog.html');
    await page.waitForFunction(() => document.querySelector('visitor-village')?.ready);
    const widget = page.locator('visitor-village');
    await widget.evaluate((el) => {
      el.setAttribute('paused', '');
      el.setAttribute('count', '32');
    });
    for (const mode of ['illustrated', 'native']) {
      await widget.evaluate(
        (el, mode) => el.toggleAttribute('illustrated', mode === 'illustrated'),
        mode,
      );
      for (const season of stage === 'before' ? ['summer'] : seasons) {
        await widget.evaluate((el, value) => el.setAttribute('season', value), season);
        await page.waitForFunction(
          ({ mode, season }) => {
            const el = document.querySelector('visitor-village');
            return (
              el.ready &&
              el.getAttribute('season') === season &&
              (mode === 'native'
                ? el.getAttribute('data-scene-state') === 'default'
                : el.getAttribute('data-scene-state') === 'ready' &&
                  el.getAttribute('data-scene-season') === season)
            );
          },
          { mode, season },
        );
        await widget.screenshot({ path: `${out}/${stage}-${mode}-${season}-${width}.png` });
        const state = await widget.evaluate((el) => ({
          ready: el.ready,
          count: el.getAttribute('count'),
          links: el.shadowRoot.querySelectorAll('a').length,
          error: el.getAttribute('data-error'),
          widgetWidth: el.getBoundingClientRect().width,
        }));
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        if (!state.ready || state.links || state.error || overflow)
          throw new Error(JSON.stringify({ mode, season, width, state, overflow }));
        results.push({ mode, season, viewportWidth: width, ...state, overflow });
      }
    }
    await page.close();
  }
  const page = await browser.newPage();
  await page.goto(sourceOrigin);
  const art = await page.evaluate(async () => {
    const { createVillageScene } = await import('/src/environment.ts');
    const { ART_PALETTE } = await import('/src/art-palette.ts');
    const colors = new Set(ART_PALETTE.map((c) => c.join(',')));
    const canvas = document.createElement('canvas');
    canvas.width = 1120;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#173c32';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const metrics = [];
    for (const [row, season] of ['spring', 'summer', 'autumn', 'winter', 'christmas'].entries()) {
      const scene = createVillageScene(744, 422, season);
      ctx.fillStyle = '#fff0c7';
      ctx.font = '14px sans-serif';
      ctx.fillText(season, 8, row * 120 + 20);
      for (const [col, kind] of ['cottage', 'shop', 'cabin', 'lamp', 'bench', 'sign'].entries()) {
        const prop = scene.objects.find((p) => p.kind === kind);
        ctx.drawImage(prop.canvas, 110 + col * 165, row * 120 + 15, prop.width, prop.height);
        const pixels = prop.canvas
          .getContext('2d')
          .getImageData(0, 0, prop.width, prop.height).data;
        let paletteMisses = 0;
        for (let i = 0; i < pixels.length; i += 4)
          if (pixels[i + 3] === 255 && !colors.has([...pixels.slice(i, i + 3)].join(',')))
            paletteMisses++;
        metrics.push({ season, kind, width: prop.width, height: prop.height, paletteMisses });
      }
    }
    return { sheet: canvas.toDataURL(), metrics };
  });
  if (art.metrics.some((p) => p.paletteMisses)) throw new Error('Native palette violation');
  await writeFile(`${out}/${stage}-props.png`, Buffer.from(art.sheet.split(',')[1], 'base64'));
  await writeFile(
    `${out}/${stage}-checks.json`,
    JSON.stringify(
      {
        stage,
        browser: browser.version(),
        dpr: 1,
        count: 32,
        reducedMotion: true,
        results,
        native: art.metrics,
        errors,
      },
      null,
      2,
    ) + '\n',
  );
  const direction = JSON.parse(
    await readFile(new URL('../../src/art-direction.json', import.meta.url), 'utf8'),
  );
  const hexes = [...new Set(Object.values(direction.ramps).flat())];
  await writeFile(
    `${out}/village-palette.gpl`,
    'GIMP Palette\nName: Pixel Visitor Village\nColumns: 8\n# Authored project palette\n' +
      hexes
        .map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ') + ' ' + hex)
        .join('\n') +
      '\n',
  );
  if (stage === 'after') {
    for (const [mode, width] of [
      ['illustrated', 1000],
      ['native', 390],
    ]) {
      const urls = await Promise.all(
        ['before', 'after'].map(
          async (value) =>
            'data:image/png;base64,' +
            (await readFile(`${out}/${value}-${mode}-summer-${width}.png`)).toString('base64'),
        ),
      );
      const comparison = await page.evaluate(async (urls) => {
        const images = await Promise.all(
          urls.map(async (url) => {
            const image = new Image();
            image.src = url;
            await image.decode();
            return image;
          }),
        );
        const canvas = document.createElement('canvas'),
          gap = 24,
          margin = 16;
        canvas.width = images[0].width * 2 + gap + margin * 2;
        canvas.height = images[0].height + 64;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#173c32';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = 'bold 18px sans-serif';
        ctx.fillStyle = '#fff0c7';
        for (let i = 0; i < 2; i++) {
          const x = margin + i * (images[0].width + gap);
          ctx.fillText(i ? 'AFTER · 수정 후' : 'BEFORE · 수정 전', x, 28);
          ctx.drawImage(images[i], x, 44);
        }
        return canvas.toDataURL();
      }, urls);
      await writeFile(
        `${out}/comparison-${mode}.png`,
        Buffer.from(comparison.split(',')[1], 'base64'),
      );
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(
    JSON.stringify({
      stage,
      widgetScreens: results.length,
      nativeProps: art.metrics.length,
      paletteMisses: 0,
      pageErrors: errors.length,
      out,
    }),
  );
} finally {
  await browser.close();
}
