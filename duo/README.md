# palmOS.css on a folding Duo

[![Open iPhone Duo running the Tungsten launcher](preview.png)](https://johnnywon.github.io/palmOS.css/duo/)

Run `npm run duo` from the palmOS.css root, then open http://localhost:4186/.
The server only listens on loopback. The Pages build also generates a standalone [Duo demo](https://johnnywon.github.io/palmOS.css/duo/).
Run `node duo/check.mjs` with the server running and Playwright Chromium installed.

One Tungsten launcher spans both halves. Fold it shut to fit the same apps
above the writing area on the cover. The filter, active app, draft and drawing
survive folding. Small screens start closed. Reset view returns to the open
launcher without deleting saved notes or tasks.

This is an interactive prototype. The applications are small demos, with
editable memos and a task list in local storage. No phone or network services
are connected. Drawing is freehand only.

## Skin

Adapted from [Doan Labs’ Duo](https://github.com/doan-labs/duo/tree/dbe936a9c19b94526046c4f8eac536c6eb7e5d6a/packages/shell)
under the [MIT license](LICENSE-duo.txt). The fold projection in hinge.js uses
fold-clip.ts and the measurements in main.ts and screen.ts. The enclosure is
drawn with CSS transforms, gradients and live DOM panels. It does not bundle
Apple’s model, iOS or the upstream simulator runtime.
