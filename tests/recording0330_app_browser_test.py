"""Full injected app, indexed profile startup and real inspector rules; stored detail read mocked."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36');pg.set_default_timeout(6000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content(str(soup));pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text())
 pg.evaluate('''()=>{const records=Array.from({length:5000},(_,i)=>({id:'r'+i,name:'Recording '+i,encounter:'Bri Leith',htmlSaved:false,sessionStart:1700000000+i}));const m=new Map([['midir-companion-01',JSON.stringify({reportStorage:'indexeddb-v2',settings:{secretSauce:true,lightweightStartup:true},reports:records})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});window.testReads=0;window.testBatches=0;}''')
 for script in scripts:
  source=(root/'Companion Files'/script).read_text()
  if script=='app.js':
   a=source.index('async function reportDbRead(id)');z=source.index('// Startup needs',a)
   source=source[:a]+'''async function reportDbRead(id){window.testReads++;return {id,name:'Recording 4999',encounter:'Bri Leith',duration:10,players:[{name:'Test player',entityId:'1',skills:[],deathTimes:[],conditions:[]}],targets:[],encounters:[],skillUseEvents:[],damageHitEvents:[],skillObservations:[]};}\n'''+source[z:]
   a=source.index('async function reportDbReadBatch(entries){')+len('async function reportDbReadBatch(entries){');source=source[:a]+'window.testBatches++;'+source[a:]
  pg.add_script_tag(content=source)
 pg.locator('#recording-library').wait_for();pg.wait_for_timeout(200);assert pg.evaluate('testReads===0&&testBatches===0');assert pg.locator('[data-setting="lightweightStartup"]').is_checked()
 pg.locator('#recording-library summary').click();pg.locator('[data-library-inspect="r4999"]').click();pg.locator('#recording-library-inspect h2').wait_for();assert 'Recording 4999' in pg.locator('#recording-library-inspect h2').inner_text();assert pg.evaluate('testReads===1&&testBatches===0');assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');
 pg.locator('#companion-secret-sauce').uncheck();assert pg.locator('#recording-library').count()==0;assert pg.evaluate('testBatches===0');assert not errors,errors
 print('PASS: full injected mobile app starts advanced in Settings, zero batch reads, one real inspector render, ordinary-mode visibility and no overflow',flush=True);b.close()
