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
  page.set_content('<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><base href="https://arcana.invalid/Companion%20Files/"></head><body><main id="app"><div id="ddr-root"></div></main></body></html>')
  page.evaluate('''data=>{const storage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k),clear:()=>storage.clear()}});const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.__loadedArt=new Set();Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){let path=String(v);try{path=decodeURIComponent(new URL(path,document.baseURI).pathname).split('Companion Files/').at(-1)}catch{}if(data[path]){window.__loadedArt.add(path);v=data[path]}d.set.call(this,v)}});window.__points=0;window.MIDIR_VERTRAG={earnTrainingPoints:n=>window.__points+=n};}''',data)
  page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in ['icon-packed-data.js','icon-packed.js','mobile-movement.js','content-movement.js','content-gate2-arena.js','content-brontanas.js','content-ddr.js']:
   src=(base/f).read_text()
   if f=='content-ddr.js':src=src.replace('g.MIDIR_DDR_UI={','g.__ddr={run:()=>run,draw,hud,command,freeze:()=>cancelAnimationFrame(raf),finish:()=>{run.done=true;run.result="cleared";run.stats.dodged=20;missionFinish()}};g.MIDIR_DDR_UI={')
   page.add_script_tag(content=src)
  page.evaluate('MIDIR_DDR_UI.mount()');page.locator('[data-ddr="wizard:pick:primary:2"]').click();page.locator('[data-ddr="wizard:pick:layout:standard"]').click();page.locator('[data-ddr=start]').click();page.locator('#ddr-canvas').wait_for();page.evaluate('__ddr.freeze()')
  assert page.locator('[data-ddr=taunt]').is_visible();assert page.locator('[data-ddr=rescue]').is_visible();assert page.locator('#ddr-health').inner_text().startswith('HS');assert 'West moving' in page.locator('#ddr-status').inner_text();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
  # Actual click controls and simulation fixtures; user is the healer, no need to fake live fight timing.
  page.locator('[data-ddr=taunt]').click();assert page.evaluate('__ddr.run().player.tauntUsed');assert page.locator('[data-ddr=taunt]').is_disabled()
  page.locator('[data-ddr=pause]').click();assert page.locator('#ddr-paused').is_visible();page.locator('#ddr-paused').click();page.evaluate('__ddr.freeze()')
  page.evaluate('''()=>{let r=__ddr.run(),D=MIDIR_CONTENT_DDR,p=r.player,m=r.people.find(q=>q.id!==0);m.x=p.x-100;m.y=p.y;D.crystal(r,m,10);__ddr.hud();__ddr.draw()}''');assert page.locator('[data-ddr=rescue]').is_enabled();page.locator('[data-ddr=rescue]').click();assert page.evaluate('__ddr.run().people.find(q=>q.id!==0).crystalAt===null');assert page.locator('[data-ddr=rescue]').is_disabled()
  page.evaluate('''()=>{let r=__ddr.run(),D=MIDIR_CONTENT_DDR;r.deploy=3;r.boss.x=0;r.boss.y=0;r.people.forEach((p,i)=>{p.x=400+i*80;p.y=400;p.crystalAt=null});D.spit(r,'exhalation');__ddr.hud();__ddr.draw()}''')
  page.locator('[data-ddr=ready]').click();assert page.locator('[data-ddr=ready]').inner_text()=='Stop';page.locator('[data-ddr=ready]').click();assert page.locator('[data-ddr=ready]').inner_text()=='Push'
  # Render the actual art, active telegraph and persistent field. Keep a direct canvas render check.
  page.evaluate('''()=>{let r=__ddr.run(),D=MIDIR_CONTENT_DDR;r.elapsed+=2;r.spits.push({x:r.player.x+80,y:r.player.y-80,radius:33,spawn:r.elapsed,impact:r.elapsed+1.55,expires:r.elapsed+9.05,crystal:5});__ddr.draw()}''');page.wait_for_timeout(150);page.evaluate('__ddr.draw()');assert page.evaluate('__loadedArt.has("assets/brontanas/breath.png")&&__loadedArt.has("assets/gate2/floor.png")');assert page.evaluate('document.querySelector("#ddr-canvas").getContext("2d").getImageData(425,315,1,1).data[3]===255')
  # Touch/keyboard movement and camera are still present, active phase hides the ready/taunt controls appropriately.
  if w!=1200:assert page.locator('.midir-analog-pad').is_visible() and page.locator('.content-camera-pad').is_visible()
  else:page.keyboard.press('q');assert page.evaluate('__ddr.run().player.anchor.loaded')
  page.evaluate('''()=>{let r=__ddr.run();MIDIR_CONTENT_DDR.spawn(r);__ddr.hud();__ddr.draw()}''');assert not page.locator('[data-ddr=ready]').is_visible();assert page.locator('[data-ddr=taunt]').is_disabled();assert page.evaluate('__ddr.run().spits.length===1');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
  # Mission and persistence round-trip use actual module providers; reward sink is the in-memory fixture.
  page.evaluate('__ddr.finish()');assert 'Mission Clear' in page.locator('.bri-mission').inner_text();assert page.evaluate('__points===70');page.locator('[data-ddr=setup]').click();assert page.locator('.content-setup').is_visible();assert page.evaluate('MIDIR_DDR_UI.exportState().config.primary===2');page.evaluate('MIDIR_DDR_UI.importState(MIDIR_DDR_UI.exportState())');assert page.locator('[data-ddr="wizard:pick:layout:standard"]').get_attribute('aria-pressed')=='true'
  assert not errors,errors
  print(f'PASS {w}x{h}: real module/CSS/asset render, role and HP, Taunt, Rescue, Push/Stop, pause, transition, mission rewards and settings round-trip',flush=True);page.close()
 browser.close()
