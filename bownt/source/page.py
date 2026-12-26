W=((400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold'))
def files():
  for r in('Serif','Sans','Mono'):
    for it in(0,1):
      for w,n in W: yield r,it,w,(n+('Italic' if it else '')).replace('RegularItalic','Italic')
def css(d,q="'"): return ''.join(f"@font-face {{\n  font-family: \"Bownt {r}\";\n  font-weight: {w};\n  font-style: {'italic' if it else 'normal'};\n  font-display: swap;\n  src: url(\"{d}/Bownt{r}-{s}.woff2\") format(\"woff2\");\n}}\n" for r,it,w,s in files())
if __name__=='__main__':
  P={'Serif':"The office shifted its filing to a different floor, and the staff found twenty-five coffee cups behind the last cabinet. “It’s baffling,” said the auditor; nobody else was.",
     'Sans':"Drafts save as you type. Pick a reviewer, attach the files, then submit. We’ll notify you when the first comment lands, usually in fifteen minutes or less.",
     'Mono':"Running 214 tests in 38 files. 212 passed, 2 skipped. Finished in 6.41 s; coverage 91.8%, up 0.3 since the last build on main."}
  fam=''.join(f'''<div class=fam style="font-family:'Bownt {r}'"><h3>Bownt {r}</h3><div class=big>{b}</div><div class=two><p>{P[r]}</p><p><em>{P[r]}</em></p></div><ul>{''.join(f"<li style='font-weight:{w}'>{n} <em>Italic</em></li>" for w,n in W)}</ul></div>''' for r,b in(('Serif','Quietly judging <em>every pixel</em>'),('Sans','Invite, review, <em>ship it</em>'),('Mono','git diff <em>--stat</em>')))
  ligs='ff fi fl fj ffi ffl ffj ft fft tt fb fh fk'.split()
  g=lambda r:''.join(f'<span>{l}</span>' for l in ligs)
  codel='-&gt; =&gt; &lt;- == === != !== &lt;= &gt;= :: := ... ?. ?? &amp;&amp; || // /* */ ++ ** |&gt; &lt;/ /&gt; &lt;!-- &gt;&gt;&gt; www'.split()
  html=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><title>Bownt type specimen</title>
<meta name="claude:search" content="A type specimen for Bownt Serif, Bownt Sans and Bownt Mono, custom fonts with square dots and rounded stroke ends, in four weights with italics. Shows each style, joined letter and code ligatures that can be switched off, figures, arrows, code and a box to type your own words. Blue, white and yellow. Also called a font sampler or typeface preview.">
<meta name=viewport content="width=device-width,initial-scale=1"><style>
{css('fonts')}
:root{{color-scheme:light dark;--bg:light-dark(#fff,#0f1016);--ink:light-dark(#111,#f3f3f3);--blue:#1d3ae0;--rule:light-dark(#111,#777)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Bownt Sans',system-ui,sans-serif;overflow-x:clip}}
h1,h2,h3,p,pre,ul{{margin:0;padding:0}}.in{{max-width:1240px;margin:auto}}.band{{padding:clamp(32px,4.5vw,64px) max(5vw,16px)}}
.hero{{background:var(--blue);color:#fff;overflow:hidden;padding-bottom:0}}h1{{font:500 clamp(32px,4.6vw,52px)/1.05 'Bownt Serif',serif;text-wrap:balance;max-width:18em}}.hero p{{margin-top:14px;max-width:60ch}}
.hero b{{display:block;font:400 min(58vw,700px)/.86 'Bownt Serif',serif;letter-spacing:0;white-space:nowrap;margin:.03em 0 -.17em -.03em}}.hero b em{{color:#ffd02e}}
h2{{font:500 clamp(28px,3.6vw,40px)/1.1 'Bownt Serif',serif;margin-bottom:18px}}
.ctl{{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:end}}.ctl label{{display:grid;gap:4px;font-size:14px}}.ctl .ck{{display:flex;align-items:center;gap:8px;min-height:44px;font-size:16px}}.ck input{{width:20px;height:20px;accent-color:var(--blue)}}
select,textarea{{font:16px/1.3 'Bownt Sans',sans-serif;color:var(--ink);background:var(--bg);border:1.5px solid var(--rule);border-radius:0;padding:9px 12px;min-height:44px}}input[type=range]{{height:44px;width:180px;accent-color:var(--blue)}}
textarea{{width:100%;margin-top:16px;min-height:210px;padding:16px;resize:vertical;line-height:1.2}}:focus-visible{{outline:3px solid #5b78ff;outline-offset:2px}}
.fam{{border-top:2px solid var(--rule);padding:14px 0 44px}}.fam h3{{font:600 18px/1.3 inherit;font-family:inherit}}.big{{font-size:clamp(38px,7.4vw,98px);line-height:1.08;letter-spacing:-.01em;margin:18px 0 24px}}
.two{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 40px;font-size:17px}}.fam ul{{list-style:none;display:flex;flex-wrap:wrap;gap:6px 32px;font-size:22px;margin-top:22px}}
.lig{{background:#ffd02e;color:#17130a}}.lig .set{{display:flex;flex-wrap:wrap;gap:2px 34px;font-size:clamp(40px,5.4vw,68px);line-height:1.3}}.lig .set+h3{{margin-top:26px}}.lig h3{{font:500 16px/1.4 'Bownt Sans'}}
.lig .cd{{font-family:'Bownt Mono';font-size:clamp(24px,2.6vw,34px);line-height:1.6;white-space:nowrap}}.off *{{font-variant-ligatures:none;font-feature-settings:"liga" 0,"calt" 0,"clig" 0}}.lig .ck{{margin-bottom:14px}}.ck{{cursor:pointer}}.lig .ck{{display:flex;gap:8px;align-items:center;min-height:44px;width:max-content}}.lig .ck input{{accent-color:#17130a}}
pre{{overflow-x:auto;background:#111;color:#f4f4f4;padding:20px;font:15px/1.6 'Bownt Mono',monospace}}pre em{{color:#b9c4ff}}pre b{{font-weight:600;color:#ffd02e}}
.fig{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 40px}}.fig div{{font-size:clamp(28px,3.2vw,40px);line-height:1.35}}.fig p{{font:15px/1.5 'Bownt Sans'}}.use p{{max-width:68ch;margin-top:16px}}
@media(max-width:700px){{.two,.fig{{grid-template-columns:minmax(0,1fr)}}}}
</style></head><body>
<div class="band hero"><div class=in><h1>Bownt Serif, Bownt Sans and Bownt Mono</h1><p>Square dots, rounded ends, clear punctuation and joined letters. Three families in four weights, each with an italic, all sharing one lowercase height.</p><b aria-hidden=true>ffi<em>!</em></b></div></div>
<div class=band><div class=in><h2>Type your own words</h2><div class=ctl>
<label>Family<select id=fam><option>Serif<option>Sans<option>Mono</select></label>
<label>Weight<select id=wt><option value=400>Regular<option value=500>Medium<option value=600>SemiBold<option value=700>Bold</select></label>
<label>Size<input id=size type=range min=13 max=140 value=60></label>
<label class=ck><input type=checkbox id=ital>Italic</label><label class=ck><input type=checkbox id=lg checked>Ligatures</label></div>
<textarea id=words aria-label="Sample text" spellcheck=false>Fifty baffled officials shuffled off a fjord</textarea></div></div>
<div class=band style="padding-top:0"><div class=in>{fam}</div></div>
<div class="band lig" id=ligs><div class=in><h2>Ligatures</h2><label class=ck><input type=checkbox id=all checked>Show joined</label>
<h3>Serif</h3><div class=set style="font-family:'Bownt Serif'">{g(0)}</div><h3>Sans</h3><div class=set style="font-family:'Bownt Sans'">{g(0)}</div><h3>Mono, for code</h3><div class="set cd">{''.join(f'<span>{c}</span>' for c in codel)}</div></div></div>
<div class=band><div class=in><h2>In code</h2><pre><em>// i, j, l, 1, I, 0, O: all distinct</em>
<b>type</b> Job = {{ id: string; retries?: number }};

<b>export const</b> next = (jobs: Job[]) =&gt;
  jobs.filter(j =&gt; j.id !== "" &amp;&amp; (j.retries ?? 0) &lt;= 3)
      .map((j, i) =&gt; `${{i}}:${{j.id}}`);</pre></div></div>
<div class=band style="padding-top:0"><div class=in><h2>Figures, arrows and marks</h2><div class=fig>
<div style="font-family:'Bownt Serif'">0123456789<br>$4,096.50 → ↗<br>“Really?” • Yes!<p>Figures are capital height by default. Set font-variant-numeric: tabular-nums for columns.</p></div>
<div style="font-family:'Bownt Sans'">0123456789<br>$4,096.50 → ↗<br>“Really?” • Yes!<p>The l has a tail, so Il1 reads clearly: <span style="font-size:22px">Il1</span></p></div>
<div style="font-family:'Bownt Mono'">0123456789<br>$4,096.50<br>“Really?”<p>The zero carries the same square dot as the i.</p></div></div></div></div>
<div class="band use" style="padding-top:0"><div class=in><h2>Use it on a site</h2><pre>@import "./bownt.css";

:root {{
  --font-serif: "Bownt Serif", Georgia, serif;
  --font-sans:  "Bownt Sans", system-ui, sans-serif;
  --font-mono:  "Bownt Mono", ui-monospace, monospace;
}}</pre><p>Letter and code ligatures are on by default. Browsers switch letter ligatures off wherever letter-spacing is set. In Serif and Sans, font-variant-ligatures: discretionary-ligatures also turns -&gt; into an arrow.</p><p>Bownt is built on Roboto Serif, Schibsted Grotesk and JetBrains Mono. Its round letters are narrower in Serif and Sans, and every stroke end there is rounded. Its dots, commas, quotes, bullets, letter ligatures, serif and sans arrows and the sans l are new drawings. It is free to use commercially, embed and change under the SIL Open Font License, which must travel with the files.</p></div></div>
<script>{{const $=i=>document.getElementById(i),w=$('words');
const go=()=>{{const s=w.style;s.fontFamily=`'Bownt ${{$('fam').value}}',sans-serif`;s.fontWeight=$('wt').value;s.fontSize=$('size').value+'px';s.fontStyle=$('ital').checked?'italic':'normal';s.fontVariantLigatures=$('lg').checked?'normal':'none';s.fontFeatureSettings=$('lg').checked?'normal':'"liga" 0,"calt" 0'}};
for(const i of['fam','wt','size','ital','lg'])$(i).addEventListener('input',go);go();
const t=()=>$('ligs').classList.toggle('off',!$('all').checked);$('all').addEventListener('input',t)}}</script>
<script type="module">const h=self.claude?.hot,ids=['fam','wt','size','ital','lg','all','words'],$=i=>document.getElementById(i),c=e=>e.type=='checkbox';h?.snapshot(()=>Object.fromEntries(ids.map(i=>[i,c($(i))?$(i).checked:$(i).value])));h?.ready(d=>{{for(const i of ids)if(d?.[i]!=null){{const e=$(i);c(e)?e.checked=d[i]:e.value=d[i];e.dispatchEvent(new Event('input'))}}}})</script>
</body></html>'''
  open('site/index.html','w').write(html)
