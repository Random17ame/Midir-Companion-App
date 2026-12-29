"""0.3.21 Achievement Book: bookmark navigation, visibility, responsive layout and real public records."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
from bs4 import BeautifulSoup
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in [(1200,844),(390,844),(320,700)]:
  pg=b.new_page(viewport={'width':width,'height':height},is_mobile=width<500,has_touch=width<500,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36')
  errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_default_timeout(6000)
  pg.set_content(str(soup))
  pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text())
  pg.evaluate("""() => {const m = new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(k){return m.has(k)?m.get(k):null},setItem(k,v){m.set(k,String(v))},removeItem(k){m.delete(k)},clear(){m.clear()}}})}""")
  for script in scripts:pg.add_script_tag(content=(root/'Companion Files'/script).read_text())
  pg.wait_for_timeout(100)
  pg.evaluate("""()=>{MIDIR_BB.importState({exploration:{bestRegions:10,totalRegions:100,bestCleanRegions:10,returnedRegions:10},runs:[]});MIDIR_HERBS.importState({chest:{counts:{base:0},gathered:{base:10000},huge:10},challenge:{best:{30:60,60:150},perfectBest:{30:20},completed:50}})}""")
  pg.evaluate("""()=>{MIDIR_PIG.importState({best:180,completed:51,bestHard:120,dodged:1000,loot:100,runs:[]});MIDIR_MP_RHYTHM.importState({link:true,records:{completed:100,chorus:30,accuracy:1,combo:75,perfect:1,hardPerfect:1}});MIDIR_FRAMES.importState({as:{strikes:10,streak:10,clean:1,bonus:1,perfect:1},ag:{strikes:10,streak:10,clean:1,bonus:1,perfect:1,chain:10}})}""")
  # Chest additions and spending do not change gathering totals.
  assert pg.evaluate("""()=>{const before=MIDIR_HERBS.exportState().chest.gathered.base;MIDIR_HERBS.addHerbs('base',10);MIDIR_HERBS.spendHerbs({base:10});return MIDIR_HERBS.exportState().chest.gathered.base===before}""")
  # Book visible without Secret Sauce, all pages interactable.
  pg.locator('nav [data-page="vault"]').click()
  pg.locator('[data-act="achievement-book-cover"]').click(force=True) if pg.locator('[data-act="achievement-book-cover"]').is_enabled() else None
  assert pg.locator('.achievement-book-dialog').is_visible()
  assert pg.locator('.achievement-book-footer').is_visible()
  assert pg.locator('.achievement-book-footer').count()==1
  assert pg.locator('.chronicle-cover').is_visible()
  assert pg.locator('.chronicle-tab-combat').count()==0
  def navigate_award(id):
   section,grade={'herb-life-5000':('gathering',2),'rhythm-hard':('games',3),'frames-both':('games',4),'pig-runs-50':('games',3)}[id]
   pg.locator(f'[data-act="achievement-book-section:{section}"]').click()
   pg.locator(f'.chronicle-chapter.chronicle-grade-{grade}').click()
   entry=pg.locator(f'[data-act="catalog-details:{id}"]')
   for _ in range(12):
    if entry.count():return entry
    pg.locator('[data-act="achievement-book-next"]').click()
   raise AssertionError(id)
  assert 'catalog-earned' in navigate_award('herb-life-5000').get_attribute('class')
  for id in ['rhythm-hard','frames-both','pig-runs-50']:
   assert 'catalog-earned' in navigate_award(id).get_attribute('class')
  for lang in ['ko','es']:
   assert pg.evaluate("lang=>{MIDIR_I18N.set(lang);return MIDIR_I18N.t('Observe a March Song renewal matching Tuan’s triple-duration extension.')!=='Observe a March Song renewal matching Tuan’s triple-duration extension.' && MIDIR_I18N.t('Survive 120 seconds in Pig Pursuit.')!=='Survive 120 seconds in Pig Pursuit.'}",lang)
  pg.evaluate("MIDIR_I18N.set('en')")
  pg.locator('[data-act="achievement-book-cover"]').click() if not pg.locator('.chronicle-cover').count() else None
  prev=pg.locator('[data-act="achievement-book-prev"]');nxt=pg.locator('[data-act="achievement-book-next"]')
  assert prev.is_disabled() and nxt.is_enabled()
  nxt.click();assert pg.locator('.chronicle-chapters').count()==1
  pg.locator('.chronicle-chapter').first.click();pg.locator('.achievement-book-entry').first.click()
  assert pg.locator('.achievement-book-detail-page h3').count()==1
  before=pg.locator('.achievement-book-entry').first.get_attribute('data-act');nxt.click();assert pg.locator('.achievement-book-entry').first.get_attribute('data-act')!=before;prev.click();assert pg.locator('.achievement-book-entry').first.get_attribute('data-act')==before
  # On narrow phones, all chapter navigation stays in the viewport while book scrolls.
  rect=pg.locator('.achievement-book-footer').bounding_box()
  assert rect and rect['y']>=0 and rect['y']+rect['height']<=height+2,('Footer clipped',rect)
  pg.locator('.achievement-book-spread').evaluate('(e)=>{e.scrollTop=e.scrollHeight}')
  rect=pg.locator('.achievement-book-footer').bounding_box()
  assert rect and rect['y']+rect['height']<=height+2, 'Footer moves offscreen when turning'
  pg.locator('[data-act="achievement-book-cover"]').click() if pg.locator('[data-act="achievement-book-cover"]').is_enabled() else None
  assert pg.locator('.achievement-book-inline').is_visible(),'Book must stay visible'
  # Settings route differs by viewport; use actual sidebar or direct settings button.
  pg.locator('#overview-toggle').click()
  pg.locator('[data-overview-page="settings"]').first.click()
  pg.locator('#companion-secret-sauce').click()
  pg.locator('nav [data-page="vault"]').click()
  pg.locator('[data-act="achievement-book-cover"]').click(force=True) if pg.locator('[data-act="achievement-book-cover"]').is_enabled() else None
  assert pg.locator('.chronicle-tab-combat').count()==1
  pg.locator('[data-act="achievement-book-section:combat"]').click()
  assert 'Frontline' in pg.locator('.chronicle-chapters').inner_text()
  pg.locator('.chronicle-chapter').last.click()
  while pg.locator('[data-act="achievement-book-next"]').is_enabled():pg.locator('[data-act="achievement-book-next"]').click()
  assert pg.locator('.achievement-book-entry').count()>0
  assert pg.locator('[data-act="achievement-book-next"]').is_disabled()
  assert pg.locator('.chronicle-body').evaluate("e=>e.style.getPropertyValue('--book-right')")=='0px'
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  print('PASS Achievement Book chapter selection, public/advanced visibility and earned records',width,flush=True)
  pg.close()
 b.close()
