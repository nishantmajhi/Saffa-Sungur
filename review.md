# Saffa Sungur: review

Record of the 2026-11-28 Done-folder pass (worked 2026-12-03), branch
`cleanup/2026-11-28`. Nothing pushed.

The project came in as a loose folder (`D:\manis\Downloads\Done\Saffa Sungur\`:
`menu.html`, `README.md`, `ai generated.jpg`) with no git repository. It was
copied untouched, `git init`ed and committed as `Initial commit` (`7910960`), so
`git diff 7910960` shows only this pass.

## 2026-12-04: links moved to the `nishantmajhi` account

The author is moving their repositories from the GitHub account
`manishmajhimidackertech` to `nishantmajhi` ("Change all to nishantmajhi").
This project has no GitHub repository yet on either account (the author's
answer of 2026-12-04); when it gets one, as `Saffa-Sungur`, the demo is
expected at **<https://nishantmajhi.github.io/Saffa-Sungur/>**. That URL
replaces the old one in the README (Live demo, section e), the canonical,
`og:url`, `og:image` and `twitter:image` in `index.html`, `sitemap.xml`, the
`Sitemap:` line of `robots.txt` and the comment at the top of `pages.yml`.

`tests/page.test.mjs` now asserts the new URL, and a new test checks that every
`*.github.io` URL in those five files sits under it. Both were changed first
and failed against the old files (2 failures) before the files were touched.
Suite: 30 before, 31 after, all passing.

The page registers no service worker and uses no storage, so sharing the
`nishantmajhi.github.io` origin with the other Pages apps affects nothing. The
decision recorded below still names the old URL because that is what was
decided on 2026-12-03.

## Live consequences

None. Nothing is deployed. The phone and WhatsApp numbers are the placeholders
`9779800000000` / `+977 98-0000-0000`, the map link is a Maps search for the
name, and the address is `Your tole, landmark, town`. No credentials anywhere.
`ai generated.jpg` carries only an orientation tag, "Picasa" as the software, and
Google's C2PA provenance manifest (it was made with a Google image model); no
location, author or account.

## Decisions the author made in this pass

- **Public site**, repository `Saffa-Sungur`, so full SEO and the demo at
  `https://manishmajhimidackertech.github.io/Saffa-Sungur/`.
- **Keep it one file.** The README promises the `.html` can be sent on its own
  over WhatsApp, and the prices and +/- buttons are drawn by JavaScript, so
  moving the logic to `order.js` would have broken that. The logic is in its
  own `<script id="order-logic">` block instead, and the tests run it straight
  out of the page.
- **`menu.html` renamed to `index.html`**, rather than having the workflow copy
  it.

## What was fixed

1. **Dish names were put into the +/- buttons' `aria-label` unescaped**
   (`12bded9`). A name with `"` in it (`12" Sekuwa Platter`) cut the label short
   for screen readers; a name with `">` could add elements. The README invites
   the owner to rename dishes, so this was reachable. Escaped now; names without
   those characters give the same DOM as before. Regression test failed first.

That was the only bug in the logic. The rest checked out: totals, the 30-plate
cap, the WhatsApp message and its encoding all match what the README says.

## What else changed

- Order and pricing rules moved into the DOM-free `order-logic` block
  (`fca07fa`). Checked to make no difference: a scripted 69-click sequence in a
  real browser gives the same tray text, the same `wa.me` link at each step, and
  the same dish markup as the original page. That check was rerun after each
  later change to the page.
- `index.html` (`66ee8a7`).
- SEO: description, canonical, Open Graph and Twitter card tags with the logo
  as the share image, `robots.txt`, `sitemap.xml` (`d22e63a`).
  `overscroll-behavior: none` on `html, body`, the authorised UX change.
- `.github/workflows/pages.yml`: `node --test` on every push and PR, then
  publishes main to Pages, staging only `index.html`, the logo, `robots.txt`
  and `sitemap.xml` (`d7c1cef`). Nothing deployed.
- README rewritten from the code (`6be3e9c`); LICENSE (`e33c6ad`); `.gitignore` (`00c13a4`).

## Tests

0 before, 30 after: `node --test` (Node 22 or newer, no packages).
`tests/page.mjs` reads `index.html` and pulls out the two scripts and the dish
lines; `order.test.mjs` tests the logic (grouping, link encoding, quantities,
cap, totals, message, ordering, markup, the README's example message);
`page.test.mjs` tests the page (block order, both scripts parse, no
redeclared names across the two scripts, details in a usable format, every
dish in the one-line form with a digits-only price and a unique name, SEO tags
pointing at files that ship, overscroll).

There is no "Initial commit as the original" harness here, so the quick-push
trap does not apply: every test asserts only the current behaviour.

## Deliberately left alone

- **`ai generated.jpg` keeps its name.** The page never referred to it, so
  nothing was broken. It is now the share image, referenced as
  `ai%20generated.jpg`, which was checked to load.
- **The hidden order bar can still be reached with Tab.** While the order is
  empty the bar is moved off-screen, not hidden, so keyboard users can tab to
  an invisible "Send order" link: before any dish is added it points at `#`
  (opens the page again in a new tab); after the order is emptied it opens
  WhatsApp with an empty order. Fixing it (`inert` or `visibility`) changes
  interaction, so it is left for the author.
- **`data-price="1,200"` shows "Rs NaN".** Being lenient would be a behaviour
  change; the README now says digits only, and a test fails if a shipped price
  is not.
- **Two dishes with the same name share one count**, because the order is
  keyed by name. Documented; a test fails if the shipped menu has a duplicate.
- **No feedback at the 30-plate cap.** + just stops. UX, left.
- **Title stays "Saffa Sungur"**, visible copy.
- The owner-facing comments and section banners in `index.html` stay: the
  README points the owner at them.

## For the author

- Set *Settings > Pages > Source* to *GitHub Actions* once the repository is
  on GitHub.
- The share preview, canonical and sitemap name the github.io demo. If the
  restaurant gets its own domain, those lines (README section 1e) need the new
  address.
- Should the invisible order bar be taken out of the Tab order (above)?
