"""Actual main-app Crafter binding integration, stable F-row slots and keyboard dispatch."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files';soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js' and e.get('type')!='application/x-midir-feature']
late={e['src']:(base/e['src']).read_text() for e in soup.find_all('script') if e.get('type')=='application/x-midir-feature'}
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);pg=b.new_page(viewport={'width':1200,'height':800});pg.set_default_timeout(10000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text())
 pg.evaluate('''late=>{const base=document.createElement('base');base.href='https://example.invalid/Companion%20Files/';document.head.prepend(base);const m=new Map([['midir-companion-01',JSON.stringify({arcana:'as',reportStorage:'indexeddb-v2',settings:{secretSauce:false,lightweightStartup:true},reports:[]})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});const append=document.head.appendChild.bind(document.head);document.head.appendChild=el=>{const name=el.src&&decodeURIComponent(el.src.split('/').at(-1));if(late[name]){const url=URL.createObjectURL(new Blob([late[name]],{type:'text/javascript'}));el.src=url;el.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});}return append(el);};}''',late)
 for script in scripts:
  content=(base/script).read_text()
  if script=='app.js':
   marker='companionApplyAppearance();\nrender();\n\n})();';assert content.count(marker)==1
   content=content.replace(marker,'window.craftTest={craftProfile,craftMeta,render,craftInputSlot,craftTouchKeyEvent,session:()=>craftSession};'+marker)
  pg.add_script_tag(content=content)
 pg.locator('[data-setting="lightweightStartup"]').wait_for();pg.locator('nav [data-page="rotation"]').click();pg.locator('#rotation-lab-arcana').select_option('as');pg.locator('[data-act="hub:craft"]').click();pg.locator('#craft-key-bindings').wait_for()
 # Simulate a migrated preset using F1 as its stable slot identifier.
 pg.evaluate('''()=>{const profile=craftTest.craftProfile();profile.slots.F1=craftTest.craftMeta().skills[0].id;profile.sequence=['F1'];craftTest.render();}''')
 assert pg.locator('[data-craft-key="F1"] small').inner_text()=='—'
 pg.locator('#craft-key-bindings').click();pg.locator('#companion-hotkey-dialog select[data-slot="F1"]').select_option('j');pg.locator('#companion-hotkey-dialog').get_by_role('button',name='Apply',exact=True).click();pg.locator('#companion-hotkey-dialog').wait_for(state='detached')
 assert pg.locator('[data-craft-key="F1"] small').inner_text()=='J'
 assert pg.evaluate('craftTest.craftProfile().sequence[0]==="F1"&&craftTest.craftInputSlot({key:"J"})==="F1"&&craftTest.craftInputSlot({key:"F1"})===null&&craftTest.craftInputSlot(craftTest.craftTouchKeyEvent("F1"))==="F1"')
 pg.locator('#craft-begin').click();pg.keyboard.down('j');pg.wait_for_timeout(400);pg.keyboard.up('j');assert pg.evaluate('craftTest.session().actions.length>0'),pg.evaluate('craftTest.session().actions');pg.locator('#craft-finish').click()
 assert pg.evaluate('JSON.parse(localStorage.getItem("midir-companion-01")).crafterProfiles.as.keyBindings.F1==="j"')
 assert not errors,errors
 print('PASS actual Rotation Crafter: legacy F1 slot remains assigned, user-selected J dispatch, physical F1 disabled, touch slot preserved, persistence',flush=True);b.close()
