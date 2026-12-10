import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadLogic } from './page.mjs';

const {
  MAX_QTY, fmt, whatsappLink, greeting, qtyOf, setQty, summarizeOrder, priceMarkup, qtyMarkup,
} = loadLogic();

const cartOf = (...items) => {
  const cart = new Map();
  for (const [name, price, n] of items) setQty(cart, name, price, n);
  return cart;
};

test('prices are written with Indian/Nepali digit grouping', () => {
  assert.equal(fmt(0), '0');
  assert.equal(fmt(280), '280');
  assert.equal(fmt(1200), '1,200');
  assert.equal(fmt(100000), '1,00,000');
  assert.equal(fmt(12345678), '1,23,45,678');
});

test('the greeting names the shop', () => {
  assert.equal(greeting('Saffa Sungur'), 'Hi Saffa Sungur!');
});

test('whatsappLink puts the number in the path and the message in ?text=', () => {
  assert.equal(whatsappLink('9779800000000', 'Hi'), 'https://wa.me/9779800000000?text=Hi');
  const url = new URL(whatsappLink('9779812345678', 'x'));
  assert.equal(url.origin, 'https://wa.me');
  assert.equal(url.pathname, '/9779812345678');
});

test('whatsappLink encodes every character that would break the URL', () => {
  const msg = "Hi Saffa Sungur! I'd like to order:\n• 1 × Pork Curry & Rice — Rs 360\n\nTotal: Rs 360 #1 ?a=b 100%";
  const link = whatsappLink('9779800000000', msg);
  const query = link.split('?text=')[1];
  assert.doesNotMatch(query, /[\s&#?=•×—%](?![0-9A-F]{2})/, 'raw separators left in the query');
  assert.ok(query.includes('%0A'), 'newlines are sent as %0A');
  assert.ok(query.includes('%26'), '& is escaped, not read as a new parameter');
  assert.equal(new URL(link).searchParams.get('text'), msg, 'WhatsApp reads back exactly the message');
  assert.equal(decodeURIComponent(query), msg);
});

test('qtyOf is 0 for a dish not in the order', () => {
  assert.equal(qtyOf(new Map(), 'Pork Sekuwa'), 0);
  assert.equal(qtyOf(cartOf(['Pork Sekuwa', 280, 3]), 'Pork Sekuwa'), 3);
});

test('setQty adds, changes and removes a dish', () => {
  const cart = new Map();
  assert.equal(setQty(cart, 'Jhol Momo', 250, 1), 1);
  assert.deepEqual(cart.get('Jhol Momo'), { price: 250, n: 1 });
  assert.equal(setQty(cart, 'Jhol Momo', 250, 4), 4);
  assert.deepEqual(cart.get('Jhol Momo'), { price: 250, n: 4 });
  assert.equal(setQty(cart, 'Jhol Momo', 250, 0), 0);
  assert.equal(cart.has('Jhol Momo'), false, 'a dish at 0 leaves the order');
});

test(`setQty caps a dish at ${MAX_QTY} and never goes below 0`, () => {
  assert.equal(MAX_QTY, 30);
  const cart = new Map();
  assert.equal(setQty(cart, 'Pork Chowmein', 200, 31), 30);
  assert.equal(qtyOf(cart, 'Pork Chowmein'), 30);
  assert.equal(setQty(cart, 'Pork Chowmein', 200, qtyOf(cart, 'Pork Chowmein') + 1), 30, '+ at the cap does nothing');
  assert.equal(setQty(cart, 'Pork Chowmein', 200, -1), 0);
  assert.equal(cart.size, 0);
});

test('pressing + and − the way the page does', () => {
  const cart = new Map();
  const plus = () => setQty(cart, 'Pork Thukpa', 230, qtyOf(cart, 'Pork Thukpa') + 1);
  const minus = () => setQty(cart, 'Pork Thukpa', 230, qtyOf(cart, 'Pork Thukpa') - 1);
  plus(); plus(); plus(); minus();
  assert.equal(qtyOf(cart, 'Pork Thukpa'), 2);
  minus(); minus(); minus();
  assert.equal(qtyOf(cart, 'Pork Thukpa'), 0);
  assert.equal(cart.size, 0);
});

test('an empty order counts nothing and totals Rs 0', () => {
  const { count, total, message } = summarizeOrder(new Map(), 'Saffa Sungur');
  assert.equal(count, 0);
  assert.equal(total, 0);
  assert.equal(message, "Hi Saffa Sungur! I'd like to order:\n\n\nTotal: Rs 0");
});

test('count is the number of plates and total is price × quantity summed', () => {
  const { count, total } = summarizeOrder(
    cartOf(['Pork Sekuwa', 280, 2], ['Steamed Momo', 220, 1], ['Family Thali', 950, 3]), 'Saffa Sungur');
  assert.equal(count, 6);
  assert.equal(total, 280 * 2 + 220 + 950 * 3);
});

test('the order message lists each dish with its line total, then the grand total', () => {
  const { message } = summarizeOrder(cartOf(['Pork Sekuwa', 280, 2], ['Steamed Momo', 220, 1]), 'Saffa Sungur');
  assert.equal(message,
    "Hi Saffa Sungur! I'd like to order:\n" +
    '• 2 × Pork Sekuwa — Rs 560\n' +
    '• 1 × Steamed Momo — Rs 220\n' +
    '\n' +
    'Total: Rs 780');
});

test('the message uses the shop name it is given', () => {
  const { message } = summarizeOrder(cartOf(['Momo', 200, 1]), 'Other Place');
  assert.ok(message.startsWith("Hi Other Place! I'd like to order:\n"));
});

test('dishes are listed in the order they were first added', () => {
  const cart = cartOf(['Jhol Momo', 250, 1], ['Pork Choila', 320, 1]);
  setQty(cart, 'Jhol Momo', 250, 2);
  let lines = summarizeOrder(cart, 'S').message.split('\n').filter(l => l.startsWith('•'));
  assert.deepEqual(lines, ['• 2 × Jhol Momo — Rs 500', '• 1 × Pork Choila — Rs 320'], 'changing a quantity keeps its place');
  setQty(cart, 'Jhol Momo', 250, 0);
  setQty(cart, 'Jhol Momo', 250, 1);
  lines = summarizeOrder(cart, 'S').message.split('\n').filter(l => l.startsWith('•'));
  assert.deepEqual(lines, ['• 1 × Pork Choila — Rs 320', '• 1 × Jhol Momo — Rs 250'], 'removed then re-added goes last');
});

test('large totals are grouped the same way as prices on the menu', () => {
  const { total, message } = summarizeOrder(cartOf(['Family Thali', 950, 30], ['Pork Ribs Sekuwa', 340, 30]), 'S');
  assert.equal(total, 38700);
  assert.ok(message.includes('• 30 × Family Thali — Rs 28,500'));
  assert.ok(message.endsWith('Total: Rs 38,700'));
});

test('the tray link for an order is the wa.me link of its message', () => {
  const { message } = summarizeOrder(cartOf(['Pork Sekuwa', 280, 2], ['Steamed Momo', 220, 1]), 'Saffa Sungur');
  assert.equal(whatsappLink('9779800000000', message),
    'https://wa.me/9779800000000?text=' +
    'Hi%20Saffa%20Sungur!%20I\'d%20like%20to%20order%3A%0A' +
    '%E2%80%A2%202%20%C3%97%20Pork%20Sekuwa%20%E2%80%94%20Rs%20560%0A' +
    '%E2%80%A2%201%20%C3%97%20Steamed%20Momo%20%E2%80%94%20Rs%20220%0A' +
    '%0ATotal%3A%20Rs%20780');
});

test("the README's example message is what the page sends", () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const example = readme.match(/```\n( *)(Hi Saffa Sungur![\s\S]*?)\n *```/);
  assert.ok(example, 'README has an example order message');
  const [, indent, body] = example;
  const text = body.split('\n').map(l => (l.startsWith(indent) ? l.slice(indent.length) : l.trimStart())).join('\n');
  const { message } = summarizeOrder(cartOf(['Pork Sekuwa', 280, 2], ['Steamed Momo', 220, 1]), 'Saffa Sungur');
  assert.equal(text, message);
});

test('priceMarkup is the small "Rs" label then the grouped price', () => {
  assert.equal(priceMarkup(280), '<small>Rs</small>280');
  assert.equal(priceMarkup(1200), '<small>Rs</small>1,200');
});

test('a dish name with a quote or markup characters keeps its whole button label', () => {
  // The README tells the owner to rename dishes freely; a name such as
  // 12" Sekuwa Platter used to end the aria-label at the quote.
  const labels = markup => [...markup.matchAll(/aria-label="([^"]*)"/g)].map(m =>
    m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  assert.deepEqual(labels(qtyMarkup('12" Sekuwa Platter')), ['One less 12" Sekuwa Platter', 'Add 12" Sekuwa Platter']);
  assert.deepEqual(labels(qtyMarkup('Momo <Jhol> & Achar')), ['One less Momo <Jhol> & Achar', 'Add Momo <Jhol> & Achar']);
  assert.equal((qtyMarkup('a"><img src=x>').match(/<img/g) || []).length, 0, 'a name cannot add elements');
});

test('qtyMarkup is the −, count and + controls, labelled with the dish', () => {
  assert.equal(qtyMarkup('Pork Sekuwa'),
    '<button class="minus" aria-label="One less Pork Sekuwa">−</button>' +
    '<span class="n">0</span>' +
    '<button class="plus" aria-label="Add Pork Sekuwa">+</button>');
});
