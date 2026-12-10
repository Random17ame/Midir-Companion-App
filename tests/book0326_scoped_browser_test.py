"""Production Book model, markup and actions in isolated Chromium. Updated for bookmark navigation; no native storage/device claim."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
app=(root/'Companion Files/app.js').read_text()
source=app[app.index('const achievementKinds='):app.index('\n];',app.index('const achievementKinds='))+3]
source+=app[app.index('const ACH_BOOK_GROUPS='):app.index('function encounterRecordsHtml(')]
act=app[app.index(" if(cmd==='achievement-book-shelf')"):app.index("if(cmd==='character-save')",app.index(" if(cmd==='achievement-book-shelf')"))]
setup='''let evaluations=0,renders=0,advanced=false;const state={page:'vault',reports:[],metricMilestones:[],archiveLedger:{awards:{},sources:{}},minigameUnlocked:['tour-three','chapter-completionist','herb-perfect-ten','secret-erg-rare','rh-dps-best-10000000','rh-master'].map(type=>({type,date:1700000000000,title:'Recorded test'}))};
const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const companionPrefs=()=>({secretSauce:advanced}),archiveLedger=()=>state.archiveLedger,achRecordingDate=()=>null,achAbsoluteDate=x=>x??null,minigameAwards=()=>{evaluations++;return state.minigameUnlocked};
function render(){renders++;$('catalog').innerHTML=achievementCatalogHtml();bindAchievementBookJump();window.MIDIR_I18N?.apply($('catalog'))}
'''
script=setup+source+'\nfunction action(s){let [cmd,arg]=s.split(\':\');'+act+'}\ndocument.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(b&&!b.disabled)action(b.dataset.act)});render();window.stats=()=>({renders,evaluations});window.switchMode=()=>{advanced=!advanced;render()};'
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1200,850),(390,844),(320,700),(844,390),(320,480)]:
  pg=b.new_page(viewport={'width':w,'height':h},has_touch=w<500,is_mobile=w<500);pg.set_default_timeout(5000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content('<meta name="viewport" content="width=device-width,initial-scale=1"><div id="catalog"></div><div id="sentinel">Unchanged Vault</div>');pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text());pg.add_script_tag(content=(root/'Companion Files/i18n.js').read_text());pg.add_script_tag(content=script)
  pg.evaluate('window.originalSentinel=document.getElementById("sentinel")')
  def click(act):
   target=pg.locator(f'[data-act="{act}"]')
   if act.startswith('achievement-book-section:') and w<500:
    before=pg.evaluate('achievementBookPage');target.tap();assert pg.evaluate('achievementBookPage')==before;assert pg.locator('.chronicle-bookmark-tooltip').is_visible();target.tap()
   else:target.click()
  def grade(n):pg.locator(f'.chronicle-chapter.chronicle-grade-{n}').click()
  def stack():return pg.locator('.chronicle-body').evaluate("e=>[parseInt(e.style.getPropertyValue('--book-left')),parseInt(e.style.getPropertyValue('--book-right'))]")
  def check_geometry():
   assert pg.locator('.achievement-book-footer').bounding_box()['y']+pg.locator('.achievement-book-footer').bounding_box()['height']<=h+2
   assert pg.locator('.chronicle-spread').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  click('achievement-book-open');assert pg.locator('.chronicle-cover').is_visible();assert pg.locator('.chronicle-tabs-left button').count()==0;assert pg.locator('.chronicle-tabs-right button').count()==5;assert stack()==[0,15];assert pg.locator('.chronicle-tab-combat').count()==0
  if w==1200:
   pg.locator('.chronicle-tab-journey').hover();pg.wait_for_timeout(450);assert pg.locator('.chronicle-cover').is_visible();assert pg.locator('.chronicle-bookmark-tooltip').is_visible();click('achievement-book-section:journey');pg.locator('.chronicle-chapters').wait_for()
  else:click('achievement-book-section:journey')
  grade(0);pg.locator('.achievement-book-entry').first.click();assert pg.locator('.achievement-book-detail-page h3').is_visible();check_geometry()
  click('achievement-book-shelf');assert pg.locator('.chronicle-shelf').is_visible();assert pg.locator('[data-act="achievement-book-filter:combat"]').count()==0
  assert pg.locator('.chronicle-volume').evaluate_all('els=>new Set(els.map(e=>e.offsetHeight)).size>1');search=pg.locator('#chronicle-shelf-search');
  for lang in ['ko','es','en']:
   pg.evaluate('l=>MIDIR_I18N.set(l)',lang);search.fill(pg.evaluate("MIDIR_I18N.t('Herb Gathering')"));assert pg.locator('.chronicle-volume:visible').count()==1;assert pg.locator('.chronicle-shelf').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  search.fill('herb');assert pg.locator('.chronicle-volume:visible').count()==1
  search.fill('no-such-volume');assert pg.locator('.chronicle-shelf-empty').is_visible();search.fill('herb');click('achievement-book-filter:herb')
  assert pg.locator('.chronicle-cover h2').inner_text()=='Herb Gathering';assert pg.evaluate('achievementBookModel.pages.flatMap(p=>p.entries).every(k=>achBookTags(k).has("herb"))');assert pg.evaluate('achievementBookModel.pages.flatMap(p=>p.entries).some(k=>k.id==="cross-herb-erg")')
  click('achievement-book-filter:all');assert pg.locator('.chronicle-cover h2').inner_text()=='Book of Heroics';click('achievement-book-section:journey');grade(0)
  before=stack()[0];click('achievement-book-next');assert stack()[0]>=before;click('achievement-book-prev');assert stack()[0]==before
  click('achievement-book-index');grade(4);assert pg.locator('[data-act="catalog-details:chapter-completionist"]').count()==1
  assert pg.locator('[data-act="catalog-details:chapter-completionist"] .achievement-book-entry-icon').evaluate("e=>getComputedStyle(e,'::before').animationName")=='chronicle-glow'
  assert pg.locator('.catalog-locked .achievement-book-entry-icon').first.evaluate("e=>getComputedStyle(e,'::before').animationName")=='none'
  pg.emulate_media(reduced_motion='reduce');assert pg.locator('[data-act="catalog-details:chapter-completionist"] .achievement-book-entry-icon').evaluate("e=>getComputedStyle(e,'::before').animationName")=='none';pg.emulate_media(reduced_motion='no-preference')
  if w==1200:
   pg.locator('.chronicle-tab-equipment').hover();pg.wait_for_timeout(450);assert pg.locator('.chronicle-bookmark-tooltip').is_visible();click('achievement-book-section:equipment');pg.locator('.achievement-book-page-title span').filter(has_text='Equipment & Crafting').wait_for()
  else:click('achievement-book-section:equipment')
  assert pg.locator('.chronicle-tabs-left button').count()==4;assert stack()[0]>0
  grade(5);assert pg.locator('[data-act="catalog-details:secret-erg-rare"]').count()==1;assert pg.locator('[data-act="catalog-details:secret-rune-roll"]').count()==0
  for lang in ['ko','es','en']:
   pg.evaluate('l=>MIDIR_I18N.set(l)',lang);assert pg.locator('.achievement-book-page-title small').inner_text()==pg.evaluate("MIDIR_I18N.t('Secret')");check_geometry()
  assert pg.evaluate('stats()')=={'renders':1,'evaluations':1};assert pg.evaluate('originalSentinel===document.getElementById("sentinel")')
  pg.keyboard.press('Escape');assert pg.locator('.achievement-book-overlay').count()==0;assert pg.evaluate('document.activeElement.classList.contains("achievement-book-launch")')
  pg.evaluate('switchMode()');click('achievement-book-open');assert pg.locator('.chronicle-tab-combat').count()==1;click('achievement-book-shelf');assert pg.locator('[data-act="achievement-book-filter:combat"]').count()==1;click('achievement-book-filter:combat');assert pg.locator('.chronicle-cover h2').inner_text()=='Combat';click('achievement-book-filter:all');click('achievement-book-section:combat');assert pg.locator('.chronicle-tabs-left button').count()==5;assert pg.locator('.chronicle-chapter').all_inner_texts()[0].startswith('✦\nFrontline');grade(4);assert pg.locator('[data-act="catalog-details:rh-dps-best-10000000"]').count()==1
  assert pg.evaluate('achievementBookModel.pages.filter(p=>p.section==="combat").flatMap(p=>p.entries).every(achBookCombat)');pg.evaluate('achBookNavigate(achievementBookPageCount()-1)');assert stack()==[15,0];assert pg.locator('[data-act="achievement-book-next"]').is_disabled();check_geometry()
  pg.evaluate('switchMode()');assert pg.locator('.chronicle-cover').count()==1;assert pg.locator('.chronicle-tab-combat').count()==0;assert not any(x in pg.locator('.chronicle-dialog').inner_text() for x in ['Frontline','Wartorn','Immortal']);assert not errors,errors
  print(f'PASS {w}x{h}: cover, bookmarks, grades, stack, secret isolation, locales, glow, reduced motion, scoped render, shelf search/filter and focus',flush=True);pg.close()
 b.close()
