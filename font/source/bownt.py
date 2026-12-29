"""Bownt build: BOWNT_REF=<dir of base fonts> BOWNT_OUT=<dir> python bownt.py [filter]"""
import sys, os, unicodedata, math
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen, RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.areaPen import AreaPen
from fontTools import subset
import pathops
REF=os.environ.get('BOWNT_REF','/home/claude/ref'); OUT=os.environ.get('BOWNT_OUT','/home/claude/w/v4/out')
X=520  # shared x-height for the whole collection
K=0.5522847
WEIGHTS={'Regular':400,'Medium':500,'SemiBold':600,'Bold':700}
# where each named weight sits on the base design's axis: Regular is drawn heavier than the base 400
DRAW=dict(serif={400:445,500:535,600:625,700:715},sans={400:465,500:550,600:640,700:725},mono={400:490,500:580,600:680,700:780})
DOTK={400:1,500:.95,600:.86,700:.78}

# shape, dot size relative to stem (i/j), relative for punctuation
FAM=dict(shape='square', serif=('robotoserif',{'opsz':22,'wdth':96,'GRAD':0}), sans=('schibstedgrotesk',{}), mono=('jetbrainsmono',{}),
  idot=dict(serif=1.34,sans=1.28,mono=1.36), pdot=dict(serif=1.52,sans=1.6,mono=1.72))
TAN=0.0  # tangent of the italic angle; every drawn part leans by it

def dot(pen,shape,cx,cy,d):
    r=d/2
    if shape=='round':
        k=r*K
        pen.moveTo((cx+r,cy));pen.curveTo((cx+r,cy-k),(cx+k,cy-r),(cx,cy-r));pen.curveTo((cx-k,cy-r),(cx-r,cy-k),(cx-r,cy))
        pen.curveTo((cx-r,cy+k),(cx-k,cy+r),(cx,cy+r));pen.curveTo((cx+k,cy+r),(cx+r,cy+k),(cx+r,cy));pen.closePath()
    elif shape=='square':
        k=r*TAN; pts=[(cx-r-k,cy-r),(cx-r+k,cy+r),(cx+r+k,cy+r),(cx+r-k,cy-r)]
        pen.moveTo(pts[0]);[pen.lineTo(p) for p in pts[1:]];pen.closePath()
    else: # broad-nib lozenge: slightly rotated diamond
        a=math.radians(8); pts=[(0,-r),(-r*.96,0),(0,r),(r*.96,0)]
        pts=[(cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)) for x,y in pts]
        pen.moveTo(pts[0]);[pen.lineTo(p) for p in pts[1:]];pen.closePath()

def comma(pen,shape,cx,cy,d):
    """dot centred at cx,cy plus a tail"""
    P=lambda x,y:(cx+(x+y*TAN)*d,cy+y*d)
    path=pathops.Path(); p=path.getPen(); dot(p,shape,cx,cy,d)
    if shape=='round':
        p.moveTo(P(.5,0));p.curveTo(P(.5,-.62),P(.18,-1.12),P(-.34,-1.36));p.lineTo(P(-.42,-1.2));p.curveTo(P(-.08,-1.0),P(.1,-.75),P(.1,-.3));p.closePath()
    elif shape=='square':
        p.moveTo(P(.5,-.4));p.lineTo(P(.5,-.72));p.lineTo(P(.04,-1.72));p.lineTo(P(-.46,-1.72));p.lineTo(P(-.1,-.4));p.closePath()
    else:
        p.moveTo(P(.47,.06));p.curveTo(P(.42,-.45),P(.15,-.85),P(-.3,-1.08));p.lineTo(P(-.36,-.98));p.curveTo(P(-.12,-.8),P(-.02,-.62),P(-.03,-.42));p.closePath()
    path.simplify(fix_winding=True,keep_starting_points=False); path.draw(pen)

def contours(glyphset,name):
    rp=DecomposingRecordingPen(glyphset); glyphset[name].draw(rp)
    out=[];cur=[]
    for op,a in rp.value:
        cur.append((op,a))
        if op in('closePath','endPath'): out.append(cur);cur=[]
    return out
def bounds(c):
    bp=BoundsPen(None)
    r=RecordingPen(); r.value=c; r.replay(bp); return bp.bounds
def setglyph(font,name,draw,adv=None):
    tp=TTGlyphPen(None); draw(Cu2QuPen(tp,0.6,reverse_direction=False))
    g=tp.glyph(); font['glyf'][name]=g; g.recalcBounds(font['glyf'])
    a=font['hmtx'][name][0] if adv is None else adv
    font['hmtx'][name]=(int(round(a)),getattr(g,'xMin',0) if g.numberOfContours else 0)

