"""Isolated Weekly UI, tracked challenge and Book markup with a mocked service; no live requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
app=(root/'Companion Files/app.js').read_text()
a=app.index('const achievementKinds=');source=app[a:app.index('\n];',a)+3]
source+=app[app.index('const ACH_BOOK_GROUPS='):app.index('function encounterRecordsHtml(')]
act=app[app.index(" if(cmd==='achievement-book-shelf')"):app.index("if(cmd==='character-save')",app.index(" if(cmd==='achievement-book-shelf')"))]
weekly=app[app.index('// Weekly Quests: public event data'):app.index('companionApplyAppearance();\nrender();',app.index('// Weekly Quests: public event data'))].replace("location.protocol==='https:'", 'true').replace("WQ.origin(location.origin)", "WQ.origin('https://app.example')") # HTTPS predicate simulated in this isolated fixture
fixture='''const state={page:'vault',reports:[],metricMilestones:[],archiveLedger:{awards:{},sources:{}},minigameUnlocked:[]};
const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const companionPrefs=()=>({secretSauce:false}),archiveLedger=()=>state.archiveLedger,achRecordingDate=()=>null,achAbsoluteDate=x=>x??null,minigameAwards=()=>[];
let lastHubArcana='',saved=null,queue=[],routes=[],calls=[];const delivery={seen:new Map()};const deliveryEnqueue=(id,n)=>queue.push([id,n]);function deliveryPersist(){}function deliveryWake(){}function save(){saved=JSON.parse(JSON.stringify(state));return true;}
function page(p){state.page=p;routes.push(p);render();}function render(){$('app').innerHTML='<div class="vault-header"></div>'+achievementCatalogHtml();bindAchievementBookJump();}
window.ARCANA_EVENTS_GATEWAY=true;window.MIDIR_PIG={weeklyConfigure:s=>{window.configured=s;}};window.MIDIR_LAZY_FEATURES={required:()=>[],ensure:async()=>{}};const start=Math.floor(Date.now()/604800000)*604800000,now=Date.now();
const event={schemaVersion:1,id:'weekly-'+new Date(start).toISOString().slice(0,10),start,end:start+604800000,gameId:'pig',gameName:'Pig Pursuit',route:{page:'rotation',arcana:'ek',view:'pig'},missionId:'pig:normal-15',tier:'easy',settings:{mode:'normal'},objective:{metric:'survivalSeconds',target:15},description:'Survive 15 seconds in Normal Mode.'};
let claimed=false,firstTrySent=false;function progress(){const awards=Object.fromEntries(Object.entries(ARCANA_WEEKLY.counts({pig:claimed?1:0})).map(([id,count])=>[id,{count,firstAt:count?now:null,lastAt:count?now:null}]));const receipt={eventId:event.id,gameId:event.gameId,missionId:event.missionId,tier:event.tier,claimedAt:now};return {schemaVersion:1,usernameKey:'tester',serverTime:Date.now(),activeClaim:claimed?receipt:null,awards};}
window.fetch=async(url,opts)=>{calls.push([url,opts.method]);if(url.endsWith('/current'))return Response.json({schemaVersion:1,event});if(url.endsWith('/status'))return Response.json({api_version:1,mission_count:172,claims_enabled:true,first_try_enabled:true});if(url.includes('/participation?'))return Response.json(progress());if(url.endsWith('/claims')){const alreadyClaimed=claimed;firstTrySent=JSON.parse(opts.body).firstTry===true;claimed=true;const p=progress();return Response.json({...p,claim:p.activeClaim,alreadyClaimed});}throw Error('unexpected fetch');};
'''
script=fixture+source+'\nfunction action(s){let [cmd,arg]=s.split(\':\');'+act+'routes.push(s);}\n'+weekly+'\ndocument.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(b&&!b.disabled)action(b.dataset.act)});render();'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,height in [(1200,850),(390,844),(844,390)]:
        pg=browser.new_page(viewport={'width':width,'height':height},has_touch=width<500,is_mobile=width<500);pg.set_default_timeout(5000)
        errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
        header=(root/'index.html').read_text().split('<body>',1)[1].split('</header>',1)[0]+'</header>';pg.set_content('<meta name="viewport" content="width=device-width,initial-scale=1">'+header+'<div id="app"></div>');pg.add_style_tag(content=(root/'Companion Files/styles.css').read_text());pg.add_script_tag(content=(root/'Companion Files/weekly-quests.js').read_text());pg.add_script_tag(content=script)
        def click(act):pg.locator(f'[data-act="{act}"]').click()
        banner=pg.locator('#weekly-header-banner')
        banner.locator('[data-act="weekly-play"]').wait_for();assert pg.evaluate('calls.length')==2
        assert 'Weekly Pig Pursuit' in banner.inner_text() and '15 seconds' in banner.inner_text()
        assert 'Keep those pesky pigs' in banner.inner_text()
        assert banner.evaluate('e=>e.getBoundingClientRect().right<=innerWidth&&e.getBoundingClientRect().left>=0')
        assert banner.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        if width>880:
            assert banner.evaluate('e=>Math.abs(e.getBoundingClientRect().left+e.clientWidth/2-innerWidth/2)<3')
        else:
            assert banner.evaluate('e=>e.getBoundingClientRect().top>=document.querySelector(".header-right").getBoundingClientRect().bottom-1')
        pg.emulate_media(reduced_motion='reduce')
        assert banner.evaluate('e=>getComputedStyle(e).animationName')=='none'
        pg.emulate_media(reduced_motion='no-preference')
        assert banner.evaluate('e=>getComputedStyle(e,"::after").animationName')=='weekly-shimmer'
        # Promotion follows every page until the quest starts; opening the details also remains possible.
        pg.evaluate('page("debuff")');banner.locator('[data-act="weekly-play"]').wait_for()
        pg.evaluate('page("vault")');pg.locator('#weekly-quest-panel [data-act="weekly-book"]').click()
        pg.locator('#weekly-book-panel .weekly-username').fill('Tester');pg.locator('#weekly-book-panel [data-act="weekly-sync"]').click();pg.locator('#weekly-book-panel [data-act="weekly-claim"]').wait_for();assert pg.evaluate('saved.characterName')=='Tester';assert pg.evaluate('queue.length')==0
        click('achievement-book-close');pg.evaluate('page("content")')
        banner.locator('[data-act="weekly-play"]').click();pg.wait_for_function('routes.includes("hub:pig")&&state.arcana==="ek"');assert pg.evaluate('configured.mode')=='normal';assert pg.evaluate('weeklyTracker.record(event).attempts')==0
        banner.locator('[data-act="weekly-book"]').wait_for();assert 'In progress' in banner.inner_text()
        assert pg.evaluate('weeklyTracker.begin("pig",{mode:"hard"})===null');assert pg.evaluate('(()=>{let t=weeklyTracker.begin("pig",{mode:"normal"});return weeklyTracker.result(t,{survivalSeconds:15})})()')
        pg.evaluate('page("debuff")');banner.locator('[data-act="weekly-book"]').click();assert pg.evaluate('state.page')=='vault';assert pg.locator('#weekly-quest-panel [data-act="weekly-play"]').count()==0
        assert pg.locator('.chronicle-cover h2').inner_text()=='Weekly';pg.locator('#weekly-book-panel').get_by_text('Attempts:',exact=False).wait_for();assert 'Attempts: 1' in pg.locator('#weekly-book-panel').inner_text();assert pg.locator('#weekly-first-try').count()==0
        click('weekly-claim');pg.locator('#weekly-book-panel').get_by_text('Completed',exact=True).last.wait_for();assert pg.evaluate('saved.weeklyProgress.awards["weekly-total"].count')==1;assert pg.evaluate('firstTrySent');assert pg.evaluate('queue.length')==2;assert 'Completed' in banner.inner_text()
        click('achievement-book-shelf');shelf=pg.locator('[data-act="achievement-book-filter:weekly"]');assert shelf.is_visible();shelf.click();assert pg.locator('.chronicle-cover h2').inner_text()=='Weekly'
        pg.evaluate('achBookNavigate(achievementBookModel.pages.findIndex(p=>p.section==="weekly"&&p.grade===1))');item=pg.locator('[data-act="catalog-details:weekly-game-pig"]');assert '×1' in item.inner_text();item.click();assert '×1' in pg.locator('.achievement-book-detail-page').inner_text()
        assert pg.locator('.chronicle-spread').evaluate('e=>e.scrollWidth<=e.clientWidth+1');click('achievement-book-close');assert not errors,errors
        print(f'PASS {width}x{height}: Weekly banner activation, correct settings, tracked first try, book reference, claim, expanded catalog and stack count',flush=True);pg.close()
    browser.close()
