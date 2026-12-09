"""Production lazy accordion binding, with instrumented history rendering in Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];app=(root/'Companion Files/app.js').read_text()
fn=app[app.index('function bindVaultLazyPanels(){'):app.index('function vault(){',app.index('function bindVaultLazyPanels(){'))]
assert 'data-vault-lazy="encounters"' in app and 'data-vault-lazy="milestones"' in app
html='<details data-vault-lazy="encounters"><summary>Encounters</summary><div data-vault-lazy-body></div></details><details data-vault-lazy="milestones"><summary>Milestones</summary><div data-vault-lazy-body></div></details>'
script='''let enc=0,mil=0;const state={page:'vault'},companionPrefs=()=>({secretSauce:true});function encounterRecordsHtml(){enc++;return '<p>Encounter history</p>'}function vaultMilestoneRows(){mil++;return '<p>Milestone history</p>'}window.stats=()=>[enc,mil];'''+fn+'\nbindVaultLazyPanels();'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);pg=b.new_page(viewport={'width':390,'height':844});pg.set_default_timeout(4000);pg.set_content(html);pg.add_script_tag(content=script)
 assert pg.evaluate('stats()')==[0,0]
 pg.locator('[data-vault-lazy="encounters"] summary').click();pg.get_by_text('Encounter history',exact=True).wait_for();assert pg.evaluate('stats()')==[1,0]
 pg.locator('[data-vault-lazy="encounters"] summary').click();pg.locator('[data-vault-lazy="encounters"] summary').click();pg.get_by_text('Encounter history',exact=True).wait_for();assert pg.evaluate('stats()')==[1,0]
 pg.locator('[data-vault-lazy="milestones"] summary').click();pg.get_by_text('Milestone history',exact=True).wait_for();assert pg.evaluate('stats()')==[1,1]
 print('PASS closed panels do no history work; first open computes once; reopening reuses rendered DOM',flush=True);b.close()
