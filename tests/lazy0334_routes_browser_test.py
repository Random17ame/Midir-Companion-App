"""Actual module execution via Chromium Blob scripts; document navigation is unavailable in this host."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; modules=root/'Companion Files'
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js' and e.get('type')!='application/x-midir-feature']
late={e['src']:(modules/e['src']).read_text() for e in soup.find_all('script') if e.get('type')=='application/x-midir-feature'}
assert len(late)==16
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (390,320,844):
  pg=b.new_page(viewport={'width':width,'height':390 if width==844 else 844},is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36');pg.set_default_timeout(10000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(str(soup));pg.add_style_tag(content=(modules/'styles.css').read_text())
  pg.evaluate('''late=>{const base=document.createElement('base');base.href='https://midir.invalid/Companion%20Files/';document.head.prepend(base);const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:false,lightweightStartup:true},reports:[]})],['midir-companion-ek-pig-v1',JSON.stringify({completed:12,best:80})],['midir-companion-bb-bandit-v1',JSON.stringify({bestStreak:8,totalDucatsEarned:123})],['midir-mp-rhythm-v1',JSON.stringify({records:{completed:9}})],['midir-frame-bowling-v1',JSON.stringify({as:{strikes:7}})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});window.lazyReads=[];window.failFeature=false;const append=document.head.appendChild.bind(document.head);document.head.appendChild=el=>{const name=el.src&&decodeURIComponent(el.src.split('/').at(-1));if(late[name]){lazyReads.push(name);if(window.failFeature){setTimeout(()=>el.onerror(),0);return el;}const url=URL.createObjectURL(new Blob([late[name]],{type:'text/javascript'}));el.src=url;el.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});}return append(el);};}''',late)
  for script in scripts:pg.add_script_tag(content=(modules/script).read_text())
  pg.locator('[data-setting="lightweightStartup"]').wait_for();assert pg.locator('[data-setting="lightweightStartup"]').is_checked();assert pg.locator('#recording-library').count()==0;assert pg.evaluate('lazyReads.length===0')
  assert pg.evaluate('!window.MIDIR_PIG&&!window.MIDIR_BB&&!window.MIDIR_MP_RHYTHM&&!window.MIDIR_FRAMES&&!window.MIDIR_HS_LITANY')
  def overview(route,selector):
   pg.locator('#overview-toggle').click();pg.locator(f'[data-overview-route="{route}"]').click();pg.locator(selector).first.wait_for();assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),route
  overview('ek:pig','#ek-pig-canvas');assert pg.evaluate('MIDIR_PIG.exportState().completed===12');assert set(pg.evaluate('lazyReads'))=={'reforge-simulator.js','erg-simulator.js','herb-collection.js','special-upgrade.js','ek-pig-pursuit.js'}
  overview('bb:bb-bandit','h2:has-text("Bandit Hunt")');assert pg.evaluate('MIDIR_BB.exportState().bestStreak===8');assert set(pg.evaluate('lazyReads'))=={'reforge-simulator.js','erg-simulator.js','herb-collection.js','special-upgrade.js','ek-pig-pursuit.js','bb-bandit-flip.js','as-chicken-invaders.js'}
  overview('mp:rhythm','h2:has-text("Cutting Chorus")');assert pg.evaluate('MIDIR_MP_RHYTHM.exportState().records.completed===9')
  overview('as:position','h2:has-text("Positioning Lab")');assert pg.evaluate('MIDIR_FRAMES.exportState().as.strikes===7')
  overview('hs:music-lie','[data-act="hub:home"]');pg.locator('[data-act="hub:home"]').click();pg.locator('[data-act="hub:litany"]').click();pg.locator('#hsl').wait_for();assert pg.evaluate('document.__midirLitanyBound===true');assert pg.evaluate('MIDIR_HS_LITANY!==undefined')
  # Return to the Vault and exercise the all-feature progress gate.
  pg.locator('nav [data-page="vault"]').click();pg.locator('[data-act="achievement-book-open"]').wait_for();assert pg.evaluate('lazyReads.length')==len(late);assert pg.evaluate('new Set(lazyReads).size')==len(late);assert not errors,errors
  print(f'PASS {width}px: ordinary lightweight startup, all five new routes, seeded progress, Litany binding, complete Vault, no duplicate loads',flush=True);pg.close()
 b.close()
