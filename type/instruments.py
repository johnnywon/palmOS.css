"""Seven-segment figures and Unicode symbols for organizer controls."""
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Horizontal segments run left to right. Vertical segments use a rotated template.
segments = {
    'a': (90,840,False), 'g': (90,448,False), 'd': (90,56,False),
    'f': (72,822,True), 'b': (464,822,True),
    'e': (72,430,True), 'c': (464,430,True)
}
digits = dict(zip('0123456789',('abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg')))
digits.update({'-':'g','−':'g','=':'gd','E':'adefg'})

def segment_digit(char):
    pen=TTGlyphPen(None)
    for segment in digits[char]:
        x,y,vertical=segments[segment]
        polygon=[(0,0),(46,46),(310,46),(356,0),(310,-46),(46,-46)]
        coords=[(x+v,y-u) if vertical else (x+u,y+v) for u,v in polygon]
        pen.moveTo(coords[0])
        for vertex in coords[1:]: pen.lineTo(vertex)
        pen.closePath()
    glyph=pen.glyph()
    return glyph,(624,min(p[0] for p in glyph.coordinates))

symbols = {
    '☐':'7f 41 41 41 41 41 7f', '☑':'7f 41 43 55 49 41 7f',
    '☒':'7f 63 55 49 55 63 7f', '✓':'0 1 2 44 28 10 0',
    '✕':'41 22 14 8 14 22 41', '✎':'3 5 a 14 28 50 60',
    '⌂':'8 14 22 41 36 36 36', '⌕':'1c 22 22 1c 8 10 20',
    '⌫':'0 1f 29 45 29 1f 0', '↵':'1 1 11 21 7f 20 10',
    '⇧':'8 14 22 77 14 14 1c', '⇩':'1c 14 14 77 22 14 8',
    '⇥':'1 9 5 7f 5 9 1','↔':'0 14 22 7f 22 14 0',
    '◉':'1c 22 49 5d 49 22 1c', '○':'1c 22 41 41 41 22 1c',
    '●':'1c 3e 7f 7f 7f 3e 1c','■':'0 1f 1f 1f 1f 1f 0',
    '★':'8 8 7f 3e 1c 36 22','☆':'8 14 77 22 14 36 22',
    '◆':'8 1c 3e 7f 3e 1c 8','◇':'8 14 22 41 22 14 8',
    '☰':'0 7f 0 7f 0 7f 0','⋮':'8 0 0 8 0 0 8',
    'ⓘ':'1c 2a 41 59 49 22 1c','⚠':'8 14 14 2a 22 49 7f',
    '⌚':'1c 3e 49 4d 41 3e 1c','↻':'1d 23 47 40 41 22 1c',
    '√':'1 2 2 24 14 8 8','∞':'0 0 36 49 36 0 0',
    '≠':'2 4 3f 8 3f 10 20','≤':'2 4 8 4 2 0 f','≥':'4 2 1 2 4 0 f',
}