def stroke_shape(fn,sx,t,cap='butt'):
    """draw skeleton with vertical strokes sx wide and horizontal strokes t thick"""
    f=t/sx
    p=pathops.Path(); pen=TransformPen(p.getPen(),(f,0,0,1,0,0)); fn(pen)
    p.stroke(t,pathops.LineCap.BUTT_CAP if cap=='butt' else pathops.LineCap.ROUND_CAP,pathops.LineJoin.MITER_JOIN,4)
    q=pathops.Path(); p.draw(TransformPen(q.getPen(),(1/f,0,0,1,0,0)))
    q.simplify(fix_winding=True,keep_starting_points=False); return q

def ell(pen,cx,cy,rx,ry,k=.58):
    pen.moveTo((cx+rx,cy));pen.curveTo((cx+rx,cy-ry*k),(cx+rx*k,cy-ry),(cx,cy-ry));pen.curveTo((cx-rx*k,cy-ry),(cx-rx,cy-ry*k),(cx-rx,cy))
    pen.curveTo((cx-rx,cy+ry*k),(cx-rx*k,cy+ry),(cx,cy+ry));pen.curveTo((cx+rx*k,cy+ry),(cx+rx,cy+ry*k),(cx+rx,cy));pen.closePath()

def draw_l(font,s,asc):
    """l with a flat tail, so I l 1 stay distinct"""
    adv0=font['hmtx']['l'][0]; lsb=(adv0-s)/2; x=lsb+s/2; r=s*1.05+22; h=s*.9
    end=x+r+s*.28
    def sk(p):
        p.moveTo((x,asc));p.lineTo((x,h/2+r));p.curveTo((x,h/2+r*.42),(x+r*.42,h/2),(x+r,h/2));p.lineTo((end,h/2));p.endPath()
    q=stroke_shape(sk,s,h); setglyph(font,'l',lambda pen:q.draw(TransformPen(pen,(1,0,TAN,1,-TAN*X/2,0))),end+lsb*.62)

def arrows(f,cm,t,cap):
    """square-cut arrows shared by serif and sans"""
    w=cap*1.18; m=60; cy=cap/2; L,Rr=m,m+w; h=cap*.36
    def horiz(p,left,right):
        if right: p.moveTo((Rr-t*.7-h,cy+h));p.lineTo((Rr-t*.7,cy));p.lineTo((Rr-t*.7-h,cy-h));p.endPath()
        if left: p.moveTo((L+t*.7+h,cy+h));p.lineTo((L+t*.7,cy));p.lineTo((L+t*.7+h,cy-h));p.endPath()
        p.moveTo((L+(t if left else 0),cy));p.lineTo((Rr-(t if right else 0),cy));p.endPath()
    def diag(p):
        a=cap*.86; x0=m
        p.moveTo((x0+t*.35,cy-a/2+t*.35));p.lineTo((x0+a-t*.5,cy+a/2-t*.5));p.endPath()
        p.moveTo((x0+a*.22,cy+a/2-t/2));p.lineTo((x0+a-t/2,cy+a/2-t/2));p.lineTo((x0+a-t/2,cy-a*.28));p.endPath()
    def path(fn): return stroke_shape(fn,t,t)
    mid=m+w/2; A=cap*.86+2*m; mx=A/2
    H=lambda l,r:path(lambda p:horiz(p,l,r))
    specs={0x2192:(H(0,1),(1,0,0,1,0,0),w+2*m),0x2190:(H(0,1),(-1,0,0,1,w+2*m,0),w+2*m),0x2194:(H(1,1),(1,0,0,1,0,0),w+2*m)}
    vw=2*h+t*1.4+2*m
    rot=lambda s:(0,s,-s,0,vw/2+s*cy,cy-s*mid)
    specs[0x2191]=(H(0,1),rot(1),vw);specs[0x2193]=(H(0,1),rot(-1),vw);specs[0x2195]=(H(1,1),rot(1),vw)
    D=path(diag)
    for u,(sx,sy) in {0x2197:(1,1),0x2198:(1,-1),0x2196:(-1,1),0x2199:(-1,-1)}.items(): specs[u]=(D,(sx,0,0,sy,mx-sx*mx,cy-sy*cy),A)
    for u,(q,tr,a) in specs.items():
        n=cm.get(u) or 'uni%04X'%u
        if n not in f['hmtx'].metrics:
            f.setGlyphOrder(f.getGlyphOrder()+[n]); f['hmtx'].metrics[n]=(0,0); f['glyf'].glyphs[n]=TTGlyphPen(None).glyph()
            for tb in f['cmap'].tables:
                if tb.isUnicode(): tb.cmap[u]=n
        r=RecordingPen(); q.draw(TransformPen(r,tr))
        setglyph(f,n,r.replay,a)

