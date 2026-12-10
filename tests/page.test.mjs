import { test } from 'node:test';
import assert from 'node:assert/strict';
import { html, logicSource, mainSource, LOGIC_NAMES, dishes, constant } from './page.mjs';

test('the page has the order-logic block, and it runs before the page script', () => {
  assert.ok(logicSource, 'no <script id="order-logic"> in the page');
  assert.ok(mainSource, 'no page script');
  assert.ok(html.indexOf('id="order-logic"') < html.indexOf(mainSource), 'the page script would call functions not yet defined');
});

test('both scripts parse', () => {
  assert.doesNotThrow(() => new Function(logicSource));
  assert.doesNotThrow(() => new Function(mainSource));
});

test('the order-logic block never touches the page', () => {
  assert.doesNotMatch(logicSource, /\b(document|window|querySelector|addEventListener|innerHTML|localStorage)\b/);
});

test('the page script does not redeclare a name from the order-logic block', () => {
  // Two classic scripts share one global scope, so a second `const fmt`
  // would be a SyntaxError and the whole page script would not run.
  for (const name of LOGIC_NAMES) {
    assert.doesNotMatch(mainSource, new RegExp(`^\\s*(const|let|var|function)\\s+${name}\\b`, 'm'), name);
  }
});

test('the page script uses the order logic rather than its own copy', () => {
  for (const name of ['whatsappLink', 'greeting', 'summarizeOrder', 'setQty', 'qtyOf', 'priceMarkup', 'qtyMarkup', 'fmt']) {
    assert.match(mainSource, new RegExp(`\\b${name}\\(`), name);
  }
  assert.doesNotMatch(mainSource, /encodeURIComponent|toLocaleString|Math\.min/);
});

test('the shop details are in a form the links accept', () => {
  assert.match(constant('WHATSAPP_NUMBER'), /^\d{8,15}$/, 'wa.me wants digits only, country code first');
  assert.match(constant('PHONE_DIAL'), /^\+?\d{6,15}$/, 'tel: wants a plain number');
  assert.ok(constant('PHONE_SHOWN'));
  assert.match(constant('MAP_LINK'), /^https:\/\//);
  assert.equal(constant('SHOP_NAME'), 'Saffa Sungur');
});

test('every dish has a name, a short line and a whole-rupee price', () => {
  assert.equal(dishes.length, html.match(/<li class="dish" /g).length, 'a dish line is not in the one-line form the README shows');
  assert.equal(dishes.length, 10);
  for (const d of dishes) {
    assert.ok(d.name, 'empty dish name');
    assert.ok(d.desc, `${d.name}: empty short line`);
    assert.match(d.price, /^[1-9]\d*$/, `${d.name}: data-price must be digits only`);
  }
});

test('dish names are unique, because the order is kept by name', () => {
  const names = dishes.map(d => d.name);
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
});

test('the menu the README describes', () => {
  const byName = Object.fromEntries(dishes.map(d => [d.name, Number(d.price)]));
  assert.equal(byName['Pork Sekuwa'], 280);
  assert.equal(byName['Steamed Momo'], 220);
  assert.equal(byName['Pork Curry & Rice'], 360);
  assert.equal(byName['Family Thali'], 950);
});

test('search and share tags point at the published site and an image that ships', async () => {
  const { existsSync, readFileSync } = await import('node:fs');
  const site = 'https://nishantmajhi.github.io/Saffa-Sungur/';
  const meta = (attr, key) => html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)">`))?.[1];
  assert.match(html, /<html lang="en">/);
  assert.ok(meta('name', 'description')?.length > 50);
  assert.match(html, new RegExp(`<link rel="canonical" href="${site}">`));
  assert.equal(meta('property', 'og:url'), site);
  for (const image of [meta('property', 'og:image'), meta('name', 'twitter:image')]) {
    assert.ok(image.startsWith(site), image);
    const file = decodeURIComponent(image.slice(site.length));
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `${file} is not in the repository`);
    assert.match(readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8'), new RegExp(`"${file}"`), `${file} is not published`);
  }
  assert.match(readFileSync(new URL('../robots.txt', import.meta.url), 'utf8'), new RegExp(`Sitemap: ${site}sitemap.xml`));
  assert.match(readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8'), new RegExp(`<loc>${site}</loc>`));
});

test('every Pages URL in the site, README and workflow is on the nishantmajhi account', async () => {
  const { readFileSync } = await import('node:fs');
  const site = 'https://nishantmajhi.github.io/Saffa-Sungur/';
  for (const file of ['index.html', 'robots.txt', 'sitemap.xml', 'README.md', '.github/workflows/pages.yml']) {
    const urls = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').match(/https:\/\/[\w.-]+\.github\.io\/[^\s"'<>)`]*/g) || [];
    assert.ok(urls.length > 0, `${file} names no Pages URL`);
    for (const url of urls) assert.ok(url.startsWith(site), `${file}: ${url}`);
  }
});

test('the page does not bounce past its ends when scrolled', () => {
  assert.match(html, /html,body\{overscroll-behavior:none;\}/);
});
