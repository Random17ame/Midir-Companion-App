'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const folder=path.join(__dirname,'../Companion Files'),cx={window:{},safeNum:Number,atob};
vm.createContext(cx);
for(const f of ['skill-use-rules.js','analysis.js'])vm.runInContext(fs.readFileSync(path.join(folder,f),'utf8'),cx);
const D=cx.window.MIDIR_DEBUFF_TIMELINE,me={entityId:'90071992547409939',name:'Me'},party={entityId:'90071992547409940',name:'Party'};
const ids=['90071992547409951','90071992547409952','90071992547409953','90071992547409954','90071992547409955','90071992547409956','90071992547409957'];
const ent=(entityId,ownerId,name,raceName,extra={})=>({entityId,ownerId,secondaryOwnerId:ownerId,name,raceName,raceId:490431,entityType:2,ownershipAmbiguous:false,firstObservedAt:-10,lastObservedAt:1,evidence:'recorded-entity-identity',...extra});
const entries=[ent(ids[0],me.entityId,'<Pet & One>','Soft Bunbun'),ent(ids[1],party.entityId,'Kart One','Mart Kart'),ent(ids[2],party.entityId,'Cat One','Perspicacious Siamese Purrling'),ent(ids[3],party.entityId,'Ambiguous','Ceraunus',{ownershipAmbiguous:true}),ent(ids[4],me.entityId,'Conflict','Ceraunus',{secondaryOwnerId:party.entityId}),ent(ids[5],party.entityId,'Duplicate','Ceraunus'),ent(ids[5],me.entityId,'Duplicate','Ceraunus'),ent(ids[6],'90071992547409988','Outside roster','Ceraunus')];
const cond=(conditionId,start,attackerId,metadata=null)=>({conditionId,start,end:start+20,attackerId,metadata});
const hit=(playerId,time,petEntityId,petName,petOwnerId=playerId)=>({playerId,relativeMs:time*1000,targetId:'boss',skillId:9999,damage:1,petRaceId:490431,petName,petEntityId,petOwnerId,petEntityName:'Hit label'});
const a={start:0,end:150,targetIds:['boss']},r={playerScope:'all',players:[me,party],ownedEntitiesSchemaVersion:1,ownedEntityEvidence:'recorded',ownedEntities:entries,damageHitSchemaVersion:1,targets:[{entityId:'boss',conditions:[
 cond(392,10,ids[0]), // direct owned entity wins even when the status family differs
 cond(598,20,null,'DURATION:4:5000;MCEOO:8:'+ids[1]+';'),
 cond(913,30,null), // source-less damage fallback
 cond(504,40,ids[3]),cond(504,65,ids[4]),cond(504,85,ids[5]),cond(504,105,ids[6]),
 cond(598,125,me.entityId,'MCEOO:8:'+ids[1]+';'), // conflicting direct player stays authoritative
 cond(598,140,ids[0],'MCEOO:8:'+ids[1]+';') // conflicting entity IDs block
]}],damageHitEvents:[hit(party.entityId,10,ids[2],'Mir Dragon'),hit(me.entityId,20,ids[0],'Mart Kart'),hit(party.entityId,30,ids[2],'Perspicacious Siamese Purrling'),hit(me.entityId,40,null,'Ceraunus'),hit(me.entityId,65,null,'Ceraunus'),hit(me.entityId,85,null,'Ceraunus'),hit(me.entityId,105,null,'Ceraunus')]};
const analyze=x=>D.analyze(x,a,me),events=m=>m.lanes.flatMap(l=>l.events),at=(m,t)=>events(m).find(e=>e.start===t&&e.sourceKind!=='damage-refresh');
let m=analyze(r);
assert.equal(at(m,10).actor,me.entityId);assert.equal(at(m,10).sourceId,ids[0]);assert.equal(at(m,10).sourceName,'<Pet & One>');assert.equal(at(m,10).sourceRace,'Soft Bunbun');assert.equal(at(m,10).skill,'Mir Dragon · Lightning Breath');assert.equal(at(m,10).sourceKind,'entity');
assert.equal(at(m,20).actor,party.entityId);assert.equal(at(m,20).sourceId,ids[1]);assert.equal(at(m,20).sourceName,'Kart One');
assert.equal(at(m,30).actor,party.entityId);assert.equal(at(m,30).sourceName,'Cat One');assert.equal(at(m,30).sourceKind,'damage');
for(const t of [40,65,85,105,140])assert.equal(at(m,t).actor,null);
assert.equal(at(m,125).actor,me.entityId);assert.equal(at(m,125).sourceName,undefined);
const partial=analyze({...r,playerScope:'single'});assert.equal(at(partial,10).actor,me.entityId);assert.equal(at(partial,20).actor,party.entityId);assert.equal(at(partial,30).actor,null);
const legacy=analyze({...r,ownedEntitiesSchemaVersion:null,ownedEntities:[]});assert.equal(at(legacy,10).actor,null);assert.equal(at(legacy,30).actor,party.entityId);assert.equal(m.lanes.reduce((n,l)=>n+l.covered,0),legacy.lanes.reduce((n,l)=>n+l.covered,0));
// Follow-up bursts within an unchanged condition interval are separate
// refreshes, not extra coverage. Distinct pets can refresh independently.
const secondCat=ent('90071992547409960',party.entityId,'Cat Two','Tabby Purrling');
const bx={...r,ownedEntities:[...entries,secondCat],targets:[
 {entityId:'boss',firstSeen:0,lastSeen:100,conditions:[{...cond(913,5,ids[2]),end:90},{...cond(598,5,ids[1]),end:100},{...cond(913,55,ids[2]),end:90}]},
 {entityId:'form2',firstSeen:100,lastSeen:150,conditions:[{...cond(598,101,ids[1]),end:150}]}
],damageHitEvents:[hit(party.entityId,5,ids[2],'Perspicacious Siamese Purrling'),hit(party.entityId,5.2,ids[2],'Perspicacious Siamese Purrling'),
 hit(party.entityId,25,ids[2],'Perspicacious Siamese Purrling'),hit(party.entityId,25.5,ids[2],'Perspicacious Siamese Purrling'),hit(party.entityId,29,ids[2],'Perspicacious Siamese Purrling'),
 hit(party.entityId,25.5,secondCat.entityId,'Tabby Purrling'),hit(party.entityId,55,ids[2],'Perspicacious Siamese Purrling'),hit(party.entityId,56,ids[2],'Perspicacious Siamese Purrling'),
 hit(party.entityId,75,ids[2],'Perspicacious Siamese Purrling'),hit(party.entityId,95,ids[2],'Perspicacious Siamese Purrling'),
 hit(party.entityId,25,ids[1],'Mart Kart'),hit(party.entityId,70,ids[1],'Mart Kart'),{...hit(party.entityId,120,ids[1],'Mart Kart'),targetId:'form2'},
 {...hit(party.entityId,40,ids[2],'Perspicacious Siamese Purrling'),targetId:'unrelated'},
 hit(me.entityId,36,ids[2],'Perspicacious Siamese Purrling',party.entityId)]};
