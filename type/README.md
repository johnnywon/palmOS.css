# palmOS.css Grid and Smooth

An original, proportional pixel face for palmOS.css. The drawings in glyphs.txt are hand-authored hexadecimal row masks. No Palm font binaries or ROM data are used to generate the files. The letter design uses a nine-unit em, seven-unit capitals, five-unit lowercase body and two units for descenders. Bold adds half a cell of ink and additional advance space before the contours are assembled.

The WOFF2 files are committed so the CSS build needs only Node. To regenerate after editing the drawings, run from the repository root:

    python3 -m venv artifacts/fontenv
    artifacts/fontenv/bin/pip install -r type/requirements.txt
    artifacts/fontenv/bin/python type/build.py
    npm run build

The typeface and its source are distributed under the SIL Open Font License 1.1. Each WOFF2 file includes the full license in its name table.

Version 1.2 covers printable ASCII, Latin-1 and all of Latin Extended-A, plus selected currency and editorial marks. Composed letters are drawn from the base and accent patterns. The build reserves space for wide accents on narrow stems and applies half-cell OpenType kerning to selected capital pairs. Figures have equal advance widths.

Smooth shares Grid’s pixel contours and text metrics in both weights. Since 1.4.1, smooth.py rounds each turn with a short quadratic curve. The radius is capped at 36 of the 128 units in a cell and shrinks on short edges. Diagonal contacts stay joined. The generator uses no separate centerline drawings.

Version 1.4 gives Smooth an opsz axis with discrete small, text and display cuts. Feature variations substitute redrawn outlines with different stroke thicknesses and advances. The small cut is active at 12 optical units or below and display starts near 24. The default is 14. Grid retains its original proportions. instruments.py supplies seven-segment calculator figures and additional Unicode symbols. Run artifacts/fontenv/bin/python type/check.py to verify the built fonts.
