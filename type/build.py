"""Build the Grid and Smooth TrueType families. Run from the repo root."""
from pathlib import Path
from smooth import smooth
from unicodedata import normalize
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

root = Path(__file__).parent
patterns = {}
for line in (root / 'glyphs.txt').read_text().splitlines():
    if not line or line.startswith('//'):
        continue
    key, *bits = line.split()
    patterns[key] = [int(row, 16) for row in bits]
patterns.update({' ': [], '\u00a0': [], '\u00ad': patterns['-'], 'ı': [0,0,1,1,1,1,1]})
marks = {'̀':[2,1], '́':[1,2], '̂':[2,5], '̃':[5,10], '̈':[5], '̊':[2,5,2],
         '̌':[5,2], '̄':[7], '̇':[1], '̆':[5,2], '̋':[5,10]}
# Accents are positioned independently so they never change the advance.
def cells(rows, top=7, left=0):
    width = max(rows, default=0).bit_length()
    return {(left+x, top-y-1) for y,row in enumerate(rows) for x in range(width)
            if row & (1 << (width-1-x))}

def drawing(char):
    if char in patterns:
        base, accent = char, None
    else:
        base, accent = normalize('NFD', char)
    rows = patterns['ı' if base=='i' and accent and accent!='̨' else base]
    if base=='j' and accent: rows=[0]+rows[1:]
    width = max(rows, default=0).bit_length()
    shape = cells(rows)
    extras=set()
    if accent:
        if accent == '̨':
            extras = cells([2,1],0,max(0,width-2))
        elif accent == '̧':
            extras = cells([1,2],0,(width-2)//2)
        else:
            mark = marks[accent]
            top = max(y for x,y in shape)+2+len(mark)
            extras = cells(mark,top,(width-max(mark).bit_length())//2)
    shape |= extras
    # Give wide accents enough advance on narrow bases and center them.
    if shape:
        left = min(x for x,y in shape)
        if left < 0:
            shape = {(x-left,y) for x,y in shape}
        width = max(width, max(x for x,y in shape)+1)
    if char == '1':
        shape = {(x+1,y) for x,y in shape}
    return shape, 4 if char.isdecimal() and char.isascii() else width, extras

# A double grid keeps a half-cell counter open in bold. Merge shared
# edges, including those between strokes, before emitting contours.
def outline(points, bold):
    pixels = {(2*x+dx,2*y+dy) for x,y in points
              for dx in range(2+bold) for dy in range(2+bold)}
    sides = set()
    for x,y in pixels:
        corners = [(x,y),(x,y+1),(x+1,y+1),(x+1,y),(x,y)]
        for a,b in zip(corners,corners[1:]):
            if (b,a) in sides: sides.remove((b,a))
            else: sides.add((a,b))
    pen = TTGlyphPen(None)
    while sides:
        a,b = min(sides)
        start = a
        loop = [a]
        sides.remove((a,b))
        while b != start:
            dx,dy = b[0]-a[0],b[1]-a[1]
            for u,v in [(dy,-dx),(dx,dy),(-dy,dx)]:
                c = (b[0]+u,b[1]+v)
                if (b,c) in sides: break
            if (dx,dy)!=(u,v): loop.append(b)
            sides.remove((b,c))
            a,b = b,c
        pen.moveTo(tuple(i*64 for i in loop[0]))
        for pt in loop[1:]: pen.lineTo(tuple(i*64 for i in pt))
        pen.closePath()
    return pen.glyph()

chars = set(patterns)
for cp in range(192,384):
    s = normalize('NFD',chr(cp))
    if len(s)==2 and s[0] in patterns and s[1] in {*marks,'̧','̨'}:
        chars.add(chr(cp))
assert all(chr(cp) in chars for cp in [*range(32,127),*range(160,384)])
for variant,bold in [('Grid',0),('Grid',1),('Smooth',0),('Smooth',1)]:
    style = 'Bold' if bold else 'Regular'
    family = 'Palm CSS '+variant
    ps = family.replace(' ','')+'-'+style
    fb = FontBuilder(1152,isTTF=True)
    cmap = {ord(ch):'uni%04X'%ord(ch) for ch in sorted(chars)}
    fb.setupGlyphOrder(['.notdef',*cmap.values()])
    fb.setupCharacterMap(cmap)
    glyphs, metrics = {}, {}
    for cp,name in [(None,'.notdef'),*cmap.items()]:
        shape,width,extras = drawing(chr(cp)) if cp else (cells([15,9,9,9,9,9,15]),4,set())
        if variant=='Smooth' and cp and shape:
            glyphs[name],metrics[name]=smooth(chr(cp),shape,bold,extras)
            continue
        glyphs[name] = outline(shape,bold)
        metrics[name] = ((width*2+2+bold)*64 if width else 512,
                         min((x*128 for x,y in shape),default=0))
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=1152,descent=-384,lineGap=0)
    fb.setupNameTable(dict(familyName=family,styleName=style,fullName=family+' '+style,
        uniqueFontIdentifier='1.300;palm.css;'+ps,psName=ps,
        version='Version 1.300',copyright='Copyright 2026 The palm.css Authors',
        licenseDescription=(root/'OFL.txt').read_text(),licenseInfoURL='https://openfontlicense.org/'))
    fb.setupOS2(sTypoAscender=1152,sTypoDescender=-384,sTypoLineGap=0,
        usWinAscent=1536,usWinDescent=384,usWeightClass=700 if bold else 400,
        sxHeight=640, sCapHeight=896,fsSelection=0x20 if bold else 0x40)
    # Restrained half-cell pairs for diagonals and overhanging capitals.
    pairs = {'A':'TVWY','V':'Aaeou','W':'Aao','Y':'Aaeou','T':'Aaeoru','F':'Aao','L':'TVY','P':'A'}
    kern = [f'pos {cmap[ord(a)]} {cmap[ord(b)]} -64;' for a,bs in pairs.items() for b in bs]
    addOpenTypeFeaturesFromString(fb.font,'feature kern { '+' '.join(kern)+' } kern;')
    fb.setupPost()
    fb.font['head'].fontRevision = 1.3
    fb.font['head'].macStyle = bold
    fb.font.recalcTimestamp = False
    fb.font['head'].created = fb.font['head'].modified = 3800000000
    fb.font.flavor = 'woff2'
    dest = root / (('' if variant=='Grid' else variant)+style+'.woff2')
    fb.save(dest)
    with TTFont(dest) as check:
        assert check.getBestCmap()==cmap
        print(style,len(cmap),'characters,',dest.stat().st_size,'bytes')
