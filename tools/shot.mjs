// Usage: node tools/shot.mjs <url-or-file> <out.png> [w] [h] [scale] [waitMs]
import puppeteer from 'puppeteer-core';
import path from 'node:path';
const [,, src, out, w = 1200, h = 900, scale = 1, wait = 300] = process.argv;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: +scale });
const [fp, qs] = src.split('?'); const url = /^https?:/.test(src) ? src : 'file:///' + path.resolve(fp).replace(/\\/g, '/') + (qs ? '?' + qs : '');
await page.goto(url, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await new Promise(r => setTimeout(r, +wait));
await page.screenshot({ path: out });
await browser.close();