LIGS=['ff','fi','fl','fj','ft','fb','fh','fk','tt','ffi','ffl','ffj','fft','ffb','ffh','ffk']
NARROW=dict(serif=.915,sans=.915)   # width of o and its relatives against the base design
ROUND=dict(serif=.32,sans=.40)     # corner radius as a share of the stem
def narrow(f,role,src,loc,k):
    """redraw o b c d e p q (and accented forms) narrower at an unchanged stem weight"""
    cm=f.getBestCmap(); names=[n for u,n in cm.items() if unicodedata.normalize('NFD',chr(u))[0] in 'obcdepq' or chr(u) in 'øðþđœƿ']
    ax={a.axisTag:a for a in src['fvar'].axes}
    stem=lambda l:edge(contours(src.getGlyphSet(location=l),'o'))
    s0,w0=stem(loc)
    if 'wdth' in ax:   # the serif has a real width axis: find the width that gives the target
        lo,hi=ax['wdth'].minValue,loc['wdth']
        for _ in range(12):
            m=(lo+hi)/2; w=stem({**loc,'wdth':m})[1]
            if w>w0*NARROW[role]: hi=m
            else: lo=m
        l={**loc,'wdth':m}; sx=1
    else: sx=NARROW[role]; l=dict(loc)
    lo,hi=loc['wght'],ax['wght'].maxValue   # heavier master, then squeezed, so the stem comes out the same
    for _ in range(12):
        m=(lo+hi)/2
        if stem({**l,'wght':m})[0]*sx>s0: hi=m
        else: lo=m
    l['wght']=m; gs=src.getGlyphSet(location=l)
    for n in names: setglyph(f,n,lambda pen:gs[n].draw(DecomposeTo(pen,gs,(k*sx,0,0,k,0,0))),gs[n].width*k*sx)
    return w0*k
def edge(cs):
    """left stroke thickness and full width of an o"""
    bs=sorted((bounds(c) for c in cs),key=lambda b:b[0]); y=(bs[0][1]+bs[0][3])/2; h=(bs[0][3]-bs[0][1])*.01
    p=pathops.Path()
    for c in cs: r=RecordingPen(); r.value=c; r.replay(p.getPen())
    o=band(cs,y-h,y+h); q=[]
    for c in cs: q.append(band([c],y-h,y+h))
    q.sort(); return q[1][0]-q[0][0],q[0][1]-q[0][0]

