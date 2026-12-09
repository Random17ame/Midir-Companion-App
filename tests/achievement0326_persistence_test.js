'use strict';
// Production scoring/projection and SHA-256-backed cache in independent VM runtimes.
// Browser storage is instrumented, not native. The cache is disposable.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto'),path=require('path');
const base=path.join(__dirname,'../Companion Files'),app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const key='midir-companion-derived-awards-v1',storage=new Map();let quotaFail=false;
const clone=x=>JSON.parse(JSON.stringify(x));
const original={characterName:'Tester',arcana:'dd',reports:[{id:'r',sessionStart:1700000000,provenance:'companion-v1',players:[{name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99887',name:'Fireball'}],conditions:[{conditionId:487,start:0,end:15},{conditionId:680,start:0,end:30}]}],targets:[{entityId:'boss',raceId:7603,firstSeen:0,lastSeen:30,seenAppear:true,conditions:[{conditionId:803,start:2,end:12}]}],encounters:[{id:'e',label:'Midir the Beloved',start:0,end:30,entityIds:['boss'],completion:'observed-zero-hp',phases:[{raceId:7603}]}],damageHitSchemaVersion:1,damageHitEvents:Array.from({length:30},(_,i)=>({playerId:'p',targetId:'boss',skillId:'99887',relativeMs:i*1000,damage:2000000,critical:false})),skillUseEvents:[]}],burstComparisons:[],achievementCombatFacts:{}};
function runtime(input=original,{deferred=false,order={full:['f1','o1'],quick:[]}}={}){
 const state=clone(input);let calls=0,hashes=0,saves=0,reads=0;const cx={state,console,window:{MIDIR_SG_OATH:{exportState:()=>({checklist:{order}})}},companionPrefs:()=>({secretSauce:true}),save:()=>{saves++;return true},chosenPlayer:r=>r.players?.find(p=>p.name===state.characterName),reportDbReady:true,reportDetailsDeferred:deferred,reportStorageBlocked:false,localStorage:{getItem:k=>{reads++;return storage.get(k)||null},setItem:(k,v)=>{if(quotaFail)throw Error('quota');storage.set(k,v)}},archiveDigest:async value=>{hashes++;return crypto.createHash('sha256').update(value).digest('hex')}};
 vm.createContext(cx);for(const file of ['skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),cx);
 vm.runInContext(app.slice(app.indexOf('function hpIntervals('),app.indexOf('function awardFor('))+'\n'+app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\n'+app.slice(app.indexOf('const achievementKinds='),app.indexOf('function achievementCatalogHtml'))+'\nconst actualCombat=achCombat;achCombat=function(){count();return actualCombat()};this.api={prepare:achPreparePersistentProjection,project:achImportedProjection,persist:achPersistProjection,invalidate:achInvalidateDerived,allowed:achProjectionAllowedRows};',Object.assign(cx,{count:()=>calls++}));
 return {cx,state,api:cx.api,calls:()=>calls,hashes:()=>hashes,saves:()=>saves,reads:()=>reads};
}
const sorted=x=>clone(x).sort((a,b)=>a[0].localeCompare(b[0]));
(async()=>{
 const cold=runtime();await cold.api.prepare();assert.equal(cold.hashes(),0,'no pre-render fingerprint without cache');const rows=cold.api.project();assert(rows.length>0);assert(rows.some(x=>x[0]==='coord-both'&&x[1]===1700000000000));await cold.api.persist(rows);assert.equal(cold.calls(),1);const raw=storage.get(key);assert(raw.length<32768);assert(!raw.includes('damageHitEvents'));assert(!raw.includes('Tester'));
 const warm=runtime(cold.state);await warm.api.prepare();assert.deepEqual(sorted(warm.api.project()),sorted(rows));assert.deepEqual(sorted(warm.api.project()),sorted(rows));assert.equal(warm.calls(),0,'warm cache must bypass scoring and date replay');assert.equal(warm.saves(),0);
 // Changes that do not alter file IDs, hit counts or player counts must miss on reload.
 const changed=clone(cold.state);changed.reports[0].damageHitEvents[0].damage=123;let r=runtime(changed);await r.api.prepare();r.api.project();assert.equal(r.calls(),1);
 storage.set(key,raw);const dated=clone(cold.state);dated.reports[0].sessionStart-=86400;r=runtime(dated);await r.api.prepare();assert(r.api.project().some(x=>x[0]==='coord-both'&&x[1]===1699913600000));assert.equal(r.calls(),1);
 storage.set(key,raw);r=runtime(cold.state,{order:{full:['o1'],quick:[]}});await r.api.prepare();r.api.project();assert.equal(r.calls(),1);
 storage.set(key,raw);const facts=clone(cold.state);facts.achievementCombatFacts.extra={value:1};r=runtime(facts);await r.api.prepare();r.api.project();assert.equal(r.calls(),1);
 storage.set(key,raw);const renamed=clone(cold.state);renamed.characterName='Other';r=runtime(renamed);await r.api.prepare();r.api.project();assert.equal(r.calls(),1);
 for(const mutate of [o=>{o.rules='previous'},o=>{o.rows[0][1]=1700010000000},o=>{o.rows.push(['local-fake',null]);o.checksum=crypto.createHash('sha256').update(JSON.stringify(o.rows)).digest('hex')},o=>{o.rows.push(o.rows[0]);o.checksum=crypto.createHash('sha256').update(JSON.stringify(o.rows)).digest('hex')}]){const bad=JSON.parse(raw);mutate(bad);storage.set(key,JSON.stringify(bad));r=runtime(cold.state);await r.api.prepare();r.api.project();assert.equal(r.calls(),1);await r.api.persist(r.api.project());}
 storage.set(key,raw);r=runtime(cold.state,{deferred:true});await r.api.prepare();assert.equal(r.hashes(),0);assert.equal(r.reads(),0);
 storage.set(key,raw);r=runtime(cold.state);await r.api.prepare();r.api.invalidate();r.api.project();assert.equal(r.calls(),1,'explicit report mutation invalidates warmed ticket');
 storage.set(key,raw);r=runtime(cold.state);await r.api.prepare();r.state.reports[0]={...r.state.reports[0],sessionStart:1699900000};r.api.project();assert.equal(r.calls(),1);
 await new Promise(setImmediate);
 // Unavailable evidence and quota failures never become authoritative awards or corrupt profile.
 const missing=clone(cold.state);missing.burstComparisons=[{id:'missing'}];r=runtime(missing);await r.api.prepare();const before=storage.get(key);await r.api.persist(r.api.project());assert.equal(storage.get(key),before);
 quotaFail=true;r=runtime(cold.state);r.api.invalidate();const backup=clone(r.state);await r.api.persist(r.api.project());assert.equal(r.state.reports[0].id,backup.reports[0].id);quotaFail=false;
 // Every cached row is validated against imported reward IDs and nullable proven dates.
 assert(!cold.api.allowed([['coord-both','1700000000000']]));assert(cold.api.allowed([['coord-both',null]]));
 console.log('PASS: independent runtimes; warm hit bypasses scoring and date replay; exact content/date/profile/checklist/facts invalidation; corruption, missing evidence, ordinary mode, quota and explicit mutation safeguards. Cache bytes:',raw.length);
})().catch(e=>{console.error(e);process.exitCode=1});
