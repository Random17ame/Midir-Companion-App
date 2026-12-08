"""Portable backup regression, Chromium with IndexedDB test double."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import tempfile, zipfile, json
root=Path(__file__).resolve().parents[1]
fixture_temp=tempfile.TemporaryDirectory();fixtures=Path(fixture_temp.name)
with zipfile.ZipFile(root/'tests/fixtures/Midir-51-Companion-Fixtures.zip') as z:z.extractall(fixtures)
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser');scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
app=(root/'Companion Files/app.js').read_text(); needle='const reportStorageReady=reportStorageInitialize().then(hydrateBurstRotationEvidence).finally(()=>render());'; assert needle in app
mock='''const __stores={details:new Map(),reports:new Map(),cold:new Map()};
openVaultDb=async()=>({close(){},transaction(names,mode){const tx={oncomplete:null,onerror:null,onabort:null,objectStore(name){const map=__stores[name];return {put(v,k){map.set(k,structuredClone(v))},delete(k){map.delete(k)},get(k){const req={result:map.get(k)};queueMicrotask(()=>req.onsuccess?.());return req},count(){const req={result:map.size};queueMicrotask(()=>req.onsuccess?.());return req}}}};setTimeout(()=>tx.oncomplete?.(),0);return tx}});
'''
app=app.replace(needle,mock+needle)
needle='companionApplyAppearance();\nrender();\n\n})();'; assert needle in app
app=app.replace(needle,'''window.__bundleAudit={backup:vaultFullBackup,ready:reportStorageReady,readHtml,open: viewReportInline,records:()=>state.reports,archive:archiveToggle,run:filesSelectedVault,stores:__stores,action,save,hydrate:reportStorageInitialize,profile:()=>state,render,parseReport,reloadIndex:async()=>{const saved=JSON.parse(localStorage.getItem(storeKey));state.reports=saved.reports;state.reportStorage=saved.reportStorage;await reportStorageInitialize()}};\n'''+needle)
def read_transfer(path):
 with zipfile.ZipFile(path) as z:
  assert z.testzip() is None
  b=json.loads(z.read('profile.json'));b['data']['reports']=[json.loads(z.read(f'details/{i}.json')) for i,_ in enumerate(b['data']['reports'])];b['archivedHtml']={key:z.read(f'files/{i}.txt').decode() for i,key in enumerate(b['files'])};return b
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (1200,390,320):
  pg=browser.new_page(viewport={'width':width,'height':900},has_touch=width<600,accept_downloads=True);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('dialog',lambda d:d.accept());pg.set_content(str(soup));pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text());pg.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]||null,get length(){return m.size}}})}""")
  for script in scripts:pg.add_script_tag(content=app if script=='app.js' else (root/'Companion Files'/script).read_text())
  pg.evaluate('()=>__bundleAudit.ready');pg.evaluate('()=>{const s=__bundleAudit.profile();s.characterName="Backup Fixture";s.settings.secretSauce=true;s.settings.runeOrientation="vertical";const o=MIDIR_OGHAM,r=o.addRune(s.ogham,"Dair","fine"),sim=o.saveSimulatedRune(s.ogham,{word:"Coll",grade:"fine",lines:[{id:"src:90030",level:1}]});o.updateRune(s.ogham,r.id,{arcanaTag:"hs"});o.updateRune(s.ogham,sim.id,{arcanaTag:"ev"});s.marks=[{title:"Test mark"}];MIDIR_BB.importState({bestStreak:17,totalDucatsEarned:80,runs:[]});MIDIR_HERBS.addHerbs("base",12);__bundleAudit.render()}')
  pg.locator('#overview-toggle').click();pg.locator('[data-overview-page=settings]').click();pg.locator('[data-act=backup]').first.click()
  dlg=pg.locator('#profile-backup-dialog');btn=dlg.locator('[data-backup-operation=transfer]');status=dlg.locator('.profile-backup-status');link=status.locator('a')
  assert dlg.is_visible() and dlg.locator('#backup-picker').get_attribute('accept').startswith('.json,.zip');dlg.locator('[data-backup-info=transfer]').click();assert dlg.locator('#backup-transfer-help').is_visible();assert 'new device' in dlg.locator('#backup-transfer-help').text_content()
  with pg.expect_download() as d:btn.click()
  data=read_transfer(d.value.path());assert data['version']==3 and data['data']['characterName']=='Backup Fixture' and 'sgOath' in data['trainingExtras'] and 'ogham' in data['data']
  assert data['data']['settings']['runeOrientation']=='vertical' and data['data']['ogham']['runes'][0]['arcanaTag']=='hs' and data['data']['ogham']['simulatedRunes'][0]['arcanaTag']=='ev'
  pg.evaluate("()=>{window.__oldAnchorClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.classList.contains('profile-backup-link'))return window.__oldAnchorClick.call(this)}}")
  btn.click();pg.wait_for_function("!document.querySelector('[data-backup-operation=transfer]').disabled && !!document.querySelector('.profile-backup-link')")
  with pg.expect_download() as d:link.click()
  assert read_transfer(d.value.path())['data']['characterName']=='Backup Fixture';pg.evaluate('()=>{HTMLAnchorElement.prototype.click=window.__oldAnchorClick}')
  dlg.locator('[data-backup-close]').click();pg.locator('nav [data-page=vault]').click();pg.locator('#reports-picker').set_input_files(str(fixtures/'private-split.html'));pg.wait_for_function("document.querySelector('#notice')?.textContent.startsWith('1 imported')")
  rid=pg.evaluate('__bundleAudit.records()[0].id');pg.evaluate('(id)=>__bundleAudit.profile().metricMilestones.push({id:"fixture-achievement",reportId:id,type:"fixture-achievement",title:"Fixture achievement"})',rid);original=(fixtures/'private-split.html').read_text();pg.evaluate('(id)=>__bundleAudit.archive(id)',rid)
  pg.locator('[data-act=backup]').first.click()
  with pg.expect_download() as d:btn.click()
  data=read_transfer(d.value.path());assert data['archivedHtml'][rid]==original and len(data['data']['reports'])==1;assert len(data['data']['reports'][0]['bundleIdentity']['scope']['playerIds'])==2
  transfer=fixtures/('backup-'+str(width)+'.zip');transfer.write_bytes(Path(d.value.path()).read_bytes())
  pg.evaluate('(id)=>__bundleAudit.stores.reports.delete(id)',rid);btn.click();pg.wait_for_function("document.querySelector('.profile-backup-status').textContent.includes('Stored file missing')");assert link.count()==0
  if width==1200:pg.evaluate('(id)=>__bundleAudit.stores.reports.set(id,"x".repeat(90*1024*1024+1))',rid);btn.click();pg.wait_for_function("document.querySelector('.profile-backup-status').textContent.includes('90 MiB per entry')");assert link.count()==0
  pg.evaluate('()=>{__bundleAudit.profile().settings.runeOrientation="horizontal";__bundleAudit.profile().ogham.runes[0].arcanaTag="";__bundleAudit.profile().ogham.simulatedRunes[0].arcanaTag="";__bundleAudit.profile().characterName="Changed";__bundleAudit.profile().marks=[];MIDIR_BB.importState({bestStreak:1,runs:[]});MIDIR_HERBS.importState({chest:{counts:{},total:0}})}');pg.locator('#backup-picker').set_input_files(str(transfer));pg.wait_for_function("document.querySelector('#notice')?.textContent.startsWith('Profile restored')");assert pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==original
  assert pg.evaluate('__bundleAudit.profile().characterName')=='Backup Fixture' and pg.evaluate('MIDIR_BB.exportState().bestStreak')==17 and pg.evaluate('MIDIR_HERBS.exportState().chest.counts.base')==12 and pg.evaluate('__bundleAudit.profile().marks.length')==1
  assert pg.evaluate('()=>{const s=__bundleAudit.profile();return s.settings.runeOrientation==="vertical"&&s.ogham.runes[0].arcanaTag==="hs"&&s.ogham.simulatedRunes[0].arcanaTag==="ev"}')
  with pg.expect_download() as d:dlg.locator('[data-backup-operation=standard]').click()
  standard=json.loads(Path(d.value.path()).read_text());assert len(standard['data']['reports'][0]['bundleIdentity']['scope']['playerIds'])==2;assert standard['mode']=='standard' and standard['data']['reports'][0]['archiveCompact'] and not standard['archivedHtml'];assert pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==original
  assert standard['data']['archiveLedger']['awards']['fixture-achievement']['count']==1
  assert standard['data']['settings']['runeOrientation']=='vertical' and standard['data']['ogham']['runes'][0]['arcanaTag']=='hs' and standard['data']['ogham']['simulatedRunes'][0]['arcanaTag']=='ev'
  pg.evaluate('()=>{const s=__bundleAudit.profile();s.settings.runeOrientation="horizontal";s.ogham.runes[0].arcanaTag="";s.ogham.simulatedRunes[0].arcanaTag=""}')
  standard_path=fixtures/('standard-'+str(width)+'.json');standard_path.write_text(json.dumps(standard));pg.locator('#backup-picker').set_input_files(str(standard_path));pg.wait_for_function("document.querySelector('.profile-backup-status').textContent.includes('Profile restored')");assert pg.evaluate('__bundleAudit.records()[0].archiveCompact')
  assert pg.evaluate('()=>{const s=__bundleAudit.profile();return s.settings.runeOrientation==="vertical"&&s.ogham.runes[0].arcanaTag==="hs"&&s.ogham.simulatedRunes[0].arcanaTag==="ev"}')
  dlg.locator('[data-backup-close]').click();pg.locator('#reports-picker').set_input_files(str(fixtures/'private-split.html'));pg.wait_for_function("!__bundleAudit.records()[0].archiveCompact");assert pg.evaluate('__bundleAudit.records().length')==1 and pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==original;assert pg.evaluate('__bundleAudit.records()[0].playerScope')=='selected'
  assert pg.evaluate('__bundleAudit.profile().archiveLedger.awards["fixture-achievement"].count')==1
  pg.locator('[data-act=backup]').first.click();data['version']=2;data.pop('mode',None);data.pop('files',None);legacy=fixtures/('legacy-backup-'+str(width)+'.json');legacy.write_text(json.dumps(data));pg.locator('#backup-picker').set_input_files(str(legacy));pg.wait_for_function("document.querySelector('.profile-backup-status').textContent.includes('Profile restored')");assert pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==original
  # 0.3.16a: actual OFF -> ON switches, including restoration of an advanced backup while OFF.
  dlg.locator('[data-backup-close]').click();pg.locator('#overview-toggle').click();pg.locator('[data-overview-page=settings]').click();pg.locator('#companion-secret-sauce').uncheck()
  assert pg.locator('#reports-picker').is_disabled();assert 'Transfer' not in pg.locator('.settings-section').filter(has_text='Your progress').inner_text()
  pg.locator('[data-act=backup]').first.click();export=dlg.locator('[data-backup-operation=standard]');assert export.inner_text()=='Export';assert btn.count()==0
  assert dlg.locator('#backup-picker').is_enabled();assert 'report' not in export.get_attribute('title').lower();dlg.locator('[data-backup-info=standard]').click();assert 'report' not in dlg.locator('#backup-standard-help').inner_text().lower();assert 'Transfer' not in dlg.inner_text()
  assert link.count()==0 # stale advanced download cleared
  with pg.expect_download() as d:export.click()
  assert d.value.suggested_filename=='Companion-Backup.json';basic=json.loads(Path(d.value.path()).read_text());assert basic['mode']=='standard' and basic['data']['settings']['secretSauce']==False and basic['data']['reports'][0]['archiveCompact']
  assert pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==original
  basic_path=fixtures/('basic-'+str(width)+'.json');basic_path.write_text(json.dumps(basic));pg.evaluate('()=>{MIDIR_BB.importState({bestStreak:1,runs:[]});__bundleAudit.profile().marks=[]}');pg.locator('#backup-picker').set_input_files(str(basic_path));pg.wait_for_function("document.querySelector('.profile-backup-status').textContent.includes('Profile restored') && !document.querySelector('#backup-picker').disabled");assert pg.evaluate('MIDIR_BB.exportState().bestStreak')==17 and pg.evaluate('__bundleAudit.profile().marks.length')==1
  pg.locator('#backup-picker').set_input_files(str(transfer));pg.wait_for_function("document.querySelector('.profile-backup-status').textContent.includes('Profile restored') && !document.querySelector('#backup-picker').disabled");assert pg.evaluate('__bundleAudit.profile().settings.secretSauce')==False and pg.evaluate('(id)=>__bundleAudit.readHtml(id)',rid)==original
  assert btn.count()==0 and export.inner_text()=='Export';assert 'report' not in pg.locator('#notice').inner_text().lower()
  dlg.locator('[data-backup-close]').click();pg.locator('nav [data-page=vault]').click();assert pg.locator('[data-act=pick]').count()==0
  # Even a programmatic report-selection attempt or direct transfer invocation is blocked.
  pg.evaluate('()=>__bundleAudit.run([new File(["invalid"],"sample.html")])');assert pg.evaluate('__bundleAudit.records().length')==1
  pg.evaluate('()=>__bundleAudit.backup("transfer")');assert dlg.locator('[data-backup-operation=transfer]').count()==0
  pg.locator('#overview-toggle').click();pg.locator('[data-overview-page=settings]').click();pg.locator('#companion-secret-sauce').check();assert pg.locator('#reports-picker').is_enabled();pg.locator('[data-act=backup]').first.click();assert btn.is_visible() and export.inner_text()=='Standard';assert 'new device' in btn.get_attribute('title')
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');assert not errors,errors
  print('PASS portable backup, restore, reattachment and retry',width,flush=True);pg.close()
 browser.close()
