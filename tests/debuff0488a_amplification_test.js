'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),cx={window:{},safeNum:Number,atob};
for(const f of ['skill-use-rules.js','analysis.js','combat-replay.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'Companion Files',f),'utf8'),cx);
const D=cx.window.MIDIR_DEBUFF_TIMELINE,R=cx.window.MIDIR_COMBAT_REPLAY;
const me={entityId:'111',name:'Me'},party={entityId:'222',name:'Party'},a={start:10,end:100,targetIds:['boss','form']};
const c=(conditionId,start,end,who,sk)=>({conditionId,start,end,attackerId:who.entityId,metadata:'MCDCASI:2:'+sk+';MCDCTROID:8:'+who.entityId+';'});
const h=(skillId,t,who=me,targetId='boss',damage=1,extra={})=>({skillId:String(skillId),relativeMs:t*1000,playerId:who.entityId,targetId,damage,...extra});
const r={players:[me,party],playerScope:'all',damageHitSchemaVersion:1,targets:[
 {entityId:'boss',firstSeen:0,lastSeen:70,conditions:[c(1166,5,60,party,27010),c(426,5,60,party,27010),c(1166,41,60,party,27010),c(426,41,60,party,27010)]},
 {entityId:'form',firstSeen:70,lastSeen:100,conditions:[c(1166,74,90,me,21006)]}
],damageHitEvents:[
 h(21006,8),h(21006,15),h(21006,15.2),h(21006,15.5,party),h(27010,22,me),h(27010,41.4,party),
 h(21006,30,me,'other'),h(21006,32,me,'boss',0),h(21006,34,me,'boss',1,{petEntityId:'pet'}),
 h(21006,61),h(21006,65,me,'form'),h(21006,74.5,me,'form'),h(21006,83,party,'form'),h(27010,91,party,'form')
],skillUseEvents:[{skillId:21006,relativeMs:37000,playerId:me.entityId,targetId:'boss'}]};
const get=r=>D.analyze(r,a,me).lanes.find(x=>x.id==='amplification');
const baseline=get({...r,damageHitEvents:[]}),lane=get(r);
A.equal(lane.covered,baseline.covered);A.equal(lane.uptime,baseline.uptime);A.equal(lane.covered,66);
A.deepEqual(Array.from(lane.events.filter(e=>e.kind==='refresh'),e=>[e.start,e.skillId,e.actor]),[[15,21006,'111'],[15.5,21006,'222'],[22,27010,'111'],[41,27010,'222'],[83,21006,'222']]);
A.equal(lane.events.filter(e=>e.kind==='apply').length,1);A.equal(lane.events.filter(e=>e.kind==='carry').length,1);
A.equal(lane.personal,3);
const partial=get({...r,playerScope:'single'});A.equal(partial.refreshes,lane.refreshes);
const unknown=get({...r,targets:[{entityId:'boss',conditions:[c(1166,5,null,party,27010)]}],damageHitEvents:[h(21006,30)]});A.equal(unknown.refreshes,0);
const replay={debuffs:R.buildDebuffs(r,a,D.analyze(r,a,me))};
const icon=(target,t)=>R.debuffsAt(replay,target,t).find(e=>e.slot==='amplification');
A.equal(icon('boss',5.2).highlight,true);A.equal(icon('boss',7).highlight,false);
A.equal(icon('boss',12.1).highlight,true);A.equal(icon('form',73.1).highlight,true);
A.equal(icon('boss',73.1),undefined);
console.log('PASS Support Shot and Death Mark refreshes in merged intervals, exact target and actor, duplicate suppression, forms, partial reports, misses/pets/gaps excluded, unchanged uptime');
