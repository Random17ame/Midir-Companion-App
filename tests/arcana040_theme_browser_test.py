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
 for width in (320,390,844,1200):
  import sys
  if len(sys.argv)>1 and width!=int(sys.argv[1]):continue
  pg=b.new_page(viewport={'width':width,'height':390 if width==844 else 844},is_mobile=width<1000,has_touch=width<1000,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36' if width<1000 else None);pg.set_default_timeout(5000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(str(soup));pg.add_style_tag(content=(modules/'styles.css').read_text());pg.add_style_tag(content=(modules/'theta-rhythm.css').read_text());pg.add_style_tag(content=(modules/'vertrag-survival.css').read_text())
  pg.evaluate('''late=>{const base=document.createElement('base');base.href='https://midir.invalid/Companion%20Files/';document.head.prepend(base);const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:false,lightweightStartup:true},reports:[]})],['midir-companion-ek-pig-v1',JSON.stringify({completed:12,best:80})],['midir-companion-bb-bandit-v1',JSON.stringify({bestStreak:8,totalDucatsEarned:123})],['midir-mp-rhythm-v1',JSON.stringify({records:{completed:9}})],['midir-frame-bowling-v1',JSON.stringify({as:{strikes:7}})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});window.lazyReads=[];window.failFeature=false;const append=document.head.appendChild.bind(document.head);document.head.appendChild=el=>{const name=el.src&&decodeURIComponent(el.src.split('/').at(-1));if(late[name]){lazyReads.push(name);if(window.failFeature){setTimeout(()=>el.onerror(),0);return el;}const url=URL.createObjectURL(new Blob([late[name]],{type:'text/javascript'}));el.src=url;el.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});}return append(el);};}''',late)
  for script in scripts:
   code=(modules/script).read_text()
   if script=='app.js':
    needle='companionApplyAppearance();\nrender();\n\n})();';assert needle in code
    code=code.replace(needle,"window.qualityState=()=>({music:!!musicBuffSession,craft:!!craftSession,playing:deliveryPlaying(),page:state.page,arcana:state.arcana,view:rotationView});\n"+needle)
   pg.add_script_tag(content=code)
  pg.locator('[data-setting="lightweightStartup"]').wait_for();assert pg.locator('[data-setting="lightweightStartup"]').is_checked();assert pg.locator('#recording-library').count()==0;assert pg.evaluate('lazyReads.length===0')
  assert pg.evaluate('!window.MIDIR_PIG&&!window.MIDIR_BB&&!window.MIDIR_MP_RHYTHM&&!window.MIDIR_FRAMES&&!window.MIDIR_HS_LITANY')
  def check(route):
   for lang in ('en','ko','es'):
    pg.locator('#companion-language').select_option(lang)
    facts=pg.evaluate("""()=>({width:document.documentElement.scrollWidth,inner:innerWidth,over:[...document.querySelectorAll('#app *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+3&&!e.closest('[hidden]')}).slice(0,5).map(e=>[e.tagName,e.id,e.className?.baseVal??e.className,Math.round(e.getBoundingClientRect().right)])})""")
    assert facts['width']<=facts['inner']+2,(width,route,lang,facts)
    assert not errors,(width,route,lang,errors)
   pg.locator('#companion-language').select_option('en');print('ROUTE',width,route,flush=True)
  # Use the real settings change handler, persistence, and visible route changes.
  assert 'Arcana Companion' in pg.title() and pg.locator('header h1').inner_text()=='Arcana Companion'
  assert pg.locator('[data-setting="backgroundTheme"]').count()==14
  accent=pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")
  backgrounds=set();buttons=set()
  for name in ('charcoal','ocean','forest','amethyst','ember','midnight','ink','slate','plum','moss','wine','sand','dusk','aubergine'):
   pg.locator(f'[data-setting="backgroundTheme"][value="{name}"]').check()
   assert pg.evaluate("document.documentElement.dataset.companionBackground")==name
   assert pg.evaluate("JSON.parse(localStorage.getItem('midir-companion-01')).settings.backgroundTheme")==name
   assert pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")==accent
   backgrounds.add(pg.evaluate("getComputedStyle(document.body).backgroundImage"));buttons.add(pg.evaluate("getComputedStyle(document.querySelector('#overview-toggle')).backgroundColor"))
  assert len(backgrounds)==14 and len(buttons)==14
  check('settings-themes');pg.locator('[data-setting="backgroundTheme"][value="amethyst"]').check()
  pg.locator('[data-setting="accentColor"][value="rose"]').check();assert pg.evaluate("document.documentElement.dataset.companionBackground")== 'amethyst'
  pg.locator('nav [data-page="debuff"]').click();check('debuff-theme');assert pg.evaluate("document.documentElement.dataset.companionBackground")== 'amethyst'
  pg.locator('nav [data-page="vault"]').click();check('vault-theme');assert pg.locator('[data-act="archive-select-all"]').count()==0
  pg.locator('#overview-toggle').click();pg.locator('[data-overview-page="settings"]').click()
  pg.locator('#companion-secret-sauce').check();assert 'Midir Companion' in pg.title();pg.locator('#companion-secret-sauce').uncheck();assert 'Arcana Companion' in pg.title();assert pg.evaluate("document.documentElement.dataset.companionBackground")== 'amethyst'
  print('PASS actual settings/branding, all palettes, independent accent, persisted preference, three languages and shared routes',width,flush=True);pg.close()
 b.close()