const bm=D.analyze(bx,{...a,targetIds:['boss','form2']},me),bpet=bm.lanes.find(l=>l.id==='pet1'),bkart=bm.lanes.find(l=>l.id==='kart');
assert.deepEqual(Array.from(bpet.events.filter(e=>e.sourceKind==='damage-refresh'),e=>[e.start,e.sourceId]),[[25,ids[2]],[25.5,secondCat.entityId],[75,ids[2]]]);
assert.equal(bpet.covered,85);assert.equal(bpet.refreshes,4);assert.equal(bkart.events.length,2);assert.equal(bkart.refreshes,0);assert.equal(bkart.covered,144);
assert.equal(D.analyze({...bx,playerScope:'single'},{...a,targetIds:['boss','form2']},me).lanes.find(l=>l.id==='pet1').events.filter(e=>e.sourceKind==='damage-refresh').length,0);
console.log('PASS distinct pet damage bursts, separate pet identities, multihit deduplication, recorded refresh deduplication, target boundaries, unchanged coverage and no synthetic Kart Bomb refreshes');
const longA={start:0,end:1000,targetIds:['boss','form2']};
const longR={...r,damageHitEvents:[],targets:[
 {entityId:'boss',firstSeen:0,lastSeen:800,conditions:[{...cond(913,0,ids[2]),end:800},{...cond(1138,0,ids[0]),end:800},{...cond(598,0,ids[1]),end:800},{...cond(1138,240,ids[0]),end:800},{...cond(1138,480,ids[0]),end:800},{...cond(1138,720,ids[0]),end:800}]},
 {entityId:'form2',firstSeen:800,lastSeen:1000,conditions:[{...cond(913,801,ids[2]),end:1000},{...cond(598,801,ids[1]),end:1000}]}
]};
const long=D.analyze(longR,longA,me);
assert.equal(long.lanes.find(l=>l.id==='pet1').missingRefreshes,2);
assert.equal(long.lanes.find(l=>l.id==='petamp').missingRefreshes,0);
assert.equal(long.lanes.find(l=>l.id==='kart').missingRefreshes,0);
assert.equal(long.lanes.find(l=>l.id==='pet1').events.length,2); // no made-up marker timestamps
const tolerance=D.analyze({...longR,targets:[{entityId:'boss',conditions:[{...cond(913,0,ids[2]),end:302}]}]},{start:0,end:302,targetIds:['boss']},me);
assert.equal(tolerance.lanes.find(l=>l.id==='pet1').missingRefreshes,0);
console.log('PASS five-minute upper duration, minimum unassigned refresh count, coarse-second tolerance and no Kart Bomb duration inference');

