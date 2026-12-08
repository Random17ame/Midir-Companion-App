'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base=path.join(__dirname,'../Companion Files');
const app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const context={window:{},state:{characterName:'Tester',arcana:'dd',reports:[]},console};vm.createContext(context);
for(const file of ['skill-evidence.js','skill-use-rules.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),context);
vm.runInContext(app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\nthis.api={rhBuild,rhOverrideIntervals,rhOverrideOverlaps};',context);
const {rhBuild:build,rhOverrideIntervals:intervals,rhOverrideOverlaps:overlap}=context.api;
const player={name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99998',name:'Fireball'}],conditions:[]};
const other={name:'Other',entityId:'other',arcana:'Dark Diviner',skills:[],conditions:[]};
const report={id:'report',name:'Fixture',players:[player,other],targets:[{entityId:'boss',conditions:[]}],encounters:[{label:'Boss',start:0,end:180,entityIds:['boss']}],skillUseEvents:[],skillObservations:[],damageHitEvents:[]};
for(let t=10;t<90;t++)report.damageHitEvents.push({playerId:'p',targetId:'boss',skillId:'99998',relativeMs:t*1000,damage:100});
for(let t=110;t<180;t+=3)report.damageHitEvents.push({playerId:'p',targetId:'boss',skillId:'99998',relativeMs:t*1000,damage:100});
context.state.reports=[report];
const normal=build();assert(normal.best[10]&&normal.best[60]&&normal.repeatable[10]&&normal.repeatable[60]);
player.conditions=[{conditionId:487,start:10,end:90,attackerId:null}];
const shifted=build();
for(const seconds of [10,60]){assert.equal(shifted.best[seconds].score,normal.best[seconds].score);assert.equal(shifted.best[seconds].start,normal.best[seconds].start);assert(shifted.repeatable[seconds]);assert(!overlap(intervals(player),shifted.repeatable[seconds].start,shifted.repeatable[seconds].start+seconds));assert(shifted.repeatable[seconds].score<normal.repeatable[seconds].score);assert(shifted.overrideFiltered[seconds]>0);assert.equal(shifted.repeatable[seconds].timeShiftPolicy,3);}
// Recipient identity, not condition source, controls exclusion.
other.conditions=player.conditions;report.targets[0].conditions=player.conditions;player.conditions=[];
const unrelated=build();assert.equal(unrelated.repeatable[60].score,normal.repeatable[60].score);
// A condition covering the whole encounter prevents candidates, not recorded peaks.
player.conditions=[{conditionId:'487',start:-1,end:181}];const covered=build();assert(!covered.repeatable[10]&&!covered.repeatable[60]);assert(covered.best[10]&&covered.best[60]);
// Half-open overlap includes a status that began before the window, excludes touching boundaries.
const span=intervals({conditions:[{conditionId:'487',start:20,end:40},{conditionId:487,start:50,end:50},{conditionId:487,start:null,end:20},{conditionId:487,start:70,end:60},{conditionId:488,start:0,end:100}]});
assert.equal(span.length,2);assert(!overlap(span,10,20));assert(overlap(span,19,21));assert(overlap(span,25,30));assert(!overlap(span,40,50));assert(overlap(span,50,51));assert(!overlap(span,51,60));
// Actor-attributed numeric activation works even without a skill name or status evidence.
player.conditions=[];report.skillUseEvents=[{playerId:'p',skillId:'58005',relativeMs:10000,skillName:''}];const use=build();assert(use.repeatable[60]&&use.repeatable[60].start>70);assert.equal(use.best[60].score,normal.best[60].score);
report.skillUseEvents[0].playerId='other';assert.equal(build().repeatable[60].score,normal.repeatable[60].score);
// Previous encounter activation is still found within existing 60-second lookback.
report.skillUseEvents=[{playerId:'p',skillId:'58005',relativeMs:5000,skillName:''}];report.encounters[0].start=10;assert(build().repeatable[60].start>65);
console.log('PASS Time Shift: status-only 10s/60s, unaffected recorded peaks, clean alternatives, recipient isolation, all-overlap, boundaries, missing name, earlier activation, legacy missing status');
