"""Actual G2 modules/CSS/packed art in isolated Chromium; deterministic rendering probes."""
from pathlib import Path
from base64 import b64encode
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
assets=[*(base/'assets/brontanas').glob('*.png'),*(base/'assets/vertrag-players').glob('*.png'),base/'assets/gate2/floor.png']
data={p.relative_to(base).as_posix():'data:image/png;base64,'+b64encode(p.read_bytes()).decode() for p in assets}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=w!=1200,is_mobile=w==390,service_workers='block');page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><base href="https://arcana.invalid/Companion%20Files/"></head><body><main id="app"><div id="rush-root"></div></main></body></html>')
  page.evaluate('''data=>{const storage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k),clear:()=>storage.clear()}});const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.__art=new WeakMap();Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){let path=String(v);try{path=decodeURIComponent(new URL(path,document.baseURI).pathname).split('Companion Files/').at(-1)}catch{}if(data[path]){__art.set(this,path);v=data[path]}d.set.call(this,v)}});window.__probe=[];const proto=CanvasRenderingContext2D.prototype;for(const name of ['fill','stroke','fillRect','drawImage']){const original=proto[name];proto[name]=function(...a){if(name==='drawImage'){const asset=__art.get(a[0]);if(asset?.startsWith('assets/brontanas/'))__probe.push(['art',asset]);}else if(name==='fillRect')__probe.push([name,this.fillStyle,...a]);else __probe.push([name,name==='fill'?(typeof this.fillStyle==='string'?this.fillStyle:'gradient'):this.strokeStyle]);return original.apply(this,a);};}window.MIDIR_VERTRAG={earnTrainingPoints:()=>{}};}''',data)
  page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in ['icon-packed-data.js','icon-packed.js','mobile-movement.js','content-movement.js','content-gate2-arena.js','content-brontanas.js','content-rush.js','content-ddr.js']:
   src=(base/f).read_text()
   if f=='content-rush.js':src=src.replace('g.MIDIR_RUSH_UI={','g.__rush={run:()=>r,draw,hud,freeze:()=>cancelAnimationFrame(raf)};g.MIDIR_RUSH_UI={')
   if f=='content-ddr.js':src=src.replace('g.MIDIR_DDR_UI={','g.__ddr={run:()=>run,draw,hud,freeze:()=>cancelAnimationFrame(raf)};g.MIDIR_DDR_UI={')
   page.add_script_tag(content=src)
  page.evaluate("MIDIR_RUSH_UI.importState({config:{difficulty:'hs',party:2}});MIDIR_RUSH_UI.mount()")
  page.locator('[data-rush=start]').click();page.locator('#rush-canvas').wait_for();page.evaluate('__rush.freeze();MIDIR_BRONTANAS_ART.preload()');page.wait_for_timeout(1000)
  page.evaluate('''()=>{const r=__rush.run(),R=MIDIR_CONTENT_RUSH;R.setupPhase(r,0);Object.assign(r.player,{x:0,y:180});Object.assign(r.party[0],{x:35,y:180});Object.assign(r.boss,{x:100,y:180,pose:'rear',poseAt:r.elapsed-.5,airborne:false});R.castSupport(r,'pulse',r.player);R.castSupport(r,'echoes',r.player);R.castSupport(r,'blessing');__probe.length=0;__rush.draw()}''')
  probe=page.evaluate('__probe');assert any(x[0]=='fill' and isinstance(x[1],str) and x[1].startswith('rgba(0, 0, 0, 0.42') for x in probe),probe[-20:];assert ['stroke','#ffffff'] in probe;assert ['stroke','#70d7ac'] in probe;assert any(x[0]=='fillRect' and x[1]=='#70d7ac' for x in probe);assert any(x[0]=='stroke' and x[1].startswith('rgba(142, 207, 255') for x in probe);assert any(x[0]=='art' and 'rear' in x[1] for x in probe)
  if w==1200:page.screenshot(path='/tmp/ac417-hs.png')
  page.evaluate('''()=>{__rush.run().boss.airborne=true;__probe.length=0;__rush.draw()}''');assert not any(x[0]=='art' for x in page.evaluate('__probe'))
  page.evaluate('''()=>{const r=__rush.run();r.boss.airborne=false;r.boss.pose='stomp';r.boss.poseAt=r.elapsed;__probe.length=0;__rush.draw()}''');assert any(x[0]=='art' and 'stomp' in x[1] for x in page.evaluate('__probe'))
  page.evaluate("MIDIR_RUSH_UI.leave();document.querySelector('#app').innerHTML='<div id=ddr-root></div>';MIDIR_DDR_UI.importState({config:{party:4,layout:'standard'}});MIDIR_DDR_UI.mount()")
  page.locator('[data-ddr=start]').click();page.locator('#ddr-canvas').wait_for();page.evaluate('__ddr.freeze()');page.wait_for_timeout(200)
  page.evaluate('''()=>{const b=__ddr.run().boss;b.pose='rear';b.poseAt=__ddr.run().elapsed-.5;__probe.length=0;__ddr.draw()}''');assert any(x[0]=='art' and 'rear' in x[1] for x in page.evaluate('__probe'))
  page.evaluate('''()=>{__ddr.run().boss.airborne=true;__probe.length=0;__ddr.draw()}''');assert not any(x[0]=='art' for x in page.evaluate('__probe'))
  page.evaluate('''()=>{const r=__ddr.run();r.boss.airborne=false;r.boss.pose='run';r.boss.poseAt=r.elapsed;__probe.length=0;__ddr.draw()}''');assert any(x[0]=='art' and 'gallop' in x[1] for x in page.evaluate('__probe'))
  assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  print(f'PASS {w}x{h}: both G2 modules, real rear/landing/gallop art, invisible airborne boss, dark/white Pulse, green Echoes bar/indicator and blue Blessing sphere',flush=True);page.close()
 browser.close()
