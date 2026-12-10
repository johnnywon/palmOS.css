# palm.css

Palm OS–inspired styles for ordinary HTML. Try [Memo Pad and the component gallery](https://johnnywon.github.io/palm.css/).

![Classic LCD theme with a launcher, memo list and editor](docs/preview.png)

[Download palm.css](https://johnnywon.github.io/palm.css/palm.css) or [the minified stylesheet](https://johnnywon.github.io/palm.css/palm.min.css). Save it next to your page.

```html
<link rel="stylesheet" href="palm.css">
<section class="palm" aria-label="Memo Pad">
  <header class="palm-titlebar"><h2>Memo</h2></header>
  <textarea class="palm-ruled" aria-label="Memo text" rows="5">Pick up film</textarea>
</section>
```

The stylesheet has no runtime dependencies. Apply the wrapper to a section or the body. Use the default Classic LCD palette, or add `data-palm-theme="paper"` or `data-palm-theme="tungsten"`. Adjust `--palm-paper`, `--palm-ink`, `--palm-accent`, `--palm-rule`, `--palm-leading`, `--palm-gap` and `--palm-font` on your wrapper.

The demo uses JavaScript for editing, navigation and local storage. Saved memos stay in the browser. Avoid sensitive data on shared devices. Current browsers with container queries and :has() are recommended.

## One stylesheet, including type and icons

Both CSS downloads include Palm CSS Grid and Smooth, each in regular and bold as WOFF2 data URLs. The original proportional letters use a seven-row cap height and five-row lowercase body. At the default 18px size, each design cell spans two CSS pixels. Text remains selectable and zoomable. The 394 characters in each weight cover printable ASCII, Latin-1, Latin Extended-A, punctuation and arrows. Other scripts fall back to installed fonts.

Use `data-palm-font="smooth"` for Grid lettering with slightly rounded corners. At the text optical size, both styles share the same spacing and glyph bounds. Grid is the default. For system typography, use `<section class="palm" data-palm-font="system">`. Sites with a restrictive Content Security Policy need to allow `data:` for font-src and img-src to use the embedded fonts and icons. No external resources are required by the library.

Use `<span class="palm-icon palm-icon-date" aria-hidden="true"></span>` alongside an accessible label. Icon suffixes are `start`, `todo`, `date`, `controls`, `article` and `themes-doc`.

## Optical sizing and organizer symbols

Smooth has an OpenType `opsz` axis with three discrete cuts. Small sizes use heavier strokes and wider spacing. Display sizes use finer strokes and tighter spacing. The browser chooses automatically, or set `data-palm-optical="small"`, `"text"` or `"display"` on the smooth wrapper.

```html
<div class="palm" data-palm-font="smooth" data-palm-optical="text">
  <output class="palm-digits" aria-label="Total">8,192.75</output>
  <span class="palm-symbols" aria-hidden="true">☑</span> Paid
</div>
```

The calculator face has seven-segment digits and numeric punctuation. The symbol class selects the grid design for check marks, navigation, status and math signs. Keep native controls and accessible labels for interactive elements.

## Development

Use Node 22 or newer. Run `npm ci`, then `npm run dev` and visit http://127.0.0.1:4173. Rebuild after changes with `npm run build`. The build emits dist/ and a static _site/ for Pages.

Run `npx playwright install chromium firefox webkit` and `npm test`. Browser screenshots are written to artifacts/. Run `npm pack --dry-run` to inspect the package.

## Credits

Inspired by [98.css](https://jdan.github.io/98.css/) and the [Palm OS User Interface Guidelines](https://cs.uml.edu/~fredm/courses/91.308-spr05/files/palmdocs/uiguidelines.pdf). See [design notes and font credits](https://johnnywon.github.io/palm.css/references.html). Original code and artwork are MIT licensed. [Palm CSS Grid](type/) is licensed under the [SIL OFL 1.1](type/OFL.txt). Documentation headings use Jersey 10 (SIL OFL 1.1). Independent project, unaffiliated with Palm.
