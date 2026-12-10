"""Injected Chromium, deferred Blob script transport and storage double; no native device claim."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js' and e.get('type')!='application/x-midir-feature']
late={e['src']:(base/e['src']).read_text() for e in soup.find_all('script') if e.get('type')=='application/x-midir-feature'}
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (390,1200):
  pg=b.new_page(viewport={'width':width,'height':844});pg.set_default_timeout(15000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text())
  pg.evaluate('''late=>{const base=document.createElement('base');base.href='https://example.invalid/Companion%20Files/';document.head.prepend(base);const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:false,lightweightStartup:true},reports:[]})]]);window.profileWrites=0;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>{if(k==='midir-companion-01')profileWrites++;m.set(k,String(v));},removeItem:k=>m.delete(k)}});window.lazyReads=[];const append=document.head.appendChild.bind(document.head);document.head.appendChild=el=>{const name=el.src&&decodeURIComponent(el.src.split('/').at(-1));if(late[name]){lazyReads.push(name);const url=URL.createObjectURL(new Blob([late[name]],{type:'text/javascript'}));el.src=url;el.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});}return append(el);};}''',late)
  for script in scripts:
   pg.add_script_tag(content=(base/script).read_text())
  pg.locator('[data-setting="lightweightStartup"]').wait_for();pg.locator('nav [data-page="vault"]').click();pg.locator('.achievement-book-launch').wait_for();pg.wait_for_timeout(1200)
  assert pg.evaluate('lazyReads.length')==0, pg.evaluate('lazyReads')
  pg.evaluate('profileWrites=0')
  for _ in range(3):
   pg.locator('nav [data-page="debuff"]').click();pg.locator('nav [data-page="vault"]').click();pg.locator('.achievement-book-launch').wait_for()
  pg.wait_for_timeout(1000);assert pg.evaluate('profileWrites')==0,pg.evaluate('profileWrites');assert pg.evaluate('lazyReads.length')==0
  assert not errors,errors
  print(f'PASS {width}px: empty Vault zero deferred module loads; three warm navigation cycles zero full-profile writes');pg.close()
 b.close()
