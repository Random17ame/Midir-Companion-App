"""Geometry regression using actual stylesheet and representative book markup; no app runtime required."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
css=(root/'Companion Files/styles.css').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(360,780),(320,700),(844,390),(320,480)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_default_timeout(5000)
  for lang in ['en','es','ko']:
   title={'en':'Tuan & Phase Challenges','es':'Desafíos de extensión musical y fases de combate','ko':'음악 연장 및 전투 단계 도전 과제'}[lang]
   cards=''.join(f'<button class="achievement-book-entry catalog-locked"><span class="achievement-book-entry-icon">🎵</span><strong>{title} {i}</strong><small>Not yet</small></button>' for i in range(12))
   page.set_content(f'<div class="achievement-book-overlay"><div class="achievement-book-dialog"><div class="achievement-book-head"><strong>Achievement Book</strong><button class="achievement-book-close">×</button></div><div class="achievement-book-spread"><div class="achievement-book-page"><div class="achievement-book-page-title"><label class="achievement-book-chapter"><span>Jump to chapter</span><select><option>{title}</option></select></label><span>{title}</span></div><div class="achievement-book-grid">{cards}</div></div><div class="achievement-book-page achievement-book-detail-page"><div class="achievement-book-detail-icon">🎵</div><h3>{title}</h3><p>{title*5}</p><strong>Unlocked</strong><div class="achievement-book-unlocks"><small>{title*5}</small></div></div></div><div class="achievement-book-footer"><button>← Previous</button><span>Page 6 of 54</span><button>Next →</button></div></div></div>')
   page.add_style_tag(content=css)
   result=page.evaluate('''()=>{const q=s=>document.querySelector(s),r=e=>e.getBoundingClientRect(),s=q('.achievement-book-spread'),d=q('.achievement-book-detail-page'),a=q('.achievement-book-grid'),f=q('.achievement-book-footer'),head=q('.achievement-book-head');const overlap=r(a).left<r(d).right&&r(a).right>r(d).left&&r(a).top<r(d).bottom&&r(a).bottom>r(d).top;const cards=[...a.children].every(e=>r(e).bottom<=r(a).bottom+1&&r(e).right<=r(a).right+1);s.scrollTop=s.scrollHeight;return {overlap,cards,footer:r(f).bottom<=innerHeight+1,header:r(head).top>=0,detail:r(d).bottom<=r(s).bottom+1,horizontal:s.scrollWidth<=s.clientWidth+1}}''')
   assert not result['overlap'] and all(v for k,v in result.items() if k!='overlap'),(w,h,lang,result)
  print('PASS',w,h,'EN/ES/KO representative content',flush=True);page.close()
 b.close()
