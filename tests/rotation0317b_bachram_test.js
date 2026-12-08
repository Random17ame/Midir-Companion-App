'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base=path.join(__dirname,'../Companion Files');
const app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const context={window:{},state:{characterName:'Tester',arcana:'dd',reports:[]},console};vm.createContext(context);
for(const file of ['skill-evidence.js','skill-use-rules.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),context);
vm.runInContext(app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\nthis.api={rhBuild,rhOverrideIntervals,rhOverrideOverlaps,rhBachramResets,rhCrossesReset,rhCooldownEvidence};',context);
// Updated for 0.3.17c: the passive condition's onset is a reset, not a ban.
const {rhBuild:build,rhOverrideIntervals:intervals,rhOverrideOverlaps:overlap,rhBachramResets:resets,rhCrossesReset:crosses,rhCooldownEvidence:audit}=context.api;
const player={name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99998',name:'Fireball'}],conditions:[]};
const other={name:'Other',entityId:'other',arcana:'Dark Diviner',skills:[],conditions:[]};
const report={id:'report',name:'Fixture',players:[player,other],targets:[{entityId:'boss',conditions:[]}],encounters:[{label:'Boss',start:0,end:180,entityIds:['boss']}],skillUseEvents:[],skillObservations:[],damageHitEvents:[]};
const hit=(t,skillId='99998')=>({playerId:'p',targetId:'boss',skillId,relativeMs:t*1000,damage:100});
for(let t=10;t<90;t++)report.damageHitEvents.push(hit(t));
for(let t=110;t<180;t+=3)report.damageHitEvents.push(hit(t));
context.state.reports=[report];
const normal=build();assert(normal.best[10]&&normal.best[60]&&normal.repeatable[10]&&normal.repeatable[60]);
player.conditions=[{conditionId:428,start:10,end:90,attackerId:null}];
const boosted=build();
for(const seconds of [10,60]){assert.equal(boosted.best[seconds].score,normal.best[seconds].score);assert.equal(boosted.best[seconds].start,normal.best[seconds].start);const w=boosted.repeatable[seconds];assert(w);assert(!crosses(resets(player),w.start,w.start+seconds));assert.equal(w.score,normal.repeatable[seconds].score);assert.equal(w.timeShiftPolicy,3);assert(w.start>=10&&w.start+seconds<=90,'Active boost remains eligible');}
// Interior reset excludes otherwise superior candidates, with clean alternatives on either side.
player.conditions=[{conditionId:428,start:45,end:95}];const split=build();assert(split.repeatable[60].score<normal.repeatable[60].score);assert.equal(split.best[60].score,normal.best[60].score);assert(split.overrideFiltered[60]>0);assert(!crosses(resets(player),split.repeatable[60].start,split.repeatable[60].start+60));
other.conditions=player.conditions;report.targets[0].conditions=player.conditions;player.conditions=[];assert.equal(build().repeatable[60].score,normal.repeatable[60].score);
player.conditions=[{conditionId:'428',start:-1,end:181}];assert.equal(build().repeatable[60].score,normal.repeatable[60].score);
const points=resets({conditions:[{conditionId:'428',start:20,end:40},{conditionId:428,start:20,end:40},{conditionId:428,start:50,end:50},{conditionId:428,start:null,end:20},{conditionId:428,start:70,end:60},{conditionId:425,start:0,end:100},{conditionId:984,start:0,end:100},{conditionId:428,start:80}]});
assert.deepEqual(Array.from(points),[20,50,80]);assert(!crosses(points,10,20));assert(crosses(points,19,21));assert(!crosses(points,20,30));assert(!crosses(points,25,45));assert(crosses(points,49,51));assert(!crosses(points,50,60));
player.conditions=[{conditionId:425,start:0,end:180},{conditionId:984,start:0,end:180}];assert.equal(build().repeatable[60].score,normal.repeatable[60].score);
player.conditions=[{conditionId:428,start:10,end:90},{conditionId:487,start:105,end:130}];const mixed=build();assert(mixed.best[10]&&mixed.best[60]);for(const n of [10,60]){const w=mixed.repeatable[n];assert(w);assert(!overlap(intervals(player),w.start,w.start+n));assert(!crosses(resets(player),w.start,w.start+n));}
// No new window can straddle a reset when all available hits are in a short encounter.
report.encounters[0].end=10;report.damageHitEvents=[hit(2),hit(5),hit(8)];player.conditions=[{conditionId:428,start:5,end:9}];assert(build().best[10]);assert(!build().repeatable[10]);
// Reset boundary candidates are considered even when no damage occurs at onset.
report.encounters[0].end=18;report.damageHitEvents=[hit(8.01),hit(12),hit(17.99)];player.conditions=[{conditionId:428,start:8,end:18}];const starts=build();assert.equal(starts.repeatable[10].start,8);assert.equal(starts.repeatable[10].score,300);
report.encounters[0].end=20;report.damageHitEvents=[hit(0.01),hit(4),hit(9.99)];player.conditions=[{conditionId:428,start:10,end:19}];const ends=build();assert.equal(ends.repeatable[10].start,0);assert.equal(ends.repeatable[10].score,300);
// A legacy named passive event cannot trigger the Time Shift lookback.
player.conditions=[{conditionId:428,start:0,end:20}];report.skillUseEvents=[{playerId:'p',skillId:'77777',skillName:'Bachram Boost',relativeMs:0}];assert(build().repeatable[10]);
// Direct cooldown audit: a reset allows a new use, not a continuous bypass.
function credit(times,resetTimes,uses=[],name='Shadow Flare',id='99998'){
 const events=times.map(time=>({time,id,hits:1,precise:true}));const part={events,useEvents:uses.map(relativeMs=>({skillId:id,relativeMs})),bachramResets:resetTimes};
 const result=audit(part,new Map([[id,name]]),'dd',()=>null,e=>e.hits);return events.map(e=>result.credits.get(e).credit);
}
assert.deepEqual(credit([1,5,6,14,15,25],[5]),[1,1,0,0,1,1]);
assert.deepEqual(credit([1,5,6,14,15,25],[]),[1,0,0,1,0,1]);
assert.deepEqual(credit([1,5,6,14,15,25],[5],[1000,5000,6000,14000,15000,25000]),[1,1,0,0,1,1]);
assert.deepEqual(credit([4.9,5,5.1,15],[5],[4900,5000,5100,15000]),[1,1,0,1],'Observed activations must not collapse across the reset');
assert.deepEqual(credit([1,5,6,9,10,19,20],[5,10]),[1,1,0,0,1,0,1]);
// Existing DoT may continue after onset; it is not re-cast or granted a new budget by the status alone.
assert.deepEqual(credit([0,4,8,15,16,17,19],[5],[0,17000],'Thunderblight','59041'),[1,1,1,1,1,1,1]);
// Recognition must not merge post-reset hit-inferred or observed uses into the old cooldown.
const rec={players:[{entityId:'p',skills:[{skillId:'99998',name:'Shadow Flare'}]}],damageHitEvents:[hit(1),hit(5),hit(15)],skillUseEvents:[],skillObservations:[]};
const recognize=context.window.MIDIR_SKILL_USES.recognize;
assert.deepEqual(Array.from(recognize(rec,'p'),u=>u.relativeMs),[1000,15000]);
assert.deepEqual(Array.from(recognize(rec,'p',{resetTimes:[5]}),u=>u.relativeMs),[1000,5000,15000]);
rec.damageHitEvents=[];rec.skillUseEvents=[{playerId:'p',skillId:'99998',relativeMs:4950},{playerId:'p',skillId:'99998',relativeMs:5000}];
assert.deepEqual(Array.from(recognize(rec,'p'),u=>u.relativeMs),[4950]);
assert.deepEqual(Array.from(recognize(rec,'p',{resetTimes:[5]}),u=>u.relativeMs),[4950,5000]);
// Ongoing pre-reset DoT retains its original use and budget; no invented use at onset.
rec.players[0].skills=[{skillId:'59041',name:'Thunderblight'}];rec.skillUseEvents=[{playerId:'p',skillId:'59041',relativeMs:0}];rec.damageHitEvents=[hit(1,'59041'),hit(6,'59041'),hit(9,'59041')];
assert.deepEqual(Array.from(recognize(rec,'p',{resetTimes:[5]}),u=>[u.relativeMs,u.hitCount]),[[0,3]]);
console.log('PASS Bachram reset: 10s/60s, exact boundaries, fresh cooldown epoch, repeated resets, no continuous override or named lookback, preserved peaks and Time Shift');
