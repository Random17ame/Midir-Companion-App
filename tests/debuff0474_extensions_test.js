'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'Companion Files'),cx={window:{},safeNum:Number,atob};
vm.createContext(cx);
for(const f of ['skill-use-rules.js','analysis.js'])vm.runInContext(fs.readFileSync(path.join(folder,f),'utf8'),cx);
const D=cx.window.MIDIR_DEBUFF_TIMELINE,A=cx.window.MIDIR_ANALYSIS;
const me={entityId:'90071992547409939',name:'Me',conditions:[{conditionId:78,start:100,end:130},{conditionId:612,start:100,end:130}]},party={entityId:'90071992547409940',name:'Party',conditions:[]};
const a={start:0,end:500,targetIds:['boss']};
const c=(conditionId,start,end,attackerId,metadata)=>({conditionId,start,end,attackerId,metadata});
const hit=(playerId,skillId,time,petRaceId,petName,targetId='boss')=>({playerId,skillId,relativeMs:time*1000,targetId,damage:1,...(petRaceId!=null?{petRaceId,petName}:{})});
const use=(playerId,skillId,time,targetId='boss')=>({playerId,skillId,relativeMs:time*1000,targetId});
const meta=(skill,p)=>'MCDCASI:2:'+skill+';MCDCTROID:8:'+p+';';
const r={players:[me,party],playerScope:'all',damageHitSchemaVersion:1,targets:[{entityId:'boss',conditions:[
 c(1164,1,500,me.entityId,meta(24201,me.entityId)),c(1165,1,500,party.entityId,meta(35024,party.entityId)),
 c(512,180,440,party.entityId),c(515,180,440,party.entityId),c(515,420,499,me.entityId),
 c(1094,110,500,null),c(1093,112,500,null),
 c(912,50,100,null),c(913,120,160,null),c(211,170,190,null),c(504,200,250,'pet-id'),c(1138,260,300,null),c(598,320,350,null),c(392,400,410,'unmatched-pet')
]}],skillUseEvents:[use(me.entityId,26006,250),use(me.entityId,26006,300,'other'),use(party.entityId,26006,405,null)],damageHitEvents:[
 hit(me.entityId,59100,110),hit(party.entityId,9999,50,490384,'Persevering Tabby Purrling'),
 hit(me.entityId,9999,120,490380,''),hit(party.entityId,9999,170,1234,'Bone Dragon'),hit(me.entityId,9999,200,490253,'Ceraunus'),
 hit(party.entityId,9999,260,490432,'Carrot Bunbun'),hit(me.entityId,9999,261,490431,'Soft Bunbun'),hit(party.entityId,9999,320,490287,'Saber X'),
 hit(party.entityId,9999,400,490253,'Ceraunus'),hit(party.entityId,24201,310),hit(party.entityId,35024,350)
]};
let model=D.analyze(r,a,me),lane=id=>model.lanes.find(l=>l.id===id);
assert.equal(model.lanes.length,9);
for(const id of ['physical','magical']){const l=lane(id);assert.equal(l.covered,499);assert.equal(l.extensions,3);assert.deepEqual(Array.from(l.events.filter(e=>e.kind==='extend'),e=>e.start),[180,250,420]);assert.equal(l.events.find(e=>e.start===180).actor,party.entityId);assert(!l.events.some(e=>e.start===300||e.start===405));}
assert.equal(lane('physical').refreshes,1);assert.equal(lane('magical').refreshes,0);assert(!lane('physical').missingExtension);
assert.equal(lane('peel').events.length,1);assert.equal(lane('peel').events[0].skill,'Seal: Fragarach');assert.equal(lane('peel').events[0].actor,me.entityId);assert.equal(lane('peel').events[0].statuses.length,2);assert.equal(lane('peel').covered,388);
assert.equal(lane('pet1').covered,110);assert.deepEqual(Array.from(lane('pet1').events,e=>e.actor),[party.entityId,me.entityId,party.entityId]);assert.equal(lane('pet2').events[0].actor,me.entityId);assert.equal(lane('pet2').events[1].actor,null);assert.equal(lane('petamp').events[0].actor,null);assert.equal(lane('kart').events[0].actor,party.entityId);assert(A.categories.find(c=>c.id==='purr').statuses.includes(913));
const unknown={...r,targets:[{entityId:'boss',conditions:[c(1164,1,500,me.entityId,meta(24201,me.entityId)),c(1093,110,500,null),c(1094,112,500,null)]}],skillUseEvents:[],damageHitEvents:[]};
model=D.analyze(unknown,a,me);assert.equal(lane('physical').missingExtension,true);assert.equal(lane('physical').events.length,1);assert.equal(lane('peel').events.length,1);assert.equal(lane('peel').events[0].actor,null);assert.equal(lane('peel').events[0].kind,'apply');
const brionac={...unknown,players:[{...me,conditions:[]},party],targets:[{entityId:'boss',conditions:[c(1093,110,500,null),c(1094,112,500,null)]}],skillUseEvents:[use(me.entityId,35013,105,me.entityId)],damageHitEvents:[hit(me.entityId,23002,110)]};
model=D.analyze(brionac,a,me);assert.equal(lane('peel').events[0].actor,me.entityId);assert.equal(lane('peel').events[0].skill,'Brionac');
const sequence={...brionac,skillUseEvents:[],damageHitEvents:[hit(me.entityId,23002,109),hit(me.entityId,23002,110),hit(me.entityId,23002,111)]};
model=D.analyze(sequence,a,me);assert.equal(lane('peel').events[0].actor,me.entityId);
model=D.analyze({...sequence,damageHitEvents:[hit(me.entityId,23002,110)]},a,me);assert.equal(lane('peel').events[0].actor,null);
model=D.analyze({...sequence,damageHitEvents:[...sequence.damageHitEvents,hit(party.entityId,23002,109),hit(party.entityId,23002,110)]},a,me);assert.equal(lane('peel').events[0].actor,null);
model=D.analyze({...brionac,playerScope:'single'},a,me);assert.equal(lane('peel').events[0].actor,null);
const app=fs.readFileSync(path.join(folder,'app.js'),'utf8'),worker=fs.readFileSync(path.join(folder,'import-worker.js'),'utf8');
const fn=s=>s.slice(s.indexOf('function cleanExport('),s.indexOf('function parseReport(')).trim();
assert.equal(fn(app),fn(worker),'main and worker parser must match');
vm.runInContext(app.slice(app.indexOf('function decodeObservationFieldTypes('),app.indexOf('async function filesSelected(')),cx);
const imported=cx.cleanExport({format:'midir-companion',version:1,session:{},players:[me,party],targets:r.targets},{damageHitSchemaVersion:1,damageHitEvents:r.damageHitEvents},'fixture.html');
assert.equal(imported.damageHitEvents[1].petRaceId,490384);assert.equal(imported.damageHitEvents[1].petName,'Persevering Tabby Purrling');
vm.runInContext(app.slice(app.indexOf('function petEvidenceUpgrade('),app.indexOf('function bundleCounts(')),cx);
assert(cx.petEvidenceUpgrade({damageHitEvents:[]},imported));assert(!cx.petEvidenceUpgrade(imported,imported));assert(!cx.petEvidenceUpgrade({archiveCompact:true},imported));
assert.match(app,/chosen\.payloadHash===identity\.payloadHash&&petEvidenceUpgrade\(prior,r\)/);
console.log('PASS Fortification and Smokescreen extensions, overlapping action deduplication, unchanged coverage, both Purrling conditions, pet race attribution and ambiguity, paired protection peel, exact basic-hit and Fragarach context, import parity and same-file evidence repair');
