"""SG player-facing copy, help disclosures and localized labels."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e.get('src') for e in soup.select('script[src]')]
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1200,850),(390,844),(320,568)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=w<600)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup),wait_until='load')
  page.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]||null,get length(){return m.size}}})}''')
  for css in ['styles.css','theta-rhythm.css','vertrag-survival.css']:page.add_style_tag(content=(root/'Companion Files'/css).read_text())
  for src in scripts:
   code=(root/'Companion Files'/src).read_text()
   if src=='app.js':
    needle='companionApplyAppearance();\nrender();\n\n})();';assert needle in code
    code=code.replace(needle,"window.__sgTest=expression=>eval(expression);\n"+needle)
   page.add_script_tag(content=code)
  page.locator('nav button[data-page="rotation"]').click();page.locator('#rotation-lab-arcana').select_option('sg');page.locator('[data-act="hub:oath"]').click()
  if page.locator('[data-act="sg-stats-later"]').count():page.locator('[data-act="sg-stats-later"]').click()
  run=lambda js:page.evaluate("x=>__sgTest(x)",js)
  cap=page.locator('.sg-calculator details').filter(has_text='Stat cap assumptions')
  assert cap.count()==1 and cap.get_attribute('open') is None
  cap.locator('summary').click();assert '2,450 soft / 2,750 hard' in cap.inner_text()
  cap.locator('summary').click()
  page.locator('[data-act="sg-stats-edit"]').click()
  assert 'character-sheet value' in page.locator('.sg-wizard').inner_text()
  assert 'cap threshold' not in page.locator('.sg-wizard').inner_text()
  page.locator('[data-act="sg-stats-later"]').click()
  page.locator('[data-act="sg-bonus-edit:bags"]').click()
  assert 'Enter the stat increase.' in page.locator('.sg-edit-dialog').inner_text()
  page.locator('[data-act="sg-bonus-close"]').click()
  page.locator('[data-act="sg-gear-edit:melody"]').click()
  assert 'Using Music Buff Calculator values.' in page.locator('.sg-boost-dialog').inner_text()
  page.locator('[data-act="sg-gear-close"]').last.click()
  page.locator('[data-act="sg-gear-edit:echo"]').click()
  assert 'Equip up to 3 colors.' in page.locator('#sg-echo-form').inner_text()
  assert 'Confirm player stats first.' in page.locator('#sg-echo-preview').inner_text()
  page.locator('[data-act="sg-gear-close"]').last.click()
  for lang,expected in [('ko','능력치 상한 가정'),('es','Supuestos de límites de atributos')]:
   page.evaluate('lang=>MIDIR_I18N.set(lang)',lang);run('render()')
   assert page.locator('.sg-calculator details summary').inner_text()==expected
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  page.evaluate('()=>MIDIR_I18N.set("en")');run('render()')
  page.locator('[data-act="sg-page:quick"]').click()
  assert '30 seconds without dealing or taking damage' in page.locator('.sg-emergency-note').inner_text()
  page.locator('[data-act="sg-page:checklist"]').click()
  assert page.locator('[data-act="sg-check-mode:quick"]').inner_text()=='Emergency Oath'
  assert 'Drag to reorder. Check off each step.' in page.locator('.sg-visual-checklist').inner_text()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  assert not errors,errors
  print('PASS SG copy, expandable assumptions, dialogs, translations and layout',w,flush=True)
  page.close()
 browser.close()
