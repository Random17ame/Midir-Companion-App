"""Injected full application: actual Settings change, persistent secret and live progress evaluation."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; base=root/'Companion Files'; soup=BeautifulSoup((root/'Midir Companion.html').read_text(),'html.parser')
scripts=[e['src'] for e in soup.find_all('script') if e.get('src') and e['src']!='pwa.js']
for e in list(soup.find_all(['script','link','base'])):e.decompose()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);pg=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg.set_default_timeout(15000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content(str(soup));pg.add_style_tag(content=(base/'styles.css').read_text());pg.evaluate('''()=>{const m=new Map([['midir-companion-01',JSON.stringify({page:'settings',settings:{secretSauce:false,lightweightStartup:true}})]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}''')
 for script in scripts:pg.add_script_tag(content=(base/script).read_text())
 pg.locator('[data-setting="achievementGrade0"]').wait_for();assert pg.locator('[data-setting="achievementGrade5"]').count()==0
 pg.locator('[data-setting="achievementGrade0"]').uncheck();pg.locator('.delivery-celebration-5').wait_for();assert pg.locator('.delivery-card strong').inner_text()=='Kono Achievement Da!'
 assert pg.evaluate('JSON.parse(localStorage.getItem("midir-companion-01")).minigameUnlocked.some(x=>x.type==="secret-notifications-dio")');pg.locator('.delivery-confirm').click();pg.locator('.delivery-celebration').wait_for(state='detached');pg.locator('[data-setting="achievementGrade1"]').uncheck();assert pg.evaluate('JSON.parse(localStorage.getItem("midir-companion-01")).minigameUnlocked.filter(x=>x.type==="secret-notifications-dio").length')==1
 pg.locator('[data-setting="achievementRestorePopups"]').uncheck();assert pg.evaluate('JSON.parse(localStorage.getItem("midir-companion-01")).settings.achievementRestorePopups') is False
 pg.locator('[data-setting="achievementGrade0"]').check();pg.locator('[data-setting="achievementGrade1"]').check()
 pg.evaluate('MIDIR_HERBS.importState({chest:{counts:{base:0},gathered:{base:25}}})');pg.wait_for_function('JSON.parse(localStorage.getItem("midir-companion-01")).minigameUnlocked.some(x=>x.type==="herb-gatherer")');pg.locator('[data-award-id="herb-gatherer"]').wait_for(timeout=20000)
 assert not errors,errors;print('PASS actual full application: Settings commit, mandatory Secret, no repeat, restore preference and live herb progress evaluation');b.close()
