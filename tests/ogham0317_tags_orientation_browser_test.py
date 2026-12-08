"""0.3.17: persisted Arcana color tags, global orientation and all-artwork sizing."""
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
BASE=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((BASE/'Midir Companion.html').read_text(),'html.parser')
scripts=[x.get('src') for x in soup.select('script[src]')]
for x in soup.select('script[src],link[rel=stylesheet],base'):x.extract()
base=soup.new_tag('base');base['href']='https://midir-local.test/Companion%20Files/';soup.head.insert(0,base)
style=soup.new_tag('style');style.append((BASE/'Companion Files/styles.css').read_text());soup.head.append(style)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True, executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (1200,390,320):
  page=browser.new_page(viewport={'width':width,'height':900},has_touch=width<500)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  def serve(route):
   asset=BASE/unquote(urlparse(route.request.url).path).lstrip('/')
   if asset.is_file() and asset.suffix=='.png':route.fulfill(path=str(asset),content_type='image/png')
   else:route.abort()
  page.route('https://midir-local.test/**',serve)
  page.set_content(str(soup),wait_until='domcontentloaded')
  page.evaluate('''() => {const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]||null,get length(){return m.size}}});}''')
  for src in scripts:
   code=(BASE/'Companion Files'/src).read_text()
   if src=='app.js':
    needle='companionApplyAppearance();\nrender();\n\n})();';assert needle in code
    code=code.replace(needle,"window.runeAudit={profile:()=>state,render:()=>render(),save:()=>save()};\n"+needle)
   page.add_script_tag(content=code)
  page.locator('[data-page="rotation"]').first.click();page.locator('[data-act="hub:ogham"]').first.click()
  assert page.evaluate('document.documentElement.dataset.runeOrientation')=='horizontal'
  # Create a tracked stone, give it a tag, then confirm grade and label separation.
  page.locator('#ogham-add').click();page.locator('[data-og-word-choose="Dair"]').click()
  tag=page.locator('[data-og-arcana-tag]');assert tag.locator('option').count()==11
  tag.select_option('sg');assert page.locator('.ogham-tag-preview').is_visible()
  page.locator('[data-og-commit]').click();card=page.locator('[data-og-inventory="owned"] .ogham-rune-card').first
  assert card.locator('[data-og-tag="sg"]').count()==1
  assert card.locator('[data-og-tag]').get_attribute('title')=='Sacred Guardian'
  assert card.locator('.ogham-rune-art').evaluate('e=>getComputedStyle(e).borderTopColor')=='rgb(110, 168, 255)'
  rid=card.get_attribute('data-og-rune-id');card.locator('[data-og-edit]').click();tag.select_option('dd');page.locator('[data-og-cancel]').last.click()
  assert card.locator('[data-og-tag="sg"]').count()==1
  card.locator('[data-og-edit]').click();tag.select_option('hs');page.locator('[data-og-commit]').click();assert card.locator('[data-og-tag="hs"]').count()==1
  # Untagged rune, sort and search, group / socket behavior independent of the tag.
  page.locator('#ogham-add').click();page.locator('[data-og-word-choose="Cert"]').click();page.locator('[data-og-commit]').click()
  page.locator('#ogham-sort').select_option('arcana');assert page.locator('[data-og-inventory="owned"] .ogham-rune-card').first.get_attribute('data-og-rune-id')==rid
  page.locator('#ogham-search').fill('Harmonic Saint');assert card.evaluate('e=>e.classList.contains("ogham-search-match")');page.locator('#ogham-search').fill('')
  page.locator('#ogham-sort').select_option('manual')
  card.locator('[data-og-pick]').click();page.locator('[data-og-slot="0"]').click();assert page.locator('[data-og-slot="0"] img').count()==1
  # Actual Settings UI, not only a CSS toggle; preference persisted through normal save.
  page.locator('#overview-toggle').click();page.locator('[data-overview-page="settings"]').click()
  page.locator('#companion-rune-orientation').select_option('vertical')
  assert page.evaluate('document.documentElement.dataset.runeOrientation')=='vertical'
  saved=page.evaluate('JSON.parse(localStorage.getItem("midir-companion-01"))');assert saved['settings']['runeOrientation']=='vertical' and saved['ogham']['runes'][0]['arcanaTag']=='hs'
  page.locator('[data-act="settings-close"]').click()
  # Use real app route if settings returned to a hub instead of the inventory.
  if not page.locator('#ogham-root').count():page.locator('[data-page="rotation"]').first.click();page.locator('[data-act="hub:ogham"]').first.click()
  assert page.locator('[data-og-slot="0"] img').evaluate('e=>getComputedStyle(e).transform')=='matrix(0, -1, 1, 0, 0, 0)'
  page.locator('#ogham-add').click();imgs=page.locator('#ogham-word-picker img.ogham-game-plate-image');assert imgs.count()==26
  # Check actual transformed image centers and visible bounds, compare both orientations.
  metrics="""els=>els.map(i=>{let a=i.getBoundingClientRect(),b=i.closest('.ogham-rune-art').getBoundingClientRect();return {ok:i.complete&&i.naturalWidth===80,transform:getComputedStyle(i).transform,cx:(a.left+a.right-b.left-b.right)/2,cy:(a.top+a.bottom-b.top-b.bottom)/2,w:a.width,h:a.height,bw:b.width,bh:b.height}})"""
  page.wait_for_function("[...document.querySelectorAll('#ogham-word-picker img')].every(i=>i.complete&&i.naturalWidth>0)")
  v=imgs.evaluate_all(metrics)
  for row in v:assert row['ok'] and row['transform']=='matrix(0, -1, 1, 0, 0, 0)' and abs(row['cx'])<2 and abs(row['cy'])<2 and row['w']<=row['bw']+1 and row['h']<=row['bh']+1,row
  page.evaluate('document.documentElement.dataset.runeOrientation="horizontal"');h=imgs.evaluate_all(metrics)
  for a,b in zip(v,h):assert abs(a['w']-b['h'])<1 and abs(a['h']-b['w'])<1,(a,b)
  page.evaluate('document.documentElement.dataset.runeOrientation="vertical"')
  if width==390:page.locator('#ogham-word-picker').screenshot(path='/tmp/ogham17-vertical-picker.png')
  page.locator('[data-og-picker-cancel]').last.click()
  # Simulated tags remain on a saved rune after an explicit simulator update.
  page.evaluate("()=>{const s=runeAudit.profile().ogham,o=MIDIR_OGHAM,r=o.saveSimulatedRune(s,{word:'Coll',grade:'fine',lines:[{id:'src:90030',level:1}]});o.updateRune(s,r.id,{arcanaTag:'ev'});o.loadSimulatedRune(s,r.id);o.saveSimulatedRune(s,s.sim,{updateId:r.id});runeAudit.save();runeAudit.render()}")
  assert page.locator('[data-og-inventory="simulated"] [data-og-tag="ev"]').count()==1
  page.locator('#ogham-open-sim').click();assert page.locator('#ogham-sim-word-picker img').evaluate('e=>getComputedStyle(e).transform')=='matrix(0, -1, 1, 0, 0, 0)'
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  assert not errors,errors
  print('PASS tag editing, sort/search, equipment, persistence and 26 rotated assets',width,flush=True)
  page.close()
 browser.close()
