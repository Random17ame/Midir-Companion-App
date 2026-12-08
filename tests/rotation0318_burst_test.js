'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.resolve(__dirname,'..'),base=path.join(root,'Companion Files');
const app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const state={characterName:'Tester',arcana:'dd',reports:[],burstComparisons:[]},cx={window:{},state,console};vm.createContext(cx);
for(const file of ['skill-evidence.js','skill-use-rules.js','burst-comparison.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),cx);
vm.runInContext(app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\nthis.api={rhBuild,rhEligible,rhOverrideOverlaps,rhArcana};',cx);
const {rhBuild:build,rhEligible:eligible,rhOverrideOverlaps:overlap,rhArcana}=cx.api,m=cx.window.MIDIR_BURST_COMPARISON;
const at=1700000100000,session=at-100000;
const make=(opts={})=>({windowSeconds:30,arcanaName:'Dark Diviner',players:[{name:'Tester',arcanaName:'Dark Diviner',sessionStartMs:session,sessionId:'fixture',startMs:at,skills:[{id:99887,name:'Fireball'},{id:99888,name:'Flare'}],events:Array.from({length:30},(_,i)=>({kind:'hit',t:i*1000,skillId:99887,damage:i<10?200:100,critical:false,excluded:i===0})),context:{targets:[{raceId:7603,name:'Boss'}]},...opts}]});
function set(data,id='a'){m.cache.set(id,data);state.burstComparisons.push({id,name:id});}
function read(p){return m.read(JSON.stringify(p));}
function clear(){m.cache.clear();state.burstComparisons=[];state.reports=[];state.characterName='Tester';state.arcana='dd';}
clear();const ts=read(make({timeShiftCategory:'with-time-shift',timeShift:{conditionIntervals:[[at-1000,at+20000]],usesAtMs:[at-1000]},context:{playerConditions:[{id:487,activeMs:20000}],targets:[{raceId:7603,name:'Boss'}]}}));set(ts);
let r=build();assert(r.best[10]&&r.best[30]&&!r.best[60]);assert(r.repeatable[10]&&r.repeatable[10].start===20);assert(!r.repeatable[30]&&!r.repeatable[60]);assert.equal(r.best[30].details.length,30);assert.equal(ts.players[0].hits.length,30);assert.equal(r.best[30].gate,3);assert.equal(r.best[30].r.burstWindow,true);assert(!build(false).best[10]);assert(!eligible('sg').length);assert.equal(state.reports.length,0);
// Different export name, same evidence does not add reference weight.
set(ts,'duplicate');assert.equal(eligible().length,1);assert.equal(build().baseline.get('99887').value,r.baseline.get('99887').value);
clear();set(read(make()));r=build();assert(r.repeatable[30]&&r.repeatable[10]&&!r.best[60]);assert(Math.abs(r.best[30].score-4000)<1e-6);
// Legacy normalized data lost conditions; reimport needed for repeatability.
const old=read(make());delete old.rotationEvidenceVersion;clear();set(old);r=build();assert(r.best[30]&&!r.repeatable[10]);
clear();set(read(make({timeShiftCategory:'with-time-shift'})));assert(!build().repeatable[10]);
clear();set(read(make({context:{playerConditions:[{id:428,activeMs:1000}]}})));assert(!build().repeatable[10]);
// Full report wins duplicate coverage; 60s comes only from full evidence.
clear();set(ts);const player={name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99887',name:'Fireball'}],conditions:[{conditionId:487,start:99,end:120}]};const report={id:'full',name:'full',sessionStart:session/1000,players:[player],targets:[],encounters:[{label:'Boss',start:0,end:180,entityIds:['boss']}],damageHitEvents:ts.players[0].hits.map(h=>({playerId:'p',targetId:'boss',skillId:h.skillId,relativeMs:100000+h.t,damage:h.damage,critical:h.critical})),skillUseEvents:[{playerId:'p',skillId:'58005',relativeMs:99000}]};state.reports=[report];assert.equal(eligible().length,1);assert.equal(build().best[30].r.id,'full');assert(build().best[60]);assert(build().repeatable[30]);
// A matching full report with missing Time Shift conditions still receives the
// confirmed interval for live analysis only. Stored source remains unchanged.
player.conditions=[];report.skillUseEvents=[];r=build();assert(r.repeatable[10]&&!overlap([{start:99,end:120}],r.repeatable[10].start,r.repeatable[10].start+10));assert.equal(player.conditions.length,0);assert.equal(report.skillUseEvents.length,0);
// Two distinct overlapping windows never splice into a longer candidate; repeated hits have one baseline weight.
clear();const a=read(make()),b=read(make({startMs:at+10000,events:Array.from({length:30},(_,i)=>({kind:'hit',t:i*1000,skillId:99887,damage:i<20?100:300,critical:false}))}));set(a);set(b,'b');r=build();assert(!r.best[60]);assert.equal(r.baseline.get('99887').value,175); // 10*200+20*100+10*300 /40
console.log('PASS synthetic burst rotation: 10/30/60 scope, exact expiry, marker with interval, dedup, player/Arcana scope, unresolved timing, archive isolation, ignored excluded tag');
for(const filename of process.argv.slice(2)){
 clear();const data=m.read(fs.readFileSync(filename,'utf8'),path.basename(filename));set(data);
 for(const p of data.players){state.characterName=p.name;state.arcana=rhArcana(p.arcana||data.arcana);r=build();assert(r.best[10]&&r.best[30]&&!r.best[60],p.name+' peak');assert(!r.repeatable[30]&&!r.repeatable[60],p.name+' 30s');if(r.repeatable[10])assert(!overlap(r.repeatable[10].overrideIntervals,r.repeatable[10].start,r.repeatable[10].start+10));assert(p.timeShift.conditionIntervals.length);console.log(p.name,'recorded',Math.round(r.best[10].score),Math.round(r.best[30].score),'cooldown-aware 10s',r.repeatable[10]?`${r.repeatable[10].start.toFixed(3)}–${(r.repeatable[10].start+10).toFixed(3)} (${Math.round(r.repeatable[10].score)})`:'none');}
 console.log('PASS actual comparison:',data.arcana,data.players.length,'players');
}
