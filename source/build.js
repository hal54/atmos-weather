// Builds ../index.html from src.html plus the embedded map data (geo.json, cities.txt).
// Usage: node build.js            -> GitHub Pages build (adds home-screen app tags)
//        node build.js --artifact -> plain single-file build (no external manifest/icons)
const fs = require('fs'), path = require('path');
const here = f => path.join(__dirname, f);
let src = fs.readFileSync(here('src.html'), 'utf8');
const geo = fs.readFileSync(here('geo.json'), 'utf8');
const cities = fs.readFileSync(here('cities.txt'), 'utf8').replace('New York|US|NY|4067|-7388|173', 'New York|US|NY|4071|-7401|8800');
if (!src.includes('/*GEO*/null') || !src.includes('/*CITIES*/""')) throw new Error('placeholder missing');
src = src.replace('/*GEO*/null', () => geo).replace('/*CITIES*/""', () => JSON.stringify(cities).replace(/</g, '\\u003c'));
const artifact = process.argv.includes('--artifact');
if (!artifact) src = src.replace('<title>', () => [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" href="icons/icon-180.png">',
  '<link rel="icon" type="image/png" href="icons/icon-192.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Atmos">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black">',
  '<title>'].join('\n'));
const out = artifact ? here('atmos-weather.html') : path.join(__dirname, '..', 'index.html');
fs.writeFileSync(out, src);
console.log('wrote', out, Buffer.byteLength(src), 'bytes');
