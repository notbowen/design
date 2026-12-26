import uharfbuzz as hb, os
from fontTools.ttLib import TTFont
def sh(p,t,v=None):
    f=hb.Font(hb.Face(hb.Blob.from_file_path(p))); 
    if v: f.set_variations(v)
    b=hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(f,b); o=TTFont(p).getGlyphOrder(); return [o[i.codepoint] for i in b.glyph_infos]
L="-> --> ---> <- <-- <-> => ==> <=> <== <= >= == === != !== =/= := ::= :: ::: .. ... ..< ..= ?. ?? ?: !! && || // /// /* */ /** **/ ++ +++ ** *** <> </ /> </> <!-- |> <| <|> >> << >>> <<< >>= <<= -> ~> ~~ ~= __ ## ### #{ #[ #( #! {| |} [| |] ;; .= =~ !~ ^= >- -< >-> |- -| ||= |= && $> <$> <*> <+> www".split()
for st in('Regular','Italic','Bold','BoldItalic'):
    src='/home/claude/ref/jetbrainsmono/'+('vi' if 'Italic' in st else 'v')+'.ttf'
    bad=[];n=0
    for t in L:
        a=sh(src,'a '+t+' b');b=sh(f'out/BowntMono-{st}.ttf','a '+t+' b')
        if a!=b: bad.append(t)
        n+=any('.liga' in g for g in b)
    print(st,len(L),'tested',n,'form a ligature; differ from JetBrains Mono:',bad)
for r in('Serif','Sans'):
    for st in ['Regular','Medium','SemiBold','Bold','Italic','MediumItalic','SemiBoldItalic','BoldItalic']:
        miss=[l for l in ['ff','fi','fl','fj','ft','fb','fh','fk','tt','ffi','ffl','ffj','fft','ffb','ffh','ffk'] if len(sh(f'out/Bownt{r}-{st}.ttf',l))!=1]
        print(r,st,'missing',miss,end='; ')
