"""Centerline drawings in tenths of a grid cell. Y increases up from the baseline."""
from unicodedata import normalize
import pathops as po
from fontTools.svgLib.path import parse_path
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

oval = 'M16 0 Q0 0 0 20 Q0 40 16 40 Q32 40 32 20 Q32 0 16 0Z'
upper = 'M21 0 Q0 0 0 30 Q0 60 21 60 Q42 60 42 30 Q42 0 21 0Z'
bowl = 'M0 0V60H21 Q40 60 40 43 Q40 26 21 26H0'
paths = {
'A':'M0 0L22 60L44 0M6 18H38',
'B':'M0 0V60H19Q37 60 37 46Q37 32 19 32H0M19 32Q41 32 41 16Q41 0 19 0Z',
'C':'M37 56Q32 60 21 60Q0 60 0 30Q0 0 21 0Q32 0 37 4',
'D':'M0 0V60H16Q41 60 41 30Q41 0 16 0Z',
'E':'M33 60H0V0H33M0 31H27','F':'M33 60H0V0M0 31H27',
'G':'M39 56Q32 60 22 60Q0 60 0 30Q0 0 22 0Q33 0 40 4V27H24',
'H':'M0 0V60M40 0V60M0 31H40','I':'M0 0V60',
'J':'M22 60V15Q22 -4 0 1','K':'M0 0V60M38 60L0 21M15 36L40 0',
'L':'M0 60V0H32','M':'M0 0V60L26 17L52 60V0','N':'M0 0V60L40 0V60',
'O':upper,'P':bowl,'Q':upper+'M25 16L44 -4','R':bowl+'M21 26L41 0',
'S':'M34 56Q28 60 18 60Q1 60 1 46Q1 36 18 30Q36 24 36 14Q36 0 17 0Q7 0 0 5',
'T':'M0 60H40M20 60V0','U':'M0 60V20Q0 0 20 0Q40 0 40 20V60',
'V':'M0 60L21 0L42 60','W':'M0 60L13 0L29 45L45 0L58 60',
'X':'M0 60L40 0M40 60L0 0','Y':'M0 60L20 29L40 60M20 29V0',
'Z':'M0 60H38L0 0H38',
'a':'M2 37Q9 40 17 40Q31 40 31 27V0M31 23Q0 24 0 11Q0 0 12 0Q24 0 31 10',
'b':oval+'M0 0V60','c':'M27 37Q22 40 16 40Q0 40 0 20Q0 0 16 0Q22 0 27 3',
'd':oval+'M32 0V60','e':'M1 21H31Q31 40 16 40Q0 40 0 20Q0 0 18 0Q25 0 30 3',
'f':'M26 60Q7 64 7 47V0M0 40H22',
'g':oval+'M32 40V-4Q32 -24 4 -17','h':'M0 0V60M0 30Q6 40 18 40Q31 40 31 26V0',
'i':'M0 0V40M0 57V59','ı':'M0 0V40','j':'M11 40V-7Q11 -20 0 -20M11 57V59',
'k':'M0 0V60M29 40L0 13M12 24L31 0','l':'M0 0V60',
'm':'M0 0V40M0 31Q5 40 14 40Q25 40 25 27V0M25 31Q30 40 39 40Q50 40 50 27V0',
'n':'M0 0V40M0 30Q6 40 18 40Q31 40 31 26V0','o':oval,
'p':oval+'M0 -20V40','q':oval+'M32 -20V40',
'r':'M0 0V40M0 26Q7 41 21 40',
's':'M25 37Q20 40 13 40Q0 40 0 30Q0 23 13 20Q27 17 27 10Q27 0 13 0Q5 0 0 4',
't':'M7 53V11Q7 -3 23 1M0 40H22',
'u':'M0 40V14Q0 0 13 0Q25 0 31 10M31 0V40',
'v':'M0 40L16 0L32 40','w':'M0 40L12 0L25 33L38 0L50 40',
'x':'M0 40L30 0M30 40L0 0','y':'M0 40L16 0M32 40L13 -9Q10 -20 0 -20',
'z':'M0 40H28L0 0H28',
'0':'M17 0Q0 0 0 30Q0 60 17 60Q34 60 34 30Q34 0 17 0Z',
'1':'M0 47L14 60V0','2':'M0 53Q7 60 17 60Q33 60 33 45Q33 33 0 0H34',
'3':'M0 56Q8 60 17 60Q32 60 32 46Q32 31 12 31Q34 31 34 16Q34 0 16 0Q7 0 0 4',
'4':'M27 0V60L0 17H37','5':'M33 60H4L2 34Q34 40 34 18Q34 0 16 0Q7 0 0 4',
'6':'M31 59Q0 65 0 23Q0 0 17 0Q34 0 34 17Q34 34 18 34Q7 34 0 24',
'7':'M0 60H34L10 0',
'8':'M17 31Q2 31 2 46Q2 60 17 60Q32 60 32 46Q32 31 17 31Q0 31 0 15Q0 0 17 0Q34 0 34 15Q34 31 17 31Z',
'9':'M3 1Q34 -5 34 37Q34 60 17 60Q0 60 0 43Q0 26 16 26Q27 26 34 36',
'?':'M0 55Q6 60 16 60Q31 60 31 46Q31 39 21 31Q14 25 14 18M14 0V1',
'!':'M0 60V18M0 0V1','(':'M14 64Q-10 30 14 -6',')':'M0 64Q24 30 0 -6',
'/':'M0 -5L27 64','&':'M43 0L10 38Q-3 60 17 60Q39 60 21 39L6 24Q-8 0 14 0Q34 0 41 26',
}
paths['B']=paths['B'].replace('19 0Z','19 0H0')

def grid_strokes(path, points):
    # Round terminals and connect diagonal neighbors on secondary symbols.
    for x,y in sorted(points):
        path.moveTo(x*128,y*128)
        path.lineTo(x*128+1,y*128)
        for dx,dy in ((1,0),(0,1),(1,1),(-1,1)):
            if (x+dx,y+dy) not in points: continue
            if dx and dy and ((x+dx,y) in points or (x,y+dy) in points): continue
            path.moveTo(x*128,y*128)
            path.lineTo((x+dx)*128,(y+dy)*128)

def smooth(char, points, bold, accent, optical=0):
    path = po.Path()
    letters = normalize('NFD',char)
    base = letters[0]
    if base in paths and (len(letters)==1 or accent):
        if base=='i' and accent and letters[1]!='̨': base='ı'
        parse_path(paths[base].split('M11 57')[0] if base=='j' and accent else paths[base],TransformPen(path.getPen(),(12.8,0,0,12.8,0,0)))
        if len(letters)>1:
            if accent:
                center=(path.bounds[0]+path.bounds[2])/2
                shift=center/128-(min(x for x,y in accent)+max(x for x,y in accent))/2
                grid_strokes(path,{(x+shift,y) for x,y in accent})
    else:
        grid_strokes(path,points)
    path.stroke(112+50*bold-14*optical,po.LineCap.ROUND_CAP,po.LineJoin.ROUND_JOIN,4)
    path.convertConicsToQuads(1)
    path.simplify(clockwise=True)
    left,_,right,_=path.bounds
    width=round(right-left)
    space=(138 if not bold else 128)-20*optical
    advance=width+space
    if char in '0123456789': advance=750+50*bold-32*optical
    bearing=(advance-width)//2
    pen=TTGlyphPen(None)
    path.draw(TransformPen(pen,(1,0,0,1,bearing-left,64)))
    return pen.glyph(), (advance,bearing)
