# palmOS.css

A design system for faithfully recreating PalmOS for modern devices. Try [Memo Pad and the component gallery](https://johnnywon.github.io/palmOS.css/).

![Tungsten W launcher and writing area](https://raw.githubusercontent.com/johnnywon/palmOS.css/main/docs/preview.png)

[Download palmOS.css](https://johnnywon.github.io/palmOS.css/palmOS.css) or [the minified stylesheet](https://johnnywon.github.io/palmOS.css/palmOS.min.css). Save it next to your page.

```html
<link rel="stylesheet" href="palmOS.css">
<section class="palm" aria-label="Memo Pad">
  <header class="palm-titlebar"><h2>Memo</h2></header>
  <textarea class="palm-ruled" aria-label="Memo text" rows="5">Pick up film</textarea>
</section>
```

The stylesheet has no runtime dependencies. Apply the wrapper to a section or the body. Use the default Classic LCD palette, or add `data-palm-theme="paper"` or `data-palm-theme="tungsten"`. Adjust `--palm-paper`, `--palm-ink`, `--palm-accent`, `--palm-rule`, `--palm-leading`, `--palm-gap` and `--palm-font` on your wrapper.

The demo uses JavaScript for editing, navigation and local storage. Saved memos stay in the browser. Avoid sensitive data on shared devices. Current browsers with container queries and :has() are recommended.

## Installation

Run `npm install github:johnnywon/palmOS.css#v1.8.0` and import `palmos.css/dist/palmOS.css` from your app. For a plain HTML page you can use the pinned CDN link instead.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/johnnywon/palmOS.css@v1.8.0/dist/palmOS.min.css">
```

## Home screen and menus

[Open the launcher](https://johnnywon.github.io/palmOS.css/?theme=tungsten#launcher) to browse the Tungsten W apps. The writing area below it follows earlier Palm organizers. Draw with a pointer, or tap abc or 123 for an on-screen keyboard. The drawing stays in memory until cleared or reloaded. Handwriting recognition and device networking are outside the demo.

The stylesheet provides `.palm-device`, `.palm-silk`, `.palm-writing` and `.palm-menubar`. The demo supplies the application logic. In Memo Pad, open a menu and use the arrow keys to move, Escape to close, or the displayed command letter. Beam and Send offer a local text export.

## Tungsten W controls

[Try the pickers and controls](https://johnnywon.github.io/palmOS.css/?theme=tungsten#pickers). The examples follow screens observed while running the English Tungsten W ROM. See the [design notes](https://johnnywon.github.io/palmOS.css/#credits) for the source of each pattern and the web adaptations.

- Use `.palm-picker` on a dialog with `.palm-months`, `.palm-days` or `.palm-clock`. The Preferences example shows date and time selection.
- Use `.palm-tabs` for segmented views, `.palm-tree` for nested categories and `.palm-scroll` for scrollable content. Checkboxes, radio buttons, ranges and progress bars use native HTML.
- Use `.palm-alert`, `.palm-reminder`, `.palm-steps`, `.palm-busy` and `.palm-empty` for feedback.

Copy a specimen from View HTML. For the same interactions, save [controls.js](https://johnnywon.github.io/palmOS.css/controls.js) alongside it and include `<script defer src="controls.js"></script>`. This optional demo script assumes one instance of each example with its original IDs. HotSync and reminders are simulations. Connect your own application logic for production.

## Typography

Apply the `.palm` wrapper once. The default Grid typeface and standard 18px scale follow the browser’s root font size. Use `data-palm-size="small"` (16px) or `data-palm-size="large"` (22px) to change the entire interface. Density controls spacing, independently of type size. [Preview settings and copy HTML](https://johnnywon.github.io/palmOS.css/#type).

| Role | HTML or class | Size relative to the base |
| --- | --- | --- |
| Display | h1 or .palm-display | 2× |
| Heading | h2 or .palm-heading | 1.5× |
| Subheading | h3 or .palm-subhead | 1.25× |
| Body | p or .palm-body | 1× |
| Label | .palm-label, legend, table header | 1× bold |
| Caption | small, figcaption or .palm-caption | 0.875× |

Use `.palm-prose` for an article, `.palm-field` around a label, input and hint, `.palm-number` for right-aligned numbers, and `.palm-status` for a wrapping status row. A heading in a title bar uses the compact title size. Override `--palm-size`, `--palm-title-size`, `--palm-control-size`, `--palm-measure`, and `--palm-leading` on a wrapper to tune a layout. Set leading to a CSS length such as 1.5em so textarea ruling stays aligned.

When upgrading, change the stylesheet URL to `palmOS.css` or `palmOS.min.css`. Existing classes and data attributes are unchanged. If you reference font families directly, use `"palmOS.css Grid"`, `"palmOS.css Smooth"`, or `"palmOS.css Calculator"`.

## One stylesheet, including type and icons

Both CSS downloads include palmOS.css Grid and Smooth, each in regular and bold as WOFF2 data URLs. The original proportional letters use a seven-row cap height and five-row lowercase body. At the default 18px size, each design cell spans two CSS pixels. Text remains selectable and zoomable. The 394 characters in each weight cover printable ASCII, Latin-1, Latin Extended-A, punctuation and arrows. Other scripts fall back to installed fonts.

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

Inspired by [98.css](https://jdan.github.io/98.css/) and the [Palm OS User Interface Guidelines](https://cs.uml.edu/~fredm/courses/91.308-spr05/files/palmdocs/uiguidelines.pdf). See [design notes and font credits](https://johnnywon.github.io/palmOS.css/#credits). Original code is MIT licensed. The [artwork notice](https://github.com/johnnywon/palmOS.css/blob/main/icons/NOTICE.txt) covers the launcher artwork. [palmOS.css Grid](https://github.com/johnnywon/palmOS.css/tree/main/type/) is licensed under the [SIL OFL 1.1](https://github.com/johnnywon/palmOS.css/blob/main/type/OFL.txt). Independent project, unaffiliated with Palm.
