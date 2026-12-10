"""Validate the actual shipped font tables, including encoding and spacing."""
from pathlib import Path
from fontTools.ttLib import TTFont

for path in sorted(Path(__file__).parent.glob('*.woff2')):
    with TTFont(path) as font:
        cmap = font.getBestCmap()
        if 'Calculator' not in path.name:
            assert all(cp in cmap for cp in [*range(32,127), *range(160,384)])
            assert 'GPOS' in font
            assert all(ord(c) in cmap for c in '☐☑☒✓✕✎⌂⌕⌫↵⇧⇩⇥↔◉○●■★☆◆◇☰⋮ⓘ⚠⌚↻√∞≠≤≥')
        if 'Smooth' in path.name:
            assert font['fvar'].axes[0].axisTag=='opsz'
            assert len(font['GSUB'].table.FeatureVariations.FeatureVariationRecord)==2
            for c in 'Aeo0123456789':
                key=cmap[ord(c)]
                assert len({font['hmtx'][key+suffix][0] for suffix in ('','.small','.display')})==3
        widths = font['hmtx'].metrics
        assert len({widths[cmap[ord(c)]][0] for c in '0123456789'}) == 1
        for cp, name in cmap.items():
            if chr(cp).isspace(): continue
            g = font['glyf'][name]
            assert g.numberOfContours > 0, hex(cp)
            assert g.xMax <= widths[name][0], (hex(cp),g.xMax,widths[name])
            assert g.yMax <= font['OS/2'].usWinAscent,hex(cp)
            assert g.yMin >= -font['OS/2'].usWinDescent,hex(cp)
        print(path.name,len(cmap),'verified')

# The Smooth text cut must remain interchangeable with Grid, including its
# spacing, outlines' bounding boxes and holes in letters like B and O.
for weight in ('Regular','Bold'):
    root = Path(__file__).parent
    with TTFont(root/(weight+'.woff2')) as grid, TTFont(root/('Smooth'+weight+'.woff2')) as smooth:
        assert grid.getBestCmap() == smooth.getBestCmap()
        for cp, key in grid.getBestCmap().items():
            assert grid['hmtx'][key] == smooth['hmtx'][key], chr(cp)
            a,b = grid['glyf'][key], smooth['glyf'][key]
            assert a.numberOfContours == b.numberOfContours
            if a.numberOfContours:
                assert (a.xMin,a.yMin,a.xMax,a.yMax) == (b.xMin,b.yMin,b.xMax,b.yMax),chr(cp)
                assert any(not (flag & 1) for flag in b.flags),chr(cp)
        print(weight,'Grid and Smooth text metrics match')
