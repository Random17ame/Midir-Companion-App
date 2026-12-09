"""Chromium DOM, production backup and restore, simulated origins, opener, install, IndexedDB.
Direct file:// navigation is blocked in the test runner; no native OS installation claim.
"""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json, zipfile
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
app=(root/'Companion Files/app.js').read_text()
needle='const reportStorageReady=reportStorageInitialize().then(hydrateBurstRotationEvidence).finally(()=>render());';assert needle in app
app=app.replace(needle,'''const __stores={details:new Map(),reports:new Map(),cold:new Map()};
openVaultDb=async()=>({close(){},transaction(names,mode){const tx={oncomplete:null,onerror:null,onabort:null,objectStore(name){const map=__stores[name];return {put(v,k){map.set(k,structuredClone(v))},delete(k){map.delete(k)},get(k){const req={result:map.get(k)};queueMicrotask(()=>req.onsuccess?.());return req},count(){const req={result:map.size};queueMicrotask(()=>req.onsuccess?.());return req}}}};setTimeout(()=>tx.oncomplete?.(),0);return tx}});
'''+needle)
app=app.replace("prepare:()=>location.protocol==='file:'", "prepare:()=>window.__migrationLocation.protocol==='file:'").replace("prepareHosted:()=>location.protocol!=='file:'","prepareHosted:()=>window.__migrationLocation.protocol!=='file:'")
needle='companionApplyAppearance();\nrender();\n\n})();';assert needle in app
app=app.replace(needle,'window.__migrationAudit={ready:reportStorageReady,state:()=>state,save,render,backup:vaultFullBackup};\n'+needle)
pwa='(function(location,history){'+(root/'Companion Files/pwa.js').read_text()+'})(window.__migrationLocation,{replaceState(){}});'
origin='https://arcana.example.invalid';path='/';nonce='1'*32
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 def setup(protocol='file:',mobile=False,installed=False,hash='',width=1200,full=True,android=False,ipad=False,ios_chrome=False):
  page=b.new_page(viewport={'width':width,'height':800},accept_downloads=True,has_touch=mobile,user_agent='Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/140.0.0.0' if android else 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Version/18.0 Safari/605.1.15' if ipad else 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) CriOS/140.0.0.0' if ios_chrome else 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' if mobile else 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0');page.set_default_timeout(8000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
  page.set_content(str(soup));page.add_style_tag(content=(root/'Companion Files/styles.css').read_text())
  page.evaluate('''({protocol,origin,path,hash,installed})=>{window.__migrationLocation={protocol,origin:protocol==='file:'?'null':origin,pathname:path,search:'',hash};const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]||null,get length(){return m.size}}});const mm=window.matchMedia;window.matchMedia=q=>q.startsWith('(display-mode:')?{matches:installed&&q.includes('standalone')}:mm(q);window.__messages=[];window.__peer={postMessage:(msg,target)=>__messages.push({msg,target})};window.open=(url,...args)=>{window.__opened=url;return __peer};Object.defineProperty(window,'opener',{configurable:true,value:__peer});Object.defineProperty(window,'isSecureContext',{configurable:true,value:true});Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{register:async()=>({})}});window.__emit=(data,origin,source=__peer)=>{const ev=new Event('message');Object.defineProperties(ev,{data:{value:data},origin:{value:origin},source:{value:source}});window.dispatchEvent(ev)};}''',dict(protocol=protocol,origin=origin,path=path,hash=hash,installed=installed))
  if ipad:page.evaluate("Object.defineProperty(navigator,'maxTouchPoints',{configurable:true,value:5})")
  if full:
   for name in scripts:page.add_script_tag(content=app if name=='app.js' else (root/'Companion Files'/name).read_text())
   page.evaluate('()=>__migrationAudit.ready')
  page.evaluate("window.ARCANA_HOST_URL='https://arcana.example.invalid/'");page.add_script_tag(content=pwa);return page,errors
 pg,errors=setup();assert pg.locator('#midir-desktop-install').is_visible()
 pg.evaluate('()=>{const s=__migrationAudit.state();s.characterName="Migration fixture";s.settings.secretSauce=false;s.marks=[{text:"Keep me",date:1}];MIDIR_HERBS.addHerbs("base",12);__migrationAudit.save();__migrationAudit.render()}')
 assert pg.evaluate('async()=>await __migrationAudit.backup("transfer")==null')
 pg.locator('#midir-desktop-install').click();dlg=pg.locator('#midir-desktop-migration');assert dlg.is_visible()
 dlg.locator('[data-prepare]').click();pg.wait_for_selector('[data-download]:not([hidden])');assert dlg.locator('[data-transfer]').is_disabled()
 with pg.expect_download() as d:dlg.locator('[data-download]').click()
 backup=d.value.path()
 with zipfile.ZipFile(backup) as z:
  manifest=json.loads(z.read('profile.json'));assert z.testzip() is None;assert manifest['mode']=='transfer' and manifest['data']['characterName']=='Migration fixture';assert manifest['data']['settings']['secretSauce']==False
 dlg.locator('[data-transfer]').click();url=pg.evaluate('window.__opened');assert url.startswith(origin+path+'#desktop-migration=');token=url.split('=')[-1];assert len(token)==32
 pg.evaluate('''({token,origin})=>{const m={type:'midir-desktop-migration-v1',token,step:'ready'};__emit(m,'https://wrong.example');__emit({...m,token:'x'},origin);__emit(m,origin,{});if(__messages.length)throw Error('Invalid handshake accepted');__emit(m,origin);__emit(m,origin);if(__messages.length!==1||__messages[0].target!==origin||!(__messages[0].msg.blob instanceof Blob))throw Error('Wrong destination or repeated send')}''',dict(token=token,origin=origin))
 assert pg.evaluate('__migrationAudit.state().characterName')=='Migration fixture'
 assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 for lang,label in [('ko','컴패니언 설치'),('es','Instalar Companion'),('en','Install Companion')]:
  pg.evaluate('(l)=>MIDIR_I18N.set(l)',lang);assert label in dlg.locator('h2').inner_text()
 assert not errors,errors
 dst,errs=setup('https:',hash='#desktop-migration='+nonce);hd=dst.locator('#midir-desktop-migration');assert hd.is_visible() and dst.locator('#midir-desktop-install').is_visible();assert hd.locator('[data-restore]').is_disabled()
 assert dst.evaluate('__messages[0].msg.step')=='ready'
 dst.evaluate('''nonce=>{const m={type:'midir-desktop-migration-v1',token:nonce,step:'backup',blob:new Blob(['bad'])};__emit(m,'https://evil.example');__emit({...m,token:'bad'},'null');__emit(m,'null',{})}''',nonce);assert hd.locator('[data-restore]').is_disabled()
 hd.locator('#desktop-backup-picker').set_input_files({'name':'Companion-Transfer-Backup.zip','mimeType':'application/zip','buffer':Path(backup).read_bytes()});dst.wait_for_function("document.querySelector('#midir-desktop-migration [data-status]').textContent.includes('Profile restored.')")
 assert dst.evaluate('__migrationAudit.state().characterName')=='Migration fixture';assert dst.evaluate('__migrationAudit.state().marks[0].text')=='Keep me';assert dst.evaluate('__migrationAudit.state().settings.secretSauce')==False
 # Replay genuine downloaded bytes via simulated trusted opener.
 import base64
 encoded=base64.b64encode(Path(backup).read_bytes()).decode()
 dst.evaluate('''({nonce,encoded})=>{const m={type:'midir-desktop-migration-v1',token:nonce,step:'backup',blob:new Blob([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],{type:'application/zip'})};__emit(m,'null')}''',dict(nonce=nonce,encoded=encoded));assert hd.locator('[data-restore]').is_enabled()
 hd.locator('[data-restore]').click();dst.wait_for_function("document.querySelector('#midir-desktop-migration [data-status]').textContent.includes('Profile restored.')");assert dst.evaluate('__migrationAudit.state().characterName')=='Migration fixture'
 dst.evaluate('''()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.__prompted=true};e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e)}''');hd.locator('[data-native-install]').click();assert dst.evaluate('__prompted')
 dst.evaluate("window.dispatchEvent(new Event('appinstalled'))");assert not hd.locator('[data-native-install]').is_visible();assert not errs,errs
 for protocol,mobile,installed,w in [('file:',True,False,390),('file:',True,False,320),('https:',False,True,1200)]:
  q,es=setup(protocol,mobile,installed,width=w,full=False);assert not q.locator('#midir-desktop-install').is_visible();assert not es,es;q.close()
 print('PASS desktop visibility, real Transfer ZIP and both restore paths, handshake origin/source/token checks, locale, native prompt simulation, mobile portable/installed visibility',flush=True)
 # Contextual install: Android and desktop native prompt; no prompt and dismissal fallback; iPad detection.
 def emit_prompt(page,outcome='accepted'):
  page.evaluate("""outcome=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.__promptCount=(window.__promptCount||0)+1};e.userChoice=Promise.resolve({outcome});window.dispatchEvent(e)}""",outcome)
 for w,mob,android in [(1200,False,False),(390,True,True),(320,True,True)]:
  q,es=setup('https:',mobile=mob,android=android,width=w,full=False);btn=q.locator('#midir-desktop-install');assert btn.is_visible()
  btn.click();guide=q.locator('#midir-desktop-migration');assert guide.is_visible() and not guide.locator('[data-native-install]').is_visible();assert ('Add to Home screen' if mob else 'Chrome or Edge') in guide.locator('[data-install-note]').inner_text()
  assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+2');emit_prompt(q,'dismissed');assert guide.locator('[data-native-install]').is_enabled();guide.locator('[data-native-install]').click();assert q.evaluate('__promptCount')==1;assert guide.locator('[data-install-note]').is_visible()
  guide.locator('[data-close]').click();emit_prompt(q);btn.click();assert q.evaluate('__promptCount')==2;q.evaluate("window.dispatchEvent(new Event('appinstalled'))");assert not btn.is_visible();assert not es,es;q.close()
 for w,ipad,ios_chrome in [(390,False,False),(320,False,True),(1024,True,False)]:
  q,es=setup('https:',mobile=True,ipad=ipad,ios_chrome=ios_chrome,width=w,full=True);btn=q.locator('#midir-desktop-install');assert btn.is_visible()
  q.evaluate('()=>{const s=__migrationAudit.state();s.characterName="iOS migration fixture";s.settings.secretSauce=false;__migrationAudit.save();__migrationAudit.render()}');btn.click();guide=q.locator('#midir-desktop-migration');assert 'tap Share in your browser' in guide.locator('[data-install-note]').inner_text();assert guide.locator('[data-ios-prepare]').is_visible();assert not guide.locator('[data-native-install]').is_visible()
  for lang,word in [('ko','브라우저'),('es','tu navegador'),('en','your browser')]:
   q.evaluate('(l)=>MIDIR_I18N.set(l)',lang);assert word in guide.locator('[data-install-note]').inner_text();assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  guide.locator('[data-ios-prepare]').click();q.wait_for_selector('[data-ios-download]:not([hidden])')
  with q.expect_download() as dl:guide.locator('[data-ios-download]').click()
  with zipfile.ZipFile(dl.value.path()) as z:
   data=json.loads(z.read('profile.json'));assert z.testzip() is None;assert data['mode']=='transfer' and data['data']['characterName']=='iOS migration fixture';assert not data['data']['settings']['secretSauce']
  assert q.evaluate('__migrationAudit.state().characterName')=='iOS migration fixture';assert not es,es
  # Restore into a fresh installed-mode profile using production restore validation.
  installed,ie=setup('https:',mobile=True,installed=True,width=w);assert not installed.locator('#midir-desktop-install').is_visible()
  installed.evaluate('MIDIR_DESKTOP_PROFILE.openRestore()');installed.locator('#backup-picker').set_input_files({'name':'Companion-Transfer-Backup.zip','mimeType':'application/zip','buffer':Path(dl.value.path()).read_bytes()});installed.wait_for_function("__migrationAudit.state().characterName==='iOS migration fixture'");assert not ie,ie;installed.close();q.close()
 print('PASS contextual Android/desktop native and fallback prompts, cancellation, appinstalled visibility, iPhone/iPad guidance, real Transfer ZIP and restore into simulated installed profile, EN/KO/ES and narrow width',flush=True)
 b.close()
