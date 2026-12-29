"""Mobile 294: sidebar Secret Sauce, chaptered Achievement Book, and shared music page."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
from bs4 import BeautifulSoup
soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in [(390,844),(320,700)]:
  pg=b.new_page(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36')
  errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(str(soup))
  pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text())
  pg.evaluate("""() => {const m = new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(k){return m.has(k)?m.get(k):null},setItem(k,v){m.set(k,String(v))},removeItem(k){m.delete(k)},clear(){m.clear()}}})}""")
  for script in scripts:pg.add_script_tag(content=(root/'Companion Files'/script).read_text())
  pg.wait_for_timeout(100)
  # Menu is truly usable via the hamburger, not only a homepage shortcut.
  pg.locator('#overview-toggle').click()
  assert pg.locator('#overview-sidebar').is_visible(), 'Sidebar did not open'
  assert pg.locator('[data-overview-page="settings"]').count()==1, 'Settings missing in menu'
  pg.locator('[data-overview-page="settings"]').click()
  assert pg.locator('#companion-secret-sauce').count()==1,'Secret Sauce missing in Settings'
  assert not pg.locator('#companion-secret-sauce').is_checked()
  pg.locator('#companion-secret-sauce').click()
  assert pg.locator('#companion-secret-sauce').is_checked()
  pg.locator('#overview-toggle').click()
  assert pg.locator('[data-overview-page="settings"]').is_visible()
  pg.locator('[data-overview-page="settings"]').click()
  assert pg.locator('#companion-secret-sauce').is_checked(),'Secret Sauce not saved'
  pg.locator('#companion-secret-sauce').click()
  assert not pg.locator('#companion-secret-sauce').is_checked()
  # Book visible without Secret Sauce, all pages interactable.
  pg.locator('nav [data-page="vault"]').click()
  pg.locator('[data-act="achievement-book-cover"]').click(force=True) if pg.locator('[data-act="achievement-book-cover"]').is_enabled() else None
  assert pg.locator('.achievement-book-dialog').is_visible()
  assert pg.locator('.achievement-book-footer').is_visible()
  assert pg.locator('.achievement-book-footer').count()==1
  assert pg.locator('.chronicle-cover').is_visible()
  assert pg.locator('.chronicle-tab-combat').count()==0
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
  # With Secret Sauce ON, importer-derived chapter pages become available.
  pg.locator('#overview-toggle').click();pg.locator('[data-overview-page="settings"]').click()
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
  pg.locator('[data-act="achievement-book-cover"]').click() if pg.locator('[data-act="achievement-book-cover"]').is_enabled() else None
  # Unified rate page: both mobile calculator and simulator are active.
  pg.locator('#overview-toggle').click()
  pg.locator('[data-overview-route="hs:music-lie"]').click()
  assert pg.locator('#music-calculator').count()==1
  assert pg.locator('#music-calculator').get_attribute('open') is not None
  assert pg.locator('#music-begin').is_enabled()
  pg.locator('[data-music-input="musicSkillBaseEffectKey"]').select_option('enduring_def')
  assert pg.locator('[data-music-input="musicSkillBaseEffectKey"]').input_value()=='enduring_def'
  assert pg.locator('.music-sim-card').is_visible(),'Performance gag removed'
  assert not errors, errors
  print('PASS',width,'menu+secret sauce+book+same page music')
  pg.close()
 b.close()
