# Saffa Sungur

A one-page website for **Saffa Sungur** ("Clean Pig"), a pork restaurant.
Customers read the menu, tap **+** on the dishes they want, and send the whole
order to the restaurant on WhatsApp in one tap.

Live demo: <https://nishantmajhi.github.io/Saffa-Sungur/>

The whole site is one file, `index.html`: the HTML, the CSS, the JavaScript,
the logo and the favicon are all inside it. There is no server, database or
build step. Open it in a browser and it works, and it still works if you send
someone just that one file. The only thing it fetches from the internet is the
three Google Fonts; without a connection it falls back to the system font.

| File | What it is |
| --- | --- |
| `index.html` | The site |
| `ai generated.jpg` | The logo at full size. The page does not use it; it is the picture shown when a link to the site is shared |
| `robots.txt`, `sitemap.xml` | For search engines, pointing at the live demo address |
| `tests/` | The test suite |
| `.github/workflows/pages.yml` | Runs the tests and publishes the site to GitHub Pages |

---

## 1. Before you publish: things you must edit

Open `index.html` in any text editor (Notepad, VS Code and so on).

### a) Your phone, WhatsApp and map link

Near the bottom of the file, in the `<script>` that starts with
`YOUR DETAILS`, there is one block:

```js
const WHATSAPP_NUMBER = "9779800000000";      // digits only: country code + number, no + or spaces
const PHONE_DIAL      = "+9779800000000";     // used by every Call button
const PHONE_SHOWN     = "+977 98-0000-0000";  // how the number is written on the page
const MAP_LINK        = "https://maps.google.com/?q=Saffa+Sungur"; // paste your Google Maps share link
```

These are placeholders. Change them and every Call, WhatsApp and Directions
button on the page follows, along with the phone number written in the
"Find us" section. Example: a Nepal number `98-1234-5678` becomes
`"9779812345678"` for WhatsApp and `"+9779812345678"` for calls.

### b) Menu items and prices

Each dish is one line inside `<section class="menu" id="menu">`:

```html
<li class="dish" data-price="280"><h4>Pork Sekuwa</h4><p>Charcoal-grilled, timur &amp; chili</p></li>
```

- `<h4>`: the dish name. Each name must be different from every other, because
  the order is kept by name. Two dishes with the same name would share one
  count.
- `data-price`: the price in Rs, **digits only** (`1200`, not `1,200` or
  `Rs 1200`). The price on screen and in the WhatsApp message both come from
  it, and the page adds the commas itself.
- `<p>`: one short line.

Copy a whole `<li class="dish">…</li>` line to add a dish, or delete one to
remove it. Keep each dish on one line, in this form; the tests check every dish
against it. Write `&amp;` for `&` in a name, as in `Pork Curry &amp; Rice`.

### c) Address and hours

In `<section class="find" id="find">`, replace `Your tole, landmark, town` and
the hours line.

### d) The "Nothing to hide" kitchen list

In `<section class="kitchen" id="kitchen">`, six short items describe your
hygiene practices. **Keep only the ones that are actually true for your
kitchen.** This is the core promise of the business.

### e) If the site goes online somewhere other than the demo address

The page tells search engines and link previews that it lives at
`https://nishantmajhi.github.io/Saffa-Sungur/`. If you publish it at
another address, replace that address in `index.html` (the `canonical`,
`og:url`, `og:image` and `twitter:image` lines in `<head>`), in `robots.txt` and
in `sitemap.xml`.

---

## 2. How customers order

1. The customer taps **+** next to a dish (again for more, **−** for fewer).
   One dish goes up to 30.
2. A bar slides up at the bottom showing the number of plates and the total.
3. They tap **Send order**, and WhatsApp opens with the order written out:

   ```
   Hi Saffa Sungur! I'd like to order:
   • 2 × Pork Sekuwa — Rs 560
   • 1 × Steamed Momo — Rs 220

   Total: Rs 780
   ```
4. They press send, and the conversation carries on in WhatsApp.

Dishes are listed in the order they were first added. Totals use the same digit
grouping as the menu (`Rs 1,00,000`). Nothing is saved on the website: there is
no account, no payment, and reloading the page empties the order.

The round WhatsApp button and the WhatsApp button under "Find us" open a chat
that starts with `Hi Saffa Sungur!`.

---

## 3. How to preview it

Double-click `index.html`, or drag it into any browser. To try the WhatsApp
buttons properly, open it on a phone, or on a computer with WhatsApp Web signed
in.

---

## 4. How to put it online

The site is static, so any of these work:

- **GitHub Pages** (how the demo is published): push the repository to GitHub
  and set *Settings > Pages > Source* to *GitHub Actions* once. The workflow in
  `.github/workflows/pages.yml` runs the tests and publishes `index.html`, the
  logo image, `robots.txt` and `sitemap.xml` on every push to `main`. A project
  repository called `Saffa-Sungur` is served at
  `https://<account>.github.io/Saffa-Sungur/`.
- **Netlify Drop**: drag the folder onto <https://app.netlify.com/drop> and you
  get a live link straight away.
- **Your own hosting**: upload `index.html` (and `ai generated.jpg`, for the
  link preview picture) by FTP or cPanel.
- **Just share the file**: send `index.html` over WhatsApp or email. It opens
  in any phone's browser.

---

## 5. Making further changes

- **Colours** are defined once at the top of the first `<style>` block, under
  `:root`, and were picked from the logo: `--ink` (dark teal outline and
  lettering), `--cream` (badge background), `--pink` (the pig) and `--leaf`
  (the leaves).
- **The logo** is embedded in `index.html` as image data, in the second small
  `<style>` block (the `.logo-badge` rule), so the single file still works when
  shared. To swap the logo, replace that image data. The browser-tab icon is a
  separate small PNG, also embedded, in the `<link rel="icon">` line at the top
  of `<head>`; replace it too.
- **The food drawings** (`art-sekuwa`, `art-choila` leaf plate, `art-momo`,
  `art-bowl` for noodles and soup, `art-thali` rice and pork plate for the khana
  set) are SVG drawings in the `<defs>` block at the top of `<body>`, reused
  wherever `<use href="#art-…">` appears.

---

## 6. How it works

The JavaScript at the bottom of `index.html` is in two `<script>` blocks.

- `<script id="order-logic">` holds every rule about an order: how a price is
  written, the 30-per-dish limit, the count and total, the WhatsApp message and
  its `https://wa.me/<number>?text=<message>` link. It does not touch the page.
- The next `<script>` holds your details (section 1a) and connects the page to
  those rules: it writes each dish's price, adds its − and + buttons, and
  redraws the bar at the bottom whenever a count changes.

The order itself is a list of dish name, price and count, kept in memory only.

---

## 7. Tests

Needs [Node.js](https://nodejs.org/) 22 or newer, and nothing else: there are no
packages to install.

```sh
node --test
```

The tests read `index.html` itself and run its order-logic block, so they
check the file that is published rather than a copy. They cover prices,
quantities and the 30 limit, totals, the message text and its `wa.me` link
(including the example in section 2), the dish lines and your details in
section 1, and the search and preview tags. The same command runs on GitHub
before every publish.

---

## Licence

Source-available under a personal-use licence, not open source. You may run,
study and change it for your own personal, non-commercial use; you may not use
it commercially or redistribute it. See [LICENSE](LICENSE) for the terms.
