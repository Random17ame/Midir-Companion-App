"""Isolated Chromium module/real CSS/packed art, with an in-memory storage fixture.
No native navigation, service worker, physical phone or live-game calibration claims."""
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
  page.evaluate('''data=>{const storage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k),clear:()=>storage.clear()}});const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.__loadedArt=new Set();Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){let path=String(v);try{path=decodeURIComponent(new URL(path,document.baseURI).pathname).split('Companion Files/').at(-1)}catch{}if(data[path]){window.__loadedArt.add(path);v=data[path]}d.set.call(this,v)}});window.__points=0;window.MIDIR_VERTRAG={earnTrainingPoints:n=>window.__points+=n};}''',data)
  page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in ['icon-packed-data.js','icon-packed.js','mobile-movement.js','content-movement.js','content-gate2-arena.js','content-brontanas.js','content-rush.js']:
   src=(base/f).read_text()
   if f=='content-rush.js':src=src.replace('g.MIDIR_RUSH_UI={','g.__rush={run:()=>r,draw,hud,freeze:()=>cancelAnimationFrame(raf)};g.MIDIR_RUSH_UI={')
   page.add_script_tag(content=src)
  page.evaluate("MIDIR_RUSH_UI.importState({config:{difficulty:'hs',party:2}});MIDIR_RUSH_UI.mount()")
  page.locator('[data-rush=start]').click();page.locator('#rush-canvas').wait_for();page.evaluate('__rush.freeze()')
  assert page.locator('[data-rush=rescue]').is_visible();assert page.locator('[data-rush=rescue]').is_disabled();assert page.locator('#rush-health').inner_text().startswith('Your HP')
  page.evaluate("""()=>{const r=__rush.run(),R=MIDIR_CONTENT_RUSH;R.setupPhase(r,1);const npc=r.party[0];Object.assign(npc,{x:r.player.x+80,y:r.player.y});R.crystallize(r,npc);__rush.hud();__rush.draw()}""")
  assert page.locator('[data-rush=rescue]').is_enabled();page.locator('[data-rush=rescue]').click();assert page.evaluate('!__rush.run().party[0].crystallized');assert page.locator('[data-rush=rescue]').is_disabled()
  page.evaluate("""()=>{const r=__rush.run(),R=MIDIR_CONTENT_RUSH;R.crystallize(r,r.player);R.step(r,1);__rush.hud();__rush.draw()}""")
  assert 'Crystallized' in page.locator('#rush-health').inner_text();assert '80%' in page.locator('#rush-health').inner_text();assert page.locator('[data-rush=anchor]').is_disabled();assert page.locator('[data-rush=final]').is_disabled();assert page.locator('[data-rush=echoes]').is_disabled()
  page.keyboard.press('q');assert not page.evaluate('__rush.run().anchor.loaded');page.locator('#rush-canvas').click(position={'x':40,'y':40});assert page.evaluate('__rush.run().clickTarget===null')
  page.locator('[data-rush=pause]').click();assert page.locator('#rush-paused').is_visible();page.locator('#rush-paused').click();page.evaluate('__rush.freeze()')
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2');assert page.evaluate('__loadedArt.has("assets/gate2/floor.png")')
  if w!=1200:assert page.locator('.midir-analog-pad').is_visible() and page.locator('.content-camera-pad').is_visible()
  assert not errors,errors
  print(f'PASS {w}x{h}: HS rescue, health/status, skill and pointer lockout, pause, controls and no horizontal overflow',flush=True);page.close()
 browser.close()
