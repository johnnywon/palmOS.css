"""Soften the corners of Grid contours without changing the pixel steps."""
from collections import Counter

# One Grid cell is 128 font units. Keep a straight section even on half cells.
RADIUS = 36


def direction(a, b):
    return tuple((y > x) - (y < x) for x, y in zip(a, b))


def rounded(pen, contours, optical):
    """Draw a quadratic fillet at each turn, keeping diagonal contacts intact."""
    visits = Counter(pt for loop in contours for pt in loop)
    for loop in contours:
        for index, pt in enumerate(loop):
            prev, nxt = loop[index-1], loop[(index+1) % len(loop)]
            dx, dy = direction(prev, pt)
            ux, uy = direction(pt, nxt)
            # Ink lies on the right. Move each edge along its left normal
            # for a slightly heavier small cut and a finer display cut.
            offset = -4 * optical
            x = pt[0]*64 - (dy+uy)*offset
            y = pt[1]*64 + (dx+ux)*offset
            radius = min(RADIUS, 26*min(abs(pt[0]-p[0])+abs(pt[1]-p[1]) for p in (prev,nxt)))
            if visits[pt] > 1:
                x, y, radius = pt[0]*64, pt[1]*64, 0
            start = (x-dx*radius, y-dy*radius)
            if index == 0:
                pen.moveTo(start)
            else:
                pen.lineTo(start)
            if radius:
                pen.qCurveTo((x,y), (x+ux*radius,y+uy*radius))
        pen.closePath()
