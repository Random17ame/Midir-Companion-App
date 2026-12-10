"""Chromium: import, cache rehydration, real route, locale and removal (mock storage)."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json, sys
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for el in list(soup.find_all(['script','link','base'])):el.decompose()
app=(root/'Companion Files/app.js').read_text()
needle='companionApplyAppearance();\nrender();\n\n})();'
assert needle in app
app=app.replace(needle,"""const testFiles=new Map();storeHtml=async(id,v)=>testFiles.set(id,v);readHtml=async id=>testFiles.get(id);removeHtml=async id=>testFiles.delete(id);
window.__burstTest={reload:async()=>{window.MIDIR_BURST_COMPARISON.cache.clear();await hydrateBurstRotationEvidence();render();}};
"""+needle)
assert len(sys.argv)==2, 'Supply private personal comparison HTML (not bundled)'
html=Path(sys.argv[1]).read_text(encoding='utf-8')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in (1200,390,320):
  page=b.new_page(viewport={'width':w,'height':850},has_touch=w<500,accept_downloads=True);page.set_default_timeout(6000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
  page.set_content(str(soup));page.add_style_tag(content=(root/'Companion Files/styles.css').read_text())
  page.evaluate("""()=>{const m=new Map([['midir-companion-01',JSON.stringify({characterName:'Rixi',arcana:'as',settings:{secretSauce:true},reports:[]})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(k){return m.get(k)||null},setItem(k,v){m.set(k,String(v))},removeItem(k){m.delete(k)},clear(){m.clear()}}})}""")
  for name in scripts:page.add_script_tag(content=app if name=='app.js' else (root/'Companion Files'/name).read_text())
  page.wait_for_selector('#vault-character-name')
  page.locator('#reports-picker').set_input_files({'name':'fixture.html','mimeType':'text/html','buffer':html.encode()});page.wait_for_selector('[data-act^="burst-open:"]')
  page.evaluate('window.__burstTest.reload()');page.wait_for_function("window.MIDIR_BURST_COMPARISON.cache.size===1")
  page.locator('[data-act^="burst-open:"]').first.click()
  page.wait_for_selector('#burst-duration')
  assert page.locator('#burst-duration option').count()==3
  for d in ('10','30','60'):
   page.locator('#burst-duration').select_option(d);assert page.locator('#burst-player option').count()==5
   page.locator('#burst-player').select_option('4');assert d+'s' in page.locator('.burst-summary').inner_text();assert '#5' in page.locator('#burst-player option:checked').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth+2')
  page.locator('[data-page="rotation"]').first.click()
  if not page.locator('[data-act="hub:highlights"]').count():
   print('route buttons',page.locator('[data-act]').evaluate_all('els=>els.map(e=>[e.dataset.act,e.textContent.trim().slice(0,50)]).slice(0,35)'),flush=True)
   for selector in ('[data-act="arcana:as"]','[data-act="hub:reference"]','[data-act="reference:as"]','[data-act="arcana-as"]'):
    if page.locator(selector).count():page.locator(selector).first.click()
    if page.locator('[data-act="hub:highlights"]').count():break
  page.locator('[data-act="hub:highlights"]').first.click()
  page.wait_for_selector('.rh-overview');assert page.locator('.rh-overview-score').count()==6
  scores=page.locator('.rh-overview-score strong').all_inner_texts();assert sum(x!='—' for x in scores[:3])==3;assert sum(x!='—' for x in scores[3:])==3
  page.locator('[data-act="rh-expand:best-60"]').click();assert 'Exported window · limited history (60s)' in page.locator('.rh-detail').inner_text()
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth+2')
  page.locator('[data-act="rh-collapse"]').click()
  for lang in ['ko','es','en']:
   page.locator('#companion-language').select_option(lang);assert page.locator('.rh-overview-score').count()==6
  page.locator('[data-page="vault"]').first.click();page.locator('[data-act^="burst-remove:"]').click();assert page.evaluate('window.MIDIR_BURST_COMPARISON.cache.size')==0
  assert not errors,errors
  print('PASS local browser',w,'import, mock storage rehydration, six panels, all durations eligible, EN/KO/ES, no horizontal page overflow, removal',flush=True)
  page.close()
 b.close()

