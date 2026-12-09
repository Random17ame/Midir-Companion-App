"""Injected Chromium migration UI; file size and origins simulated, no native OPFS claim."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'Companion Files'
code='(function(location,history){'+(root/'pwa.js').read_text()+'})(window.testLocation,{replaceState(){}});'
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w in (1200,390):
  pg=b.new_page(viewport={'width':w,'height':850});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content('<button id="midir-desktop-install">Install Companion</button>');pg.add_style_tag(content=(root/'styles.css').read_text())
  pg.evaluate('''()=>{window.ARCANA_HOST_URL='https://arcana.example.invalid/';window.testLocation={protocol:'file:',origin:'null',pathname:'/Midir Companion.html',hash:'',search:''};const saved=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,String(v)),removeItem:k=>saved.delete(k)}});window.large=true;window.releases=0;window.opens=0;window.open=()=>{opens++;return {postMessage(){}}};window.MIDIR_DESKTOP_PROFILE={prepare:async()=>{const x=new Blob(['fixture']);if(large)Object.defineProperty(x,'size',{value:385*1048576});return x;},releaseMigration:()=>{releases++}};}''')
  pg.add_script_tag(content=(root/'i18n.js').read_text());pg.add_script_tag(content=code)
  pg.locator('#midir-desktop-install').click();dlg=pg.locator('#midir-desktop-migration');dlg.locator('[data-prepare]').click();pg.wait_for_selector('[data-download]:not([hidden])')
  pg.evaluate("document.querySelector('[data-download]').dispatchEvent(new MouseEvent('click',{cancelable:true}))")
  assert dlg.locator('[data-transfer]').is_disabled();assert 'restore the downloaded ZIP manually' in dlg.locator('[data-status]').inner_text();assert pg.evaluate('opens')==0
  for lang,word in [('ko','대용량 백업'),('es','Copia grande'),('en','Large backup')]:
   pg.evaluate('(x)=>MIDIR_I18N.set(x)',lang);assert word in dlg.locator('[data-status]').inner_text()
  dlg.locator('[data-close]').click();pg.wait_for_function('releases>=2');pg.evaluate('large=false');pg.locator('#midir-desktop-install').click();dlg.locator('[data-prepare]').click();pg.wait_for_selector('[data-download]:not([hidden])');pg.evaluate("document.querySelector('[data-download]').dispatchEvent(new MouseEvent('click',{cancelable:true}))");assert dlg.locator('[data-transfer]').is_enabled();dlg.locator('[data-close]').click();assert not errors,errors;print(f'PASS {w}px migration size guard, EN/KO/ES status, normal handoff availability and temp release',flush=True);pg.close()
 b.close()
