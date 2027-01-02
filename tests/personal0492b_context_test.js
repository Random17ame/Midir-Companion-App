'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),A=require('assert/strict');
const root=path.join(__dirname,'..','Companion Files'),cx={window:{}};
for(const f of ['skill-use-rules.js','analysis.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),cx);
const T=cx.window.MIDIR_PERSONAL_TIMING,D=cx.window.MIDIR_DEBUFF_TIMELINE;
const p={entityId:'p',name:'Player',skills:[{skillId:21001,name:'Magnum Shot'},{skillId:59060,name:'Ignis Plume'}],conditions:[{conditionId:5,start:108,end:112},{conditionId:1,start:110,end:114},{conditionId:266,start:113,end:115}],deathTimes:[116],reviveTimes:[118],health:{hp:[{time:100,currentHp:100,maxHp:100},{time:110,currentHp:-10,maxHp:100},{time:114,currentHp:70,maxHp:100},{time:118,currentHp:100,maxHp:100}]}};
const party={entityId:'q',name:'Party',conditions:[]};
const a={start:100,end:130,targetIds:['b'],key:'canonical:x'};
const hit=(t,skillId=21001,targetId='b',playerId='p',extra={})=>({relativeMs:t*1000,skillId,targetId,playerId,damage:100,...extra});
const r={players:[p,party],playerScope:'all',targets:[{entityId:'b',name:'Boss',firstSeen:100,lastSeen:130,hp:[{time:100,currentHp:100,maxHp:100},{time:105,currentHp:90,maxHp:100},{time:115,currentHp:70,maxHp:100},{time:120,currentHp:60,maxHp:100}]}],damageHitEvents:[hit(101),hit(101.01,21001,'add'),hit(101.6),hit(102.2),hit(105),hit(115),hit(120),hit(120.6),hit(121.2),hit(102,59060),hit(109,59060),hit(120,59060)]};
let rows=T.attempt(r,p,a,{'Magnum Shot':0,'Ignis Plume':6}),best=T.merge(new Map(),rows),row=T.compare(rows,best).find(x=>x.name==='Magnum Shot');
A.equal(row.times.length,8);A(Math.abs(row.reference-.6)<1e-6);
const gap=row.late.find(x=>x.start===5&&x.end===15);A(gap);A.equal(gap.bossHp[0].start,90);A.equal(gap.bossHp[0].end,70);A.equal(gap.playerHp.end,70);
A.equal(gap.statuses.find(x=>x.id==='Crystallization').seconds,4);A.equal(gap.statuses.find(x=>x.id==='Deadly').seconds,4);A.equal(gap.statuses.find(x=>x.id==='Stun').seconds,2);
const death=row.late.find(x=>x.start===15&&x.end===20);A(death&&!death.baseline);A.equal(death.statuses.find(x=>x.id==='Dead').seconds,2);
const shifted={...p,conditions:[...p.conditions,{conditionId:487,start:104,end:116}]};
rows=T.attempt(r,shifted,a,{'Magnum Shot':0,'Ignis Plume':6});A(!rows.find(x=>x.name==='Magnum Shot').intervals.some(x=>x.start===5&&x.end===15));
const old={...r,targets:[{...r.targets[0],hp:[]}],players:[{...p,health:undefined,conditions:[],deathTimes:[],reviveTimes:[]},party]};
rows=T.attempt(old,old.players[0],a,{'Magnum Shot':0});A.equal(rows.find(x=>x.name==='Magnum Shot').intervals[0].bossHp.length,0);
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
const UI={personalLabel:x=>x,esc:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;')};
vm.runInNewContext(app.slice(app.indexOf('function personalIntervalSeconds'),app.indexOf('function personalTimingContent'))+';this.list=personalIntervalList;',UI);
const html=UI.list([gap,death],row.reference,1);A.match(html,/Boss HP: 90.0% → 70.0%/);A.match(html,/Crystallization/);A.match(html,/Deadly/);A.match(html,/More intervals/);A.match(html,/Encounter interruption/);
A.match(app,/class="personal-analysis-refresh"[^\n]+aria-label=/);A.match(css,/\.personal-analysis-tabs\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
const ent=(entityId,name,raceId,ownerId,at,extra={})=>({entityId,name,raceId,raceName:'',ownerId,entityType:2,ownershipAmbiguous:false,firstObservedAt:at,lastObservedAt:at,...extra});
const c=(conditionId,start,end,attackerId=null)=>({conditionId,start,end,attackerId});
const long={...r,ownedEntitiesSchemaVersion:1,ownedEntityEvidence:'recorded',ownedEntities:[
 ent('f','Named fox',490345,'p',1),ent('f2','',490346,null,245),ent('named','Friend anchor',490253,'q',243),
 ent('f3','Another fox',490347,'p',490),
 ent('conflict','',490346,null,700),ent('n1','One',490253,'p',699),ent('n2','Two',490253,'q',701),
 ent('cart','Cart',490288,'q',246)
],targets:[{entityId:'b',name:'Boss',conditions:[c(716,2,800),c(1094,100,800,'p'),c(1093,104,800),c(598,4,800,'cart')]}],damageHitEvents:[]};
let result=D.analyze(long,{start:0,end:800,targetIds:['b']},p),lane=id=>result.lanes.find(x=>x.id===id);
A.equal(lane('petamp').events[0].start,2);A.equal(lane('petamp').events[0].actor,'p');A.equal(lane('petamp').events.find(e=>e.start===245).actor,'q');A.equal(lane('petamp').events.find(e=>e.start===245).sourceKind,'friend-summon');A.equal(lane('petamp').events.find(e=>e.start===490).actor,'p');A(!lane('petamp').events.some(e=>e.start===700));A.equal(lane('petamp').missingRefreshes,1);A.equal(lane('kart').events.length,1);
A.equal(lane('peel').events.length,1);A.equal(lane('peel').events[0].actor,'p');A.equal(lane('peel').events[0].statuses.length,2);
// A named pet with known race but missing exact hit identity can still refresh.
const damaged={...long,ownedEntities:[],targets:[{entityId:'b',conditions:[c(716,2,800)]}],damageHitEvents:[hit(2,9999,'b','p',{petRaceId:490345}),hit(245,9999,'b','p',{petRaceId:490345}),hit(490,9999,'b','q',{petRaceId:490346}),hit(740,9999,'b','q',{petRaceId:490346})]};
result=D.analyze(damaged,{start:0,end:800,targetIds:['b']},p);A.equal(lane('petamp').missingRefreshes,0);A.equal(lane('petamp').refreshes,3);A.equal(lane('petamp').events.at(-1).actor,'q');
console.log('PASS fast same-target shots, splash deduplication, boss/player HP, status overlaps, death/shift handling, context UI, Foxyquin race IDs, friend-summon attribution, four-second peel pairing, ambiguous owners, distinct unnamed damage bursts');
