// Erzeugt public/icon.svg und die PNG-Icons (einmalig, mit Playwright).
// Aufruf: node scripts/make-icons.mjs
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { quappi } = await server.ssrLoadModule('/src/art.js');
await server.close();

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="0" fill="#2b9be0"/>
  <circle cx="256" cy="256" r="230" fill="#5cc6f2"/>
  <path d="M40 330 q54 -26 108 0 t108 0 t108 0 t108 0 V512 H40z" fill="#1e7fc0"/>
  <g transform="translate(268 250) scale(3.6)">${quappi({ mood: 'happy' })}</g>
</svg>`;
writeFileSync('public/icon.svg', svg);

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: `public/${name}`, omitBackground: false });
}
await browser.close();
console.log('Icons erzeugt.');
