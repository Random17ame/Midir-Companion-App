"""Injected Chromium app with storage fault injection (not native-origin IndexedDB)."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];base=root/'Companion Files'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser');scripts=[x['src'] for x in soup.find_all('script') if x.get('src') and x['src']!='pwa.js']
for x in list(soup.find_all(['script','link','base'])):x.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for width,height in [(1200,850),(390,844)]:
  page=b.new_page(viewport={'width':width,'height':height},is_mobile=width<500,has_touch=width<500);page.set_default_timeout(12000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(str(soup));page.add_style_tag(content=(base/'styles.css').read_text())
  page.evaluate('''()=>{const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:true,lightweightStartup:true},reports:[]})]]);window.testStorage=m;window.fault='security';Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>{if(window.fault==='quota'&&k.startsWith('midir-storage-probe-'))throw new DOMException('Simulated quota','QuotaExceededError');m.set(k,String(v));},removeItem:k=>m.delete(k)}});Object.defineProperty(window,'indexedDB',{configurable:true,value:{open(){throw new DOMException('Simulated browser policy','SecurityError')}}});}''')
  for name in scripts:
   source=(base/name).read_text()
   # Expose the actual import dispatcher, avoiding OS file-dialog mechanics.
   if name=='app.js':source=source.replace('filesSelected=filesSelectedVault;\nconst actionBeforeBurst','window.__diagnosticImport=filesSelectedVault;filesSelected=filesSelectedVault;\nconst actionBeforeBurst')
   page.add_script_tag(content=source)
  page.locator('[data-act="storage-diagnostic"]').wait_for();page.wait_for_timeout(250)
  page.locator('[data-act="storage-diagnostic"]').click();page.wait_for_function("document.querySelector('#storage-diagnostic').textContent.includes('SecurityError')")
  assert 'restricted' in page.locator('#storage-diagnostic').inner_text();assert page.evaluate("[...testStorage.keys()].every(k=>!k.startsWith('midir-storage-probe-'))")
  page.evaluate("window.fault='quota'");page.locator('[data-act="storage-diagnostic"]').click();page.wait_for_function("document.querySelector('#storage-diagnostic').textContent.includes('QuotaExceededError')")
  assert 'quota exceeded' in page.locator('#storage-diagnostic').inner_text()
  page.locator('nav [data-page="vault"]').click();page.locator('#bundle-import-status').wait_for(state='attached')
  result=page.evaluate("async()=>await __diagnosticImport([new File(['unreadable'],'one.html'),new File(['unreadable'],'two.html')])")
  assert result['imported']==0 and result['rejected']==0 and len(result['errors'])==1,result
  assert 'No files processed' in page.locator('#bundle-import-status').inner_text();assert 'QuotaExceededError' in page.locator('#bundle-import-status').inner_text()
  assert not errors,errors
  print(f'PASS {width}x{height}: Settings security/quota diagnosis, probe cleanup, preflight batch rejection once, zero files processed',flush=True);page.close()
 b.close()