def soften(f,role,st,dots):
    """round every outward corner; square dots, commas and quotes keep a much smaller radius"""
    from fontTools.pens.basePen import decomposeQuadraticSegment
    from fontTools.misc.bezierTools import splitQuadraticAtT
    hy=math.hypot; gs=f.getGlyphSet(); rad=st*ROUND[role]
    def segs(c):
        out=[];p0=None
        for op,a in c:
            if op=='moveTo': p0=start=a[0]
            elif op=='lineTo':
                if a[0]!=p0: out.append((p0,a[0]))
                p0=a[0]
            elif op=='qCurveTo':
                if a[-1] is None:
                    q=a[:-1]; start=p0=((q[-1][0]+q[0][0])/2,(q[-1][1]+q[0][1])/2); a=q+(p0,)
                for c1,p in decomposeQuadraticSegment(a): out.append((p0,c1,p)); p0=p
            elif op=='closePath' and p0!=start: out.append((p0,start))
        return [s for s in out if any(p!=s[0] for p in s)]
    def flat(s,n=8):
        if len(s)==2: return [s[0],s[1]]
        a,b,c=s; return [((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]) for t in[i/n for i in range(n+1)]]
    ln=lambda s:sum(hy(q[0]-p[0],q[1]-p[1]) for p,q in zip(flat(s),flat(s)[1:]))
    def tan(s,end):
        p=[x for i,x in enumerate(s) if i==0 or x!=s[i-1]]; a,b=(p[-2],p[-1]) if end else (p[0],p[1]); d=hy(b[0]-a[0],b[1]-a[1]) or 1; return (b[0]-a[0])/d,(b[1]-a[1])/d
    def cut(run,d,end):
        run=list(run)
        while run and d>0:
            s=run[-1 if end else 0]; L=ln(s)
            if L<=d+.5 and len(run)>1: run.pop(-1 if end else 0); d-=L; continue
            t=min(.98,d/L); t=1-t if end else t
            if len(s)==2: m=(s[0][0]+(s[1][0]-s[0][0])*t,s[0][1]+(s[1][1]-s[0][1])*t); n=(s[0],m) if end else (m,s[1])
            else: n=splitQuadraticAtT(*s,t)[0 if end else 1]
            run[-1 if end else 0]=tuple(n); break
        return run
    def inside(p,poly):
        r=False
        for (x1,y1),(x2,y2) in zip(poly,poly[1:]+poly[:1]):
            if (y1>p[1])!=(y2>p[1]) and p[0]<(x2-x1)*(p[1]-y1)/(y2-y1)+x1: r=not r
        return r
    for n in f.getGlyphOrder():
        if f['glyf'][n].numberOfContours<1: continue
        S=[segs(c) for c in contours(gs,n)]; S=[s for s in S if len(s)>1]; P=[[q for s in c for q in flat(s)[:-1]] for c in S]; out=[]
        for k,c in enumerate(S):
            poly=P[k]; area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(poly,poly[1:]+poly[:1]))
            depth=sum(inside(poly[0],q) for j,q in enumerate(P) if j!=k); ink=(1 if area>0 else -1)*(1 if depth%2==0 else -1)
            xs=[p[0] for p in poly];ys=[p[1] for p in poly]; w,h=max(xs)-min(xs),max(ys)-min(ys)
            dot=n in dots or (len(c)==4 and all(len(s)==2 for s in c) and .7<w/max(h,1)<1.45)
            r=min(w,h)*.09 if dot and n not in dots else st*.14 if dot else rad
            N=len(c); cor=[]
            for i in range(N):
                a,b=tan(c[i-1],1),tan(c[i],0); cr=(a[0]*b[1]-a[1]*b[0])*ink; dt=a[0]*b[0]+a[1]*b[1]; ang=math.degrees(math.atan2(cr,dt))
                if ang>28: cor.append((i,ang))
            if not cor: out.append(c); continue
            idx=[i for i,_ in cor]; runs=[]
            for q,i in enumerate(idx):
                j=idx[(q+1)%len(idx)]; m=(j-i)%N or N; runs.append([c[(i+z)%N] for z in range(m)])
            L=[sum(map(ln,r_)) for r_ in runs]; M=len(runs)
            # sharper corners take a longer cut so the visible radius stays even
            want=[r*min(1.5,max(.5,math.tan(math.radians(a)/2))) for _,a in cor]
            D=[min(want[q],L[q]*.47,L[q-1]*.47) for q in range(M)]
            runs=[cut(cut(runs[q],D[q],0),D[(q+1)%M],1) for q in range(M)]; new=[]
            for q in range(M):
                new+=runs[q]; e=runs[q][-1]; g=runs[(q+1)%M][0]; ce=c[idx[(q+1)%M]][0]; new.append((e[-1],ce,g[0],'corner'))
            out.append(new)
        def draw(pen):
            for c in out:
                pen.moveTo(c[0][0])
                for s in c:
                    if s[-1]=='corner':
                        a,v,b=s[:3]; pen.curveTo((a[0]+(v[0]-a[0])*.56,a[1]+(v[1]-a[1])*.56),(b[0]+(v[0]-b[0])*.56,b[1]+(v[1]-b[1])*.56),b)
                    elif len(s)==2: pen.lineTo(s[1])
                    else: pen.qCurveTo(s[1],s[2])
                pen.closePath()
        setglyph(f,n,draw)

def band(cs,y0,y1):
    """x extent of an outline between two heights"""
    p=pathops.Path()
    for c in cs: r=RecordingPen(); r.value=c; r.replay(p.getPen())
    b=pathops.Path(); q=b.getPen(); q.moveTo((-2000,y0));q.lineTo((-2000,y1));q.lineTo((4000,y1));q.lineTo((4000,y0));q.closePath()
    i=pathops.op(p,b,pathops.PathOp.INTERSECTION); b=i.bounds
    return (b[0],b[2]) if b[2]>b[0] else None

