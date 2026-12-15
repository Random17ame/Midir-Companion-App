"""Injected Chromium routes with actual delivered PNG bytes (file/HTTP nav may be policy-blocked).
This is not a native PWA, physical-phone, or live-game timing test.
"""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import base64
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');scripts=[x['src'] for x in soup.find_all('script') if x.get('src')]
for x in list(soup.find_all(['script','link','base'])):x.decompose()
ids=[0,4,7,8,9,10,11,16,17,18,19,20,21,22,30,33,34,35,36,43,44,45,46,47,49,51,52,56,60,62,63,64,66,72,76]
files=[base/'assets/vertrag/v1'/f'{i:03}.png' for i in ids]+[base/'assets/vertrag/v1/Soul-Liberator.png',base/'assets/vertrag/giant-phase-arena.png']+list((base/'assets/vertrag-players').glob('archer-*.png'))+list((base/'assets/vertrag/v1/wind').glob('*.png'))
assets={p.relative_to(base).as_posix():'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in files}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=w==390 or h==390,is_mobile=w==390 or h==390,service_workers='block');page.set_default_timeout(12000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup));page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  page.evaluate('''assets=>{window.__assetMap=assets;const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){this.dataset.asset=String(v);d.set.call(this,assets[v]||v)}});const old=CanvasRenderingContext2D.prototype.drawImage;window.__drawn=[];CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(im.dataset?.asset?.startsWith('assets/vertrag/v1/'))__drawn.push(im.dataset.asset);return old.call(this,im,...args)};window.__drawFrames=()=>{let a=__drawn.slice();__drawn.length=0;return a}}''',assets)
  for f in scripts:
   src=(base/f).read_text()
   if f=='vertrag-survival.js':src=src.replace('window.MIDIR_VERTRAG_ARENA=','window.__vertragTest={loadImage,init,getRun:()=>run,draw,stop:()=>cancelAnimationFrame(raf)};window.MIDIR_VERTRAG_ARENA=')
   if f=='content-pizza.js':src=src.replace('g.MIDIR_PIZZA_UI={','g.__pizzaTest={run:()=>r,step,draw,hud,stop:()=>cancelAnimationFrame(raf)};g.MIDIR_PIZZA_UI={')
   page.add_script_tag(content=src)
  page.locator('nav [data-page=content]').click();page.locator('[data-act="content:pizza"]').click();page.locator('[data-pizza="wizard:pick:count:0"]').click();page.locator('[data-pizza=start]').click();page.locator('[data-pizza=confirm-start]').click();page.locator('#pizza-canvas').wait_for()
  page.evaluate('''async()=>{__pizzaTest.stop();await Promise.all(Object.keys(__assetMap).filter(x=>x.startsWith('assets/vertrag/v1/')).map(x=>__vertragTest.loadImage(x).decode()))}''')
  result=page.evaluate('''()=>{const A=MIDIR_VERTRAG_ARENA,V=A.animation,r=__pizzaTest.run(),b=r.boss,p=r.player,draw=()=>{__drawFrames();__pizzaTest.draw();return __drawFrames().map(x=>x.split('/').at(-1))},out={};r.stage='prep';r.elapsed=0;r.attackTimer=999;b.form='axe';b.mode='chase';p.x=r.center.x+85;p.y=r.center.y;out.idle=draw();A.startAxeAttack(r,p,'combo');r.elapsed=V.cue('threeSwingCombo',2)+.001;A.moveBoss(.01,r);out.left=draw();r.elapsed=V.cue('threeSwingCombo',4)+.001;A.moveBoss(.01,r);out.right=draw();r.elapsed=V.cue('threeSwingCombo',9)+.001;A.moveBoss(.01,r);out.slam=draw();r.elapsed=5;A.startAxeAttack(r,p,'whirlwind');out.spin=[];for(let i=0;i<12;i++){r.elapsed=5+V.spinEntry+i*.06+.001;A.moveBoss(.06,r);out.spin.push(draw())}r.elapsed=5+V.windEnd+.001;out.bare=draw();r.elapsed=10;A.startAxeAttack(r,p,'subsidence');out.hidden=draw();r.elapsed=10+V.jumpDelay;A.moveBoss(.01,r);out.landing=draw();Object.assign(b,{mode:'chase',axe:null,x:r.center.x,y:r.center.y,form:'axe'});r.stage='charge';r.stageStart=15;r.deadline=17.5;r.elapsed=16;r.locked={target:0,angle:0,safe:[0],wave:1};out.hold=draw();r.elapsed=17.46;out.descent=draw();r.stage='clear';r.elapsed=17.5;r.popFlash={at:17.5,until:17.74,pattern:r.locked};out.pop=draw();r.stage='drain';r.phase=0;r.stageStart=17.5;b.formTransition=null;A.pizzaFormStep(r,p);r.elapsed=b.formTransition.start+V.throwHold+1;A.pizzaFormStep(r,p);out.throwHold=draw();r.elapsed=b.formTransition.start+V.throwRelease-.0001;A.pizzaFormStep(r,p);out.before=draw();r.elapsed=b.formTransition.start+V.throwRelease;A.pizzaFormStep(r,p);out.release=draw();r.elapsed=b.formTransition.start+V.throwTotal+.001;A.pizzaFormStep(r,p);out.recovered=draw();r.phase=1;r.stage='charge';r.stageStart=30;r.deadline=32.5;r.elapsed=31;out.secondHold=draw();r.elapsed=32.5;r.stage='clear';r.popFlash={at:32.5,until:32.74,pattern:r.locked};out.secondPop=draw();return out}''')
  assert result['idle']==['000.png'],result
  assert result['left']==['049.png'] and result['right']==['051.png'] and result['slam']==['009.png'],result
  assert result['spin']==[[f'{16+i%6:03}.png',f'wind-{i:02}.png'] for i in range(12)],result
  assert result['bare']==['016.png'] and result['throwHold']==['033.png'],result
  assert not result['hidden'] and result['landing']==['009.png'],result
  assert result['hold']==['007.png'] and result['descent']==['008.png'] and result['pop']==['009.png'],result
  assert result['before']==['035.png'] and result['release']==['036.png','Soul-Liberator.png'] and result['recovered']==['043.png'] and result['secondHold']==['007.png'] and result['secondPop']==['009.png'],result
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
  if w==390 or h==390:assert page.locator('#pizza-root .midir-analog-pad').is_visible()
  assert not errors,errors
  print(f'PASS {w}x{h}: actual PNG draw path, idle/three swings/360 spin/hidden landing/hold/pop/release/knuckle, responsive route',flush=True)
  page.close()
 browser.close()
