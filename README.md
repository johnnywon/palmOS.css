# palmOS.css

palmOS.css is a faithful CSS recreation of PalmOS for the web. The repo includes UI components, fonts, icons, and 18 interactive app demos, from Memo Pad to Date Book.

| [Docs](https://johnnywon.github.io/palmOS.css/) | [iPhone Duo demo](https://johnnywon.github.io/palmOS.css/duo/) |
| --- | --- |
| [![Classic LCD and Tungsten launchers](docs/preview.png)](https://johnnywon.github.io/palmOS.css/) | [![Tungsten launcher across both screens of the unfolded iPhone Duo](duo/preview.png)](https://johnnywon.github.io/palmOS.css/duo/) |

[![Closed iPhone Duo showing all 18 PalmOS apps and the Graffiti writing area](duo/home-screen.png)](https://johnnywon.github.io/palmOS.css/duo/)

[npm](https://www.npmjs.com/package/palmos.css) · [Minified CSS](https://johnnywon.github.io/palmOS.css/palmOS.min.css)

## Install

```sh
npm install palmos.css
```

```js
import 'palmos.css/dist/palmOS.css'
```

Or load the CSS from jsDelivr.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/johnnywon/palmOS.css@v1.8.0/dist/palmOS.min.css">
```

## Usage

Styles are scoped to `.palm`.

```html
<section class="palm" data-palm-theme="tungsten" aria-label="Memo Pad">
  <header class="palm-titlebar"><h2>Memo</h2></header>
  <textarea class="palm-ruled" aria-label="Memo text" rows="5">Pick up film</textarea>
</section>
```

| Attribute | Default | Other values |
| --- | --- | --- |
| `data-palm-theme` | Classic LCD | `paper`, `tungsten` |
| `data-palm-font` | Grid | `smooth`, `system` |
| `data-palm-size` | 18px | `small` (16px), `large` (22px) at a 16px root |
| `data-palm-density` | Standard | `compact` |
| `data-palm-optical` | Auto (Smooth) | `small`, `text`, `display` |

Override `--palm-paper`, `--palm-ink`, `--palm-accent`, and `--palm-rule` on the wrapper. Set `--palm-leading` to a length such as `1.5em` to align ruled text.

- **Browser support** requires container queries and `:has()`.
- **CSP** needs `data:` in `font-src` and `img-src` for embedded assets.
- **Demo interactions** use [controls.js](https://johnnywon.github.io/palmOS.css/controls.js). It expects the example IDs and one instance per example.

## Development

Node.js 22+

```sh
npm ci
npm run dev  # http://127.0.0.1:4173
npm run duo  # http://127.0.0.1:4186
```

```sh
npm run build  # dist/ and _site/
npx playwright install chromium firefox webkit
npm test
node duo/check.mjs  # requires the Duo server
```

## License

[Code (MIT)](LICENSE) · [Fonts (SIL OFL 1.1)](type/OFL.txt) · [Artwork notice](icons/NOTICE.txt) · [Design references and credits](https://johnnywon.github.io/palmOS.css/#credits)

Independent project. Unaffiliated with Palm.