def ligatures(f,cm,st):
    """joined f and t pairs: one crossbar runs into the next stem, and the hook clears the dot or ascender"""
    from fontTools.otlLib.builder import buildLigatureSubstSubtable,buildLookup
    from fontTools.ttLib.tables import otTables as ot
    gs=f.getGlyphSet(); C={c:contours(gs,cm[ord(c)]) for c in 'fijlbhkt'}
    A={c:f['hmtx'][cm[ord(c)]][0] for c in C}
    def bar(c):
        # crossbar: vertical slice near its right end
        lo,hi=X*.72,X*1.06; x=band(C[c],X*.93,X*.97)[1]-8-(st*.1)
        p=pathops.Path()
        for k in C[c]: r=RecordingPen(); r.value=k; r.replay(p.getPen())
        b=pathops.Path(); q=b.getPen(); q.moveTo((x-3,lo));q.lineTo((x-3,hi));q.lineTo((x+3,hi));q.lineTo((x+3,lo));q.closePath()
        b=pathops.op(p,b,pathops.PathOp.INTERSECTION).bounds; return x,b[1],b[3]
    B={'f':bar('f'),'t':bar('t')}; mp={}
    for lig in LIGS:
        path=pathops.Path(); pen=path.getPen(); x=0
        for k,c in enumerate(lig):
            if k:
                p=lig[k-1]; x+=A[p]
                hi=[band(C[q],X*1.08,X*1.6) for q in(p,c)]
                if all(hi): x+=max(0,(px+hi[0][1]+14+st*.12)-(x+hi[1][0]))
                bx,y0,y1=B[p]; nx=band(C[c],X*.55-4,X*.55+4)[0]+TAN*((y0+y1)/2-X*.55)
                a,b=px+bx-2,x+nx+st*.25
                if b>a: pen.moveTo((a,y0));pen.lineTo((a,y1));pen.lineTo((b,y1));pen.lineTo((b,y0));pen.closePath()
            for q in C[c]: r=RecordingPen(); r.value=q; r.replay(TransformPen(pen,(1,0,0,1,x,0)))
            px=x
        n='_'.join(lig)+'.bownt'; f.setGlyphOrder(f.getGlyphOrder()+[n]); f['hmtx'].metrics[n]=(0,0); f['glyf'].glyphs[n]=TTGlyphPen(None).glyph()
        path.simplify(fix_winding=True,keep_starting_points=False)
        setglyph(f,n,path.draw,x+A[lig[-1]]); mp[tuple(cm[ord(c)] for c in lig)]=n
        u={'ff':0xfb00,'fi':0xfb01,'fl':0xfb02,'ffi':0xfb03,'ffl':0xfb04}.get(lig)
        if u:
            for tb in f['cmap'].tables:
                if tb.isUnicode(): tb.cmap[u]=n
    arrow={('hyphen','greater'):0x2192,('less','hyphen'):0x2190,('less','hyphen','greater'):0x2194}
    N={'hyphen':cm[0x2d],'greater':cm[0x3e],'less':cm[0x3c]}; full=f.getBestCmap()
    dl={tuple(N[a] for a in k):full[u] for k,u in arrow.items()}
    G=f['GSUB'].table; ll=G.LookupList; new={}
    for tag,m in(('liga',mp),('dlig',dl)):
        ll.Lookup.append(buildLookup([buildLigatureSubstSubtable(m)])); new[tag]=len(ll.Lookup)-1
    ll.LookupCount=len(ll.Lookup)
    # one liga and one dlig feature, reachable from every script and language
    FL=G.FeatureList.FeatureRecord; langs=[l for s in G.ScriptList.ScriptRecord for l in([s.Script.DefaultLangSys] if s.Script.DefaultLangSys else [])+[r.LangSys for r in s.Script.LangSysRecord]]
    for tag,li in new.items():
        old={i for i,r in enumerate(FL) if r.FeatureTag==tag}
        r=ot.FeatureRecord(); r.FeatureTag=tag; r.Feature=ot.Feature(); r.Feature.FeatureParams=None; r.Feature.LookupListIndex=[li]; r.Feature.LookupCount=1; FL.append(r)
        for l in langs: l.FeatureIndex=[i for i in l.FeatureIndex if i not in old]+[len(FL)-1]
    order=sorted(range(len(FL)),key=lambda i:(FL[i].FeatureTag,i)); pos={o:n for n,o in enumerate(order)}
    G.FeatureList.FeatureRecord=[FL[i] for i in order]
    for l in langs: l.FeatureIndex=sorted(pos[i] for i in l.FeatureIndex); l.FeatureCount=len(l.FeatureIndex)

def DecomposeTo(pen,gs,t):
    from fontTools.pens.filterPen import DecomposingFilterPen
    return DecomposingFilterPen(TransformPen(pen,t),gs)

def lining(f):
    """make cap-height figures the default; the source defaults to three-quarter figures"""
    G=f['glyf'];H=f['hmtx']; names=[n for n in f.getGlyphOrder() if n+'.linprop' in G.glyphs]
    for n in names: G.glyphs[n],G.glyphs[n+'.linprop']=G.glyphs[n+'.linprop'],G.glyphs[n]; H[n],H[n+'.linprop']=H[n+'.linprop'],H[n]
    gs=f['GSUB'].table
    for fr in gs.FeatureList.FeatureRecord:
        if fr.FeatureTag in('tnum','pnum','lnum'):
            for li in fr.Feature.LookupListIndex:
                for st in gs.LookupList.Lookup[li].SubTable:
                    st=getattr(st,'ExtSubTable',st); mp=getattr(st,'mapping',None)
                    if mp is None: continue
                    for n in names:
                        if fr.FeatureTag=='tnum' and n+'.lintab' in G.glyphs: mp[n]=n+'.lintab'
                        elif fr.FeatureTag!='tnum' : mp.pop(n,None)
    return names

