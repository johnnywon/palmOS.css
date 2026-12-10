# Palm CSS Grid

An original, proportional pixel face for palm.css. The drawings in glyphs.txt are hand-authored hexadecimal row masks. No Palm font binaries or ROM data are used to generate the files. The letter design uses a nine-unit em, seven-unit capitals, five-unit lowercase body and two units for descenders. Bold adds half a cell of ink and additional advance space before the contours are assembled.

Both WOFF2 files are committed so the CSS build needs only Node. To regenerate after editing the drawings, run from the repository root:

    python3 -m venv artifacts/fontenv
    artifacts/fontenv/bin/pip install -r type/requirements.txt
    artifacts/fontenv/bin/python type/build.py
    npm run build

The typeface and its source are distributed under the SIL Open Font License 1.1. Each WOFF2 file includes the full license in its name table.
