"""Actual module execution via Chromium Blob scripts; document navigation is unavailable in this host."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; modules=root/'Companion Files'
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js' and e.get('type')!='application/x-midir-feature']
late={e['src']:(modules/e['src']).read_text() for e in soup.find_all('script') if e.get('type')=='application/x-midir-feature'}
assert len(late)>=4
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (390,320):
  pg=b.new_page(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36');pg.set_default_timeout(10000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(str(soup));pg.add_style_tag(content=(modules/'styles.css').read_text())
  pg.evaluate('''late=>{const base=document.createElement('base');base.href='https://midir.invalid/Companion%20Files/';document.head.prepend(base);const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:true,lightweightStartup:true},reports:[]})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});window.lazyReads=[];window.failFeature=false;const append=document.head.appendChild.bind(document.head);document.head.appendChild=el=>{const name=el.src&&decodeURIComponent(el.src.split('/').at(-1));if(late[name]){lazyReads.push(name);if(window.failFeature){setTimeout(()=>el.onerror(),0);return el;}const url=URL.createObjectURL(new Blob([late[name]],{type:'text/javascript'}));el.src=url;el.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});}return append(el);};}''',late)
  for script in scripts:pg.add_script_tag(content=(modules/script).read_text())
  pg.locator('#recording-library').wait_for();assert pg.evaluate('lazyReads.length===0');assert pg.evaluate('!window.MIDIR_THETA&&!window.MIDIR_AS_INVADERS&&!window.MIDIR_EV_DEFENSE&&!window.MIDIR_VERTRAG')
  pg.locator('nav [data-page="debuff"]').click();assert pg.evaluate('lazyReads.length===0')
  # Actual dynamic load with one injected failure; retries must not double-load successful modules.
  pg.evaluate('window.failFeature=true');pg.locator('nav [data-page="vault"]').click();pg.locator('#lazy-feature-retry').wait_for();assert pg.evaluate('lazyReads.length')==len(late);pg.evaluate('window.failFeature=false');pg.locator('#lazy-feature-retry').click();pg.locator('text=Achievement Book').first.wait_for();assert pg.evaluate('lazyReads.length')==2*len(late);assert pg.evaluate('!!window.MIDIR_THETA&&!!window.MIDIR_AS_INVADERS&&!!window.MIDIR_EV_DEFENSE&&!!window.MIDIR_VERTRAG');assert not errors,errors
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');print(f'PASS {width}px: actual deferred game scripts, independent Settings/Debuff, failed load retry, complete Vault',flush=True);pg.close()
 b.close()