def build(role,wname,ital):
    global TAN
    F=FAM; shape=F['shape']; base,axes=F[role]
    f=TTFont(f'{REF}/{base}/{"vi" if ital else "v"}.ttf'); TAN=math.tan(math.radians(-f['post'].italicAngle)) if ital else 0.0; wg=WEIGHTS[wname]
    ax={a.axisTag:a for a in f['fvar'].axes}
    loc={t:axes.get(t,a.defaultValue) for t,a in ax.items()}; loc['wght']=min(DRAW[role][wg],ax['wght'].maxValue)
    f=instantiateVariableFont(f,loc,inplace=True)
    # keep Latin, punctuation, symbols, arrows, maths, box drawing
    o=subset.Options(); o.layout_features=['*']; o.name_IDs=['*']; o.notdef_outline=True; o.glyph_names=True; o.hinting=False; o.drop_tables+=['DSIG','STAT','MVAR','HVAR','meta']
    s=subset.Subsetter(o); rng=[(0x20,0x7e),(0xa0,0x17f),(0x18f,0x18f),(0x1cd,0x1dc),(0x1e6,0x1e7),(0x218,0x21b),(0x237,0x237),(0x2bb,0x2bc),(0x2c6,0x2dd),(0x300,0x304),(0x306,0x30c),(0x326,0x328),(0x1e80,0x1e85),(0x1e9e,0x1e9e),(0x1ea0,0x1ef9),(0x2000,0x206f),(0x2070,0x208e),(0x20a0,0x20bf),(0x2100,0x215f),(0x2190,0x21ff),(0x2200,0x22ff)]
    if role=='mono': rng+=[(0x2300,0x23ff),(0x2500,0x25ff),(0x2713,0x2717)]
    else: rng+=[(0x25a0,0x25cf),(0x2713,0x2717)]
    s.populate(unicodes=[u for a,b in rng for u in range(a,b+1)]); s.subset(f)
    # match x-heights
    gs=f.getGlyphSet(); bp=BoundsPen(gs); gs['x'].draw(bp); xh=bp.bounds[3]
    upm=f['head'].unitsPerEm; new=round(upm*X/xh); scale_upem(f,new); f['head'].unitsPerEm=1000
    if role!='mono':
        src=TTFont(f'{REF}/{base}/{"vi" if ital else "v"}.ttf'); narrow(f,role,src,loc,X/xh)
    # measure: stem from dotless i / l
    cm=f.getBestCmap(); gs=f.getGlyphSet()
    def stem():
        c=max(contours(gs,cm[0x131]),key=lambda c:bounds(c)[3]-bounds(c)[1])
        # horizontal section halfway up
        p=pathops.Path(); r=RecordingPen(); r.value=c; r.replay(p.getPen())
        b=pathops.Path(); q=b.getPen(); q.moveTo((-999,X*.5));q.lineTo((-999,X*.5+4));q.lineTo((2999,X*.5+4));q.lineTo((2999,X*.5));q.closePath()
        i=pathops.op(p,b,pathops.PathOp.INTERSECTION); return i.bounds[2]-i.bounds[0], (i.bounds[2]+i.bounds[0])/2
    st,_=stem()
    cap=max(bounds(c)[3] for c in contours(gs,'H')); asc=max(bounds(c)[3] for c in contours(gs,'l'))
    if role=='sans': draw_l(f,st,asc)
    if role=='serif': lining(f)
    if role=='mono' and ital:
        # the base italic mangles => and ==> between its lightest and heaviest weights: lean the upright ones instead
        up=TTFont(f'{REF}/{base}/v.ttf'); ug=up.getGlyphSet(location=loc); k=X/xh
        for n in('equal_greater.liga','equal_equal_greater.liga'):
            b=bounds(sum(contours(ug,n),[])); my=(b[1]+b[3])/2*k
            setglyph(f,n,lambda pen:ug[n].draw(DecomposeTo(pen,ug,(k*1000/upm,0,TAN*k*1000/upm,k*1000/upm,-TAN*my,0))))
    # decompose everything
    from fontTools.pens.filterPen import DecomposingFilterPen
    gs=f.getGlyphSet()
    for n in f.getGlyphOrder():
        if f['glyf'][n].isComposite():
            tp=TTGlyphPen(None); gs[n].draw(DecomposingFilterPen(tp,gs)); f['glyf'][n]=tp.glyph()
    removeOverlaps(f,ignoreErrors=True)
    gs=f.getGlyphSet()
    di=st*F['idot'][role]; dp=st*F['pdot'][role]
    di*=DOTK[wg]; dp*=DOTK[wg]
    di=min(di,X*.42); dp=min(dp,X*.39)
    size=lambda b:(b[2]-b[0],b[3]-b[1])
    pb=size(bounds(contours(gs,cm[0x2e])[0]))
    def replace(n,pred,place):
        cs=contours(gs,n); keep=[];hit=[]
        for c in cs: (hit if pred(bounds(c),cs) else keep).append(c)
        if not hit: return False
        bs=[bounds(c) for c in hit]
        def draw(pen):
            for c in keep: r=RecordingPen(); r.value=c; r.replay(pen)
            for b in bs:
                cx,cy,d=place(b,bs)
                if ('exclam' in n or 'question' in n) and b[1]<X*.1 and keep:
                    above=[bounds(c)[1] for c in keep if bounds(c)[3]>X and bounds(c)[0]-60<cx<bounds(c)[2]+60]
                    if above: d2=min(d,min(above)-30); cy-=(d-d2)/2; d=d2
                dot(pen,shape,cx,cy,d)
        setglyph(f,n,draw); return True
    # i and j: big dot pushed to cap height
    rev={}
    for u,n in cm.items(): rev.setdefault(n,set()).add(u)
    itop=max(min(cap+6, X+st*.72+di), X+st*.5+di)
    base_ij=[n for n in f.getGlyphOrder() if n.split('.')[0] in('i','j','iogonek','i_j','uni1ECB','ij','uni012F')or rev.get(n,set())&{0x69,0x6a,0x12f,0x133,0x1ecb}]
    for n in base_ij:
        replace(n,lambda b,cs:b[1]>X*.97 and b[3]-b[1]<X*.45,lambda b,bs:((b[0]+b[2])/2+TAN*(itop-di/2-(b[1]+b[3])/2),itop-di/2,di))
    if role=='serif' or role=='sans': pass
    # other marks that carry dots
    dm=di*.84
    for n in f.getGlyphOrder():
        us=rev.get(n,set()); 
        dec=''.join(unicodedata.normalize('NFD',chr(u)) for u in us)
        if '\u0308' in dec or '\u0307' in dec or n.startswith(('dieresis','dotaccent')) or us&{0xa8,0x2d9}:
            if n in base_ij: continue
            def pl(b,bs):
                cx=(b[0]+b[2])/2; mid=(min(q[0] for q in bs)+max(q[2] for q in bs))/2
                if len(bs)==2: cx=mid+math.copysign(max(abs(cx-mid),dm*.64),cx-mid)
                return cx+TAN*dm*.06,(b[1]+b[3])/2+dm*.06,dm
            replace(n,lambda b,cs:b[1]>X*.95 and .7<size(b)[0]/max(1,size(b)[1])<1.45 and size(b)[0]<X*.52,pl)
    # punctuation dots: any contour the size of the original period (covers code ligatures)
    punct={0x2e,0x3a,0x3b,0x21,0x3f,0xa1,0xbf,0x2026,0xb7,0x2022*0+0x2025,0xf7}
    PN=('period','colon','semicolon','exclam','question','ellipsis','divide','twodot')
    for n in f.getGlyphOrder():
        if not(rev.get(n,set())&punct or n.startswith(PN) or any('_'+p in n or n.startswith(p) for p in PN)): continue
        def pl(b,bs):
            cx=(b[0]+b[2])/2; cy=(b[1]+b[3])/2
            if b[1]<X*.06 and b[1]>-X*.06: cy=dp/2-(4 if shape!='square' else 0)
            elif abs(b[3]-X)<X*.1: cy=X-dp/2+(4 if shape!='square' else 0)
            return cx+TAN*(cy-(b[1]+b[3])/2),cy,dp
        replace(n,lambda b,cs:(abs(size(b)[0]-pb[0])<pb[0]*.14 and abs(size(b)[1]-pb[1])<pb[1]*.14) or (('exclam' in n or 'question' in n) and 'down' not in n and abs(b[1])<X*.06 and size(b)[1]<X*.4 and .7<size(b)[0]/size(b)[1]<1.5),pl)
    # commas and quotes drawn from the same dot
    gs=f.getGlyphSet(); quoteTop=max(cap,asc)*1.0
    def adv(n): return f['hmtx'][n][0]
    at=lambda y:TAN*(y-X/2)
    dq=dp*.74; low=dp/2-(4 if shape!='square' else 0)
    if 0x2c in cm: n=cm[0x2c]; setglyph(f,n,lambda p:comma(p,shape,adv(n)/2+at(low),low,dp))
    if 0x3b in cm:
        n2=cm[0x3b]; a=adv(n2)
        def sc(p): comma(p,shape,a/2+at(low),low,dp); dot(p,shape,a/2+at(X-low),X-low,dp)
        setglyph(f,n2,sc)
    h=dq*1.36 if shape!='diamond' else dq*1.1
    def single(u,flip,y,dbl):
        if u not in cm: return
        n=cm[u]; a=adv(n); g=dq*(.72 if shape!='diamond' else .66)
        need=(2*g+dq if dbl else dq)+2*X*.075
        if role!='mono': a=max(a,need)
        def dr(p):
            for x in ((-g,g) if dbl else (0,)):
                cx=a/2+x+at(y-dq*.5)
                if flip: comma(TransformPen(p,(-1,0,0,-1,2*cx,2*(y-dq*1.11))),shape,cx+dq*0,y-dq*.5,dq)
                else: comma(p,shape,cx,y-dq/2,dq)
        setglyph(f,n,dr,a)
    single(0x2019,0,quoteTop,0);single(0x201d,0,quoteTop,1);single(0x2018,1,quoteTop,0);single(0x201c,1,quoteTop,1)
    single(0x201a,0,dq,0);single(0x201e,0,dq,1);single(0x2bc,0,quoteTop,0)
    # give the larger marks room
    if role!='mono':
        for u in(0x2e,0x2c,0x3a,0x3b):
            n=cm[u]; a=max(adv(n),dp+X*.24); dx=(a-adv(n))/2; r=RecordingPen(); f.getGlyphSet()[n].draw(r); setglyph(f,n,lambda p:r.replay(TransformPen(p,(1,0,0,1,dx,0))),a)
    n=cm[0x2026]
    if role=='mono': gap,d,a=adv(n)/3,min(dp,adv(n)/3*.72),adv(n)
    else: gap=dp+X*.19; d=dp; a=3*gap
    setglyph(f,n,lambda p:[dot(p,shape,gap*(k+.5)+at(d/2),d/2,d) for k in range(3)],a)
    # bullet, zero dot, arrows
    if 0x2022 in cm:
        b=bounds(contours(gs,cm[0x2022])[0]); d=(b[3]-b[1])*.9
        setglyph(f,cm[0x2022],lambda p:dot(p,shape,(b[0]+b[2])/2,(b[1]+b[3])/2,d))
    if role=='mono':
        inner=lambda b,cs:b[1]>cap*.3 and b[3]<cap*.7
        for n in ('zero',): replace(n,inner,lambda b,bs:((b[0]+b[2])/2,(b[1]+b[3])/2,st*1.18*DOTK[wg]))
    else: arrows(f,cm,st*(.92 if role=='sans' else .8),cap)
    if role!='mono':
        ligatures(f,cm,st)
        soften(f,role,st,{cm[u] for u in(0x2c,0x3b,0x2018,0x2019,0x201a,0x201c,0x201d,0x201e,0x2bc) if u in cm})
    # naming, licence, metrics
    role_t=role.capitalize(); famn=f'Bownt {role_t}'
    style=(wname+(' Italic' if ital else '')).replace('Regular Italic','Italic'); ps=f'Bownt{role_t}-'+style.replace(' ','')
    nm=f['name']; cp=nm.getDebugName(0)
    nm.names=[]
    ribbi=wname in('Regular','Bold')
    vals={0:cp+'. Modified as '+famn+' (2026).',1:famn if ribbi else famn+' '+wname,2:style if ribbi else ('Italic' if ital else 'Regular'),3:ps+';4.000',4:famn+' '+style,5:'Version 4.000',6:ps,
     13:'This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org',14:'https://openfontlicense.org'}
    if not ribbi: vals.update({16:famn,17:style})
    for i,v in vals.items(): nm.setName(v,i,3,1,0x409)
    A,D=(980,-260); hh=f['hhea'];os2=f['OS/2']
    hh.ascent=A;hh.descent=D;hh.lineGap=0;os2.sTypoAscender=A;os2.sTypoDescender=D;os2.sTypoLineGap=0;os2.usWinAscent=1100;os2.usWinDescent=320;os2.fsSelection=(os2.fsSelection|0x80)&~0x61|(0x20 if wname=='Bold' else 0)|(1 if ital else 0)|(0x40 if wname!='Bold' and not ital else 0)
    os2.usWeightClass=wg; f['head'].macStyle=(1 if wname=='Bold' else 0)|(2 if ital else 0); os2.achVendID='BWNT'; os2.sxHeight=X; os2.sCapHeight=round(cap)
    for t in('fvar','avar','gvar','cvar','STAT','prep','fpgm','cvt '): 
        if t in f: del f[t]
    for g in f['glyf'].glyphs.values(): 
        if hasattr(g,'program'): g.removeHinting()
    os.makedirs(OUT,exist_ok=True)
    f.save(f'{OUT}/{ps}.ttf'); f.flavor='woff2'; f.save(f'{OUT}/{ps}.woff2')
    print(ps,'stem %.0f cap %.0f asc %.0f idot %.0f gap %.0f'%(st,cap,asc,di,itop-di-X),os.path.getsize(f'{OUT}/{ps}.woff2')//1024,'KB',len(cm))
if __name__=='__main__':
    flt=sys.argv[1] if len(sys.argv)>1 else ''
    from concurrent.futures import ProcessPoolExecutor
    jobs=[(r,w,i) for r in('serif','sans','mono') for i in(False,True) for w in WEIGHTS if flt in f'{r}{w}{"Italic" if i else ""}']
    with ProcessPoolExecutor(os.cpu_count()) as ex: list(ex.map(build,*zip(*jobs)))