const app=fs.readFileSync(path.join(folder,'app.js'),'utf8'),worker=fs.readFileSync(path.join(folder,'import-worker.js'),'utf8');
const fn=s=>s.slice(s.indexOf('function cleanExport('),s.indexOf('function parseReport(')).trim();assert.equal(fn(app),fn(worker));
vm.runInContext(app.slice(app.indexOf('function decodeObservationFieldTypes('),app.indexOf('async function filesSelected(')),cx);
const comp={format:'midir-companion',version:1,session:{},players:r.players,targets:r.targets,ownedEntitiesSchemaVersion:1,ownedEntityEvidence:'recorded',ownedEntities:entries};
const imported=cx.cleanExport(comp,{damageHitSchemaVersion:1,damageHitEvents:r.damageHitEvents},'fixture.html');
assert.equal(imported.ownedEntities.length,entries.length);assert.equal(imported.ownedEntities[0].entityId,ids[0]);assert.equal(imported.ownedEntities[0].firstObservedAt,-10);assert.equal(imported.ownedEntities[3].ownershipAmbiguous,true);assert.equal(imported.damageHitEvents[2].petEntityId,ids[2]);assert.equal(imported.damageHitEvents[2].petOwnerId,party.entityId);assert.equal(imported.damageHitEvents[2].petEntityName,'Hit label');
assert.equal(cx.cleanExport({...comp,ownedEntitiesSchemaVersion:2},{},'fixture.html').ownedEntities.length,0);
assert.equal(cx.cleanExport({...comp,ownedEntities:[{...entries[0],entityId:90071992547409951}]},{},'fixture.html').ownedEntities.length,0);
vm.runInContext(app.slice(app.indexOf('function petEvidenceUpgrade('),app.indexOf('function bundleCounts(')),cx);
assert(cx.ownedEvidenceUpgrade({ownedEntities:[]},imported));assert(!cx.ownedEvidenceUpgrade(imported,imported));assert(!cx.ownedEvidenceUpgrade({archiveCompact:true},imported));assert(cx.petEvidenceUpgrade({damageHitEvents:r.damageHitEvents},imported));assert.match(app,/ownerUpgrade=same&&chosen.startAt===identity.startAt&&chosen.endAt===identity.endAt&&ownedEvidenceUpgrade\(prior,r\)/);
const ui={personalLabel:x=>x,personalTimingClock:x=>String(x),esc:x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
vm.runInNewContext(app.slice(app.indexOf('function debuffTimelineMarkup('),app.indexOf('function runComparisonSnapshot('))+';this.markup=debuffTimelineMarkup',ui);
const longHtml=ui.markup(long);assert.match(longHtml,/At least 2 additional refreshes needed/);assert.match(longHtml,/\/ ≥4/);
const html=ui.markup(m);assert.match(html,/&lt;Pet &amp; One&gt; · Soft Bunbun/);assert.match(html,/Kart One · Mart Kart/);assert(!html.includes('<Pet & One>'));assert.doesNotMatch(html,/\b(observed|verified|assumed)\b/i);
console.log('PASS exact owned-entity and Kart metadata attribution, recorded pet names/races, direct player precedence, ambiguity and out-of-roster safeguards, partial reports, legacy fallback, stable coverage, import parity and same-recording ownership upgrades');

// Run the real same-recording import decision with storage doubles, not just
// the helper predicate. Preserve the existing ID and archived/added metadata.
(async()=>{
 const oldIdentity={id:'recording-1',scopeKey:'full',scope:{playerId:null,targetId:null,targetEntityIds:[]},startAt:'start',endAt:'end',payloadHash:'old',exporterVersion:'64.n'};
 const newer={...oldIdentity,payloadHash:'new',exporterVersion:'64.o'};
 const old={...imported,ownedEntities:[],ownedEntitiesSchemaVersion:null,ownedEntityEvidence:null,bundleIdentity:oldIdentity,bundleHistory:[oldIdentity],id:'prior-id',importedAt:7,archived:true,archiveReason:'user',htmlSaved:true,retainOriginalHtml:true};
 const state={reports:[old]},writes=[];
 const mock={window:{},state,reportDetailsDeferred:false,hash:()=>1,bundlePrior:async x=>x,bundleScopeCovers:()=>false,parseRecordingAsync:async()=>structuredClone(imported),MIDIR_BUNDLE:{identify:async()=>newer,sha:async()=> 'new-file'},bundleWriteRecord:async(r,html,prior)=>{writes.push({r,html,prior});state.reports[state.reports.indexOf(prior)]=r;}};
 vm.createContext(mock);vm.runInContext(app.slice(app.indexOf('function bundleHistory('),app.indexOf('function bundleStatus('))+'\n'+app.slice(app.indexOf('async function importVaultReport('),app.indexOf('// Bounded import starts'))+'\nthis.run=importVaultReport;',mock);
 let count=mock.bundleCounts();await mock.run({name:'report.html',html:'new'},count);
 assert.equal(count.revised,1);assert.equal(count.imported,0);assert.equal(state.reports.length,1);assert.equal(state.reports[0].id,'prior-id');assert.equal(state.reports[0].importedAt,7);assert.equal(state.reports[0].archived,true);assert.equal(state.reports[0].archiveReason,'user');assert.equal(state.reports[0].ownedEntities.length,entries.length);assert.equal(state.reports[0].bundleHistory.length,2);assert.equal(writes.length,1);
 count=mock.bundleCounts();await mock.run({name:'report.html',html:'new'},count);assert.equal(count.duplicate,1);assert.equal(writes.length,1);
 state.reports=[old];mock.MIDIR_BUNDLE.identify=async()=>({...newer,endAt:'different'});
 count=mock.bundleCounts();await mock.run({name:'report.html',html:'different'},count);assert.equal(state.reports[0].ownedEntities.length,0);assert.equal(state.reports[0].bundleIdentity.payloadHash,'old');assert.equal(writes.at(-1).html,null);
 console.log('PASS actual same-recording re-import preserves ID, saved metadata and scope; duplicate re-import and changed time bounds do not replace prior evidence');
})().catch(e=>{console.error(e);process.exitCode=1;});
