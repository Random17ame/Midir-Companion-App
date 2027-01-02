'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),ctx={window:{}};
for(const file of ['skill-use-rules.js','analysis.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',file),'utf8'),ctx);
const T=ctx.window.MIDIR_PERSONAL_TIMING;
const player={entityId:'remote',skills:[{skillId:59060,name:'Ignis Plume'},{skillId:59061,name:'Aqua Volley'},{skillId:21001,name:'Magnum Shot'},{skillId:59063,name:'Terra Scourge'}],conditions:[]};
const a={key:'one',start:0,end:60,duration:60,targetIds:['boss']};
const hit=(skillId,t,playerId='remote')=>({skillId,relativeMs:t*1000,damage:100,playerId,targetId:'boss'});
const report={players:[player],damageHitEvents:[hit(59060,1),hit(59060,1.1),hit(59060,7),hit(59060,15),hit(59060,24),hit(21001,2),hit(21001,3),hit(21001,12),hit(59063,2),hit(59060,30,'someone else'),hit(59060,62)],skillUseEvents:[{playerId:'recorder',skillId:59060,relativeMs:2000}]};
const floors={'Ignis Plume':6,'Magnum Shot':0,'Terra Scourge':24},eligible=n=>n!=='Terra Scourge';
let rows=T.attempt(report,player,a,floors,eligible);
const ign=rows.find(x=>x.name==='Ignis Plume'),mag=rows.find(x=>x.name==='Magnum Shot');
assert.equal(ign.times.join(','),'1,7,15,24');assert.equal(ign.best,6);
assert.equal(mag.best,1);assert.equal(mag.held,false);assert.equal(mag.times.join(','),'2,3,12');assert(!rows.some(x=>x.name==='Terra Scourge'));
const best=T.merge(new Map(),rows),comp=T.compare(rows,best);assert.equal(comp.find(x=>x.id===ign.id).late.map(x=>x.seconds).join(','),'9');assert(rows.transitions.length>0);
const pair=rows.transitions.find(x=>x.name==='Magnum Shot → Ignis Plume');assert(pair);const links=T.compare(rows.transitions,T.merge(new Map(),rows.transitions));assert(links.some(x=>x.id===pair.id));
const shifted={...player,conditions:[{conditionId:487,start:6,end:25}]};
rows=T.attempt(report,shifted,a,floors,eligible);assert.equal(rows.find(x=>x.id===ign.id).best,null);assert(T.shiftUsed(report,shifted,a));
assert(!T.shiftUsed(report,player,a));assert(T.shiftUsed({...report,skillUseEvents:[{playerId:'remote',skillId:58005,relativeMs:10000}]},player,a));
assert(!T.ordinary({interruptions:[7],shifts:[]},1,7));
const legacy={...player,damageEvents:[{time:1,skills:[{skillId:59060,hits:3}]},{time:7,skills:[{skillId:59060,hits:2}]},{time:16,skills:[{skillId:59060,hits:2}]}]};
rows=T.attempt({players:[legacy]},legacy,a,floors,eligible);assert.equal(rows.find(x=>x.id===ign.id).times.join(','),'1,7,16');
const src=fs.readFileSync(path.join(root,'Companion Files/app.js'),'utf8');
assert(src.includes("companionPrefs().secretSauce?html.replace('<section class=\"card\"><h2>Skill Knowledge</h2>',personalTimingMarkup()"));
assert(src.includes('reportDetailsDeferred?await readIndexedDetail(entry):entry'));assert(src.includes('PERSONAL_ROTATION_SKILLS'));
assert(src.includes("as:['Ignis Plume','Aqua Volley','Tri-Assault','Magnum Shot']"));
assert(!src.slice(src.indexOf('function personalTimingContent'),src.indexOf('function personalTimingMarkup')).match(/\b(observed|verified|assumed)\b/i));
console.log('PASS personal timing: damage-based use grouping, zero-cooldown transitions, strict 2s boundary, legacy buckets, Time Shift, scoped UI');
// Execute the actual private panel and its async controller using UI/storage doubles.
(async()=>{
 const block=src.slice(src.indexOf('// 0.4.70 — compact, local'),src.lastIndexOf('\ncompanionApplyAppearance();\nrender();'));
 const host={innerHTML:''},hooks={},entry={...report,id:'r1',importedAt:123,provenance:'companion-v1',damageHitSchemaVersion:1,targetScope:'all-targets',playerScope:'all',targets:[{entityId:'boss',raceId:999,firstSeen:0,lastSeen:60,hp:[{time:0,currentHp:100,maxHp:100},{time:15,currentHp:75,maxHp:100},{time:30,currentHp:50,maxHp:100},{time:45,currentHp:25,maxHp:100},{time:60,currentHp:0,maxHp:100}],conditions:[{conditionId:1166,start:1,end:20,attackerId:'remote'}]}],encounters:[{id:'one',label:'Gate 1',start:0,end:60,entityIds:['boss'],completion:'observed-zero-hp'}]};
 const s={arcana:'as',characterName:'Tester',page:'rotation',reports:[entry]};
 let active=true,readCount=0,releaseRead=null;
 const ui={window:ctx.window,state:s,rotationView:'reference',companionPrefs:()=>({secretSauce:active}),
  $:id=>id==='personal-timing-content'?host:null,esc:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;'),rhTrackTitle:n=>n,
  RH_EXTRA_COOLDOWNS:{},RH_MIN_COOLDOWNS:{as:floors},readIndexedDetail:async e=>{readCount++;if(releaseRead)await releaseRead;return e;},reportDetailsDeferred:true,
  reportStorageReady:Promise.resolve(),chosenPlayer:()=>player,rhEncounterArcana:()=>({arc:'as'}),achDateOrder:e=>e.importedAt,
  document:{addEventListener:(e,fn)=>hooks[e]=fn},render:()=>{},referencePage:()=>'<div>Games</div><section class="card"><h2>Skill Knowledge</h2></section>',Date};
 ui.window.MIDIR_BUNDLE={pause:()=>Promise.resolve()};
 vm.runInNewContext(block+';this.scan=personalTimingScan;this.select=personalTimingSelect;this.panel=personalTimingContent;this.ref=()=>referencePage();this.redraw=()=>render();',ui);
 assert.match(ui.ref(),/Games.*Personal Combat Analysis.*Skill Knowledge/);assert.equal(readCount,0,'reference page does not read full report');
 await ui.scan();assert.equal(readCount,1);assert.match(host.innerHTML,/Ignis Plume/);assert.match(host.innerHTML,/Not used/);assert.doesNotMatch(host.innerHTML,/Terra Scourge/);
 await ui.select(0);assert.equal(readCount,2);assert.match(host.innerHTML,/Longer rotation transitions/);
 const click=view=>hooks.click({target:{closest:()=>({dataset:{personalTiming:view}})}});click('view-debuffs');assert.match(host.innerHTML,/Damage Amp/);assert.match(host.innerHTML,/31.7%/);assert.doesNotMatch(host.innerHTML,/Longer rotation transitions/);assert.equal(readCount,2);await ui.select(0);assert.match(host.innerHTML,/Damage Amp/);click('view-comparison');assert.match(host.innerHTML,/Your damage \/ min/);assert.match(host.innerHTML,/Import another matching encounter/);assert.match(host.innerHTML,/HP window/);hooks.change({target:{value:'999:100-75',matches:q=>q==='[data-personal-run-window]'}});assert.match(host.innerHTML,/100% → 75%/);click('view-skills');assert.match(host.innerHTML,/Longer rotation transitions/);
 active=false;assert.doesNotMatch(ui.ref(),/Personal Combat Analysis/);ui.redraw();
 active=true;let resolve;releaseRead=new Promise(r=>resolve=r);const pending=ui.scan();await Promise.resolve();await Promise.resolve();s.page='vault';ui.redraw();resolve();await pending;s.page='rotation';assert.match(ui.panel(),/Review encounter/);assert.doesNotMatch(ui.panel(),/Ignis Plume/);
 console.log('PASS personal panel: gated placement, lazy detail reads, encounter selector, rendered data, navigation cancellation');
})().catch(e=>{console.error(e);process.exitCode=1;});
