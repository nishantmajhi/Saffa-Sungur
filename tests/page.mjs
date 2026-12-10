// Reads the shipped page and hands its parts to the tests, so they test the
// exact file that goes online rather than a copy of its logic.
import { readFileSync } from 'node:fs';

export const PAGE = new URL('../index.html', import.meta.url);
export const html = readFileSync(PAGE, 'utf8');

const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];

export const logicSource = scripts.find(([, attrs]) => attrs.includes('id="order-logic"'))?.[2];
export const mainSource = scripts.find(([, attrs]) => attrs.trim() === '')?.[2];

const EXPORTS = ['MAX_QTY', 'fmt', 'escapeAttr', 'whatsappLink', 'greeting', 'qtyOf', 'setQty',
  'summarizeOrder', 'priceMarkup', 'qtyMarkup'];

export function loadLogic() {
  return new Function(`${logicSource}\nreturn { ${EXPORTS.join(', ')} };`)();
}

export const LOGIC_NAMES = EXPORTS;

// Every dish on the menu, read the way the page reads it: the name is the
// <h4> text and the price is data-price.
export const dishes = [...html.matchAll(/<li class="dish" data-price="([^"]*)"><h4>(.*?)<\/h4><p>(.*?)<\/p><\/li>/g)]
  .map(([, price, name, desc]) => ({ price, name: decode(name).trim(), desc: decode(desc) }));

function decode(s) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
}

export function constant(name) {
  const m = mainSource.match(new RegExp(`const ${name}\\s*=\\s*"([^"]*)"`));
  return m?.[1];
}
