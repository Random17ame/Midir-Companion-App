from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]/'Companion Files'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(844,390)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=w!=1200,is_mobile=w==390);page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<meta name="viewport" content="width=device-width,initial-scale=1"><main id="app"><div id="gate3-root"></div></main>')
  page.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v))}});}''')
  page.add_style_tag(content=(base/'styles.css').read_text()+'\n'+(base/'vertrag-survival.css').read_text())
  for f in ['icon-packed-data.js','icon-packed.js','mobile-movement.js','content-movement.js','content-gate2-arena.js','content-gate3.js']:
   src=(base/f).read_text()
   if f=='content-gate3.js':
    import base64
    uri='data:image/svg+xml;base64,'+base64.b64encode((base/'assets/gate3/midir-idle.svg').read_bytes()).decode()
    src=src.replace("new URL('assets/gate3/midir-idle.svg',document.currentScript?.src||document.baseURI).href",repr(uri));src=src.replace('g.MIDIR_GATE3_UI={','g.__g3={run:()=>run,draw,hud,freeze:()=>cancelAnimationFrame(raf)};g.MIDIR_GATE3_UI={')
   page.add_script_tag(content=src)
  page.evaluate('MIDIR_GATE3_UI.mount()');page.locator('[data-g3-config=halos]').select_option('5');page.locator('[data-g3-config=mode]').select_option('hard');assert page.locator('[data-g3-config=survivalRule]').is_visible();page.locator('[data-gate3=start]').click();page.locator('#g3-canvas').wait_for();page.evaluate('()=>{__g3.freeze();const r=__g3.run();r.next=Infinity;r.idleJet=r.idleMinor=true;r.attack=r.jet=r.minor=null;r.fx=[];Object.assign(r.boss,{x:0,y:0});MIDIR_GATE3.startMinor(r,r.player);__g3.draw();__g3.hud()}')
  page.evaluate('()=>{__g3.run().player.hp=1;__g3.hud()}');page.keyboard.press('h');assert page.locator('#g3-hp').inner_text()=='HP 100%';assert page.locator('[data-gate3=potion]').is_disabled();page.keyboard.press('f');assert page.evaluate('__g3.run().player.defense');page.evaluate('()=>{const r=__g3.run();r.elapsed=r.minor.hit-MIDIR_GATE3.T.step;MIDIR_GATE3.step(r);__g3.draw();__g3.hud()}');assert page.locator('#g3-bonus').inner_text()=='Bonus 5';assert page.locator('#g3-hp').inner_text()=='HP 100%';page.locator('[data-gate3=defense]').click(button='right');page.keyboard.press('1');assert page.evaluate('MIDIR_GATE3_UI.exportState().keys.defense==="1"');page.evaluate('()=>{const r=__g3.run();const j=MIDIR_GATE3.startJet(r,r.player);r.elapsed=j.end-MIDIR_GATE3.T.step;MIDIR_GATE3.step(r);__g3.draw();Object.assign(r.boss,{x:0,y:0});MIDIR_GATE3.startLaser(r);__g3.draw()}')
  assert page.evaluate('''()=>{const d=document.querySelector('#g3-canvas').getContext('2d').getImageData(0,0,850,540).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+1]>d[i]+30&&d[i+1]>d[i+2]+20)n++;return n>20}''')
  page.keyboard.press('e');assert page.evaluate('__g3.run().attack.taunted');page.evaluate('''()=>{const r=__g3.run();r.elapsed=r.attack.lock;MIDIR_GATE3.step(r);__g3.draw();}''');assert page.evaluate('__g3.run().attack.beams.every(b=>b.target===0)');assert page.evaluate('''()=>{const d=document.querySelector('#g3-canvas').getContext('2d').getImageData(0,0,850,540).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>180&&d[i]>d[i+1]+60&&d[i]>d[i+2]+60)n++;return n>20}''')
  page.locator('[data-gate3=anchor]').click();assert page.evaluate('__g3.run().player.anchor.loaded');page.locator('#g3-canvas').click(position={'x':20,'y':20});assert page.evaluate('!!__g3.run().player.anchor.flight');page.locator('[data-gate3=pause]').click();assert page.evaluate('__g3.run().paused');page.locator('[data-gate3=resume-overlay]').click();assert not page.evaluate('__g3.run().paused')
  page.locator('[data-gate3=taunt]').click(button='right');page.keyboard.press('Tab');assert page.evaluate('MIDIR_GATE3_UI.exportState().keys.taunt==="tab"');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2');assert not errors,errors
  page.locator('[data-gate3=quit]').click();assert page.locator('[data-gate3=start]').is_visible();print(f'PASS {w}x{h}: Defense score/rebind, jet, green/red rendering, immediate TT, five locked beams, Anchor, pause, Tab rebind, layout and return',flush=True);page.close()
 browser.close()
