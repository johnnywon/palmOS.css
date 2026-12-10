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
