"""ink added or lost per glyph against v2; rounding may only remove a little"""
from concurrent.futures import ProcessPoolExecutor
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
import glob,os,pathops
def ar(gs,n):
    p=pathops.Path(); gs[n].draw(p.getPen(glyphSet=gs)); p.simplify(fix_winding=True); return abs(p.area),(p.bounds if len(list(p.segments)) else (0,0,0,0))
def run(p):
    a=TTFont('../v3/'+p);b=TTFont(p);A=a.getGlyphSet();B=b.getGlyphSet();bad=[]
    for n in b.getGlyphOrder():
        x,bx=ar(A,n);y,by=ar(B,n)
        if x<50: continue
        r=y/x; hb=max(abs(bx[1]-by[1]),abs(bx[3]-by[3]))
        if not .9<r<1.45: bad.append(f'{n}:{r:.2f}/{hb:.0f}')
    return os.path.basename(p),bad
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:
        for p,b in e.map(run,[q for q in sorted(glob.glob('out/*.ttf')) if 'Mono' not in q]): print(p,len(b),' '.join(b)[:700])
