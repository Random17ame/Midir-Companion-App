'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const base=path.resolve(__dirname,'../Companion Files'),app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const cx={window:{},console,achRecordingDate:r=>r.sessionStart==null?null:r.sessionStart*1000,state:{characterName:'Tester',arcana:'dd',reports:[],burstComparisons:[]}};vm.createContext(cx);
for(const f of ['skill-evidence.js','skill-use-rules.js','burst-comparison.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),cx);
vm.runInContext(app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\nthis.api={rhPreciseReference,rhBuild};',cx);
const start=1700000000;
function record(id,seconds,count,damage,{burst=false,crit=false,skill='99887',target='boss',undated=false}={}){
 const time=start+seconds,p={name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:skill,name:'Fireball'}]};
 const r={id,sessionStart:undated?undefined:time,importedAt:(start+100000-seconds)*1000,duration:60,players:[p],targets:[],encounters:[{label:'Boss',start:0,end:60,entityIds:[target]}],damageHitSchemaVersion:1,damageHitEvents:Array.from({length:count},(_,i)=>({playerId:'p',targetId:target,skillId:skill,relativeMs:i*100,damage,critical:crit}))};
 if(burst)Object.assign(r,{burstWindow:true,burstIdentity:String(time*1000),burstOffset:time*1000,recordingDate:undated?null:time*1000});
 return {r,p,precise:true,start:0,end:60,targetIds:[target]};
}
const ref=(rows,skill='99887')=>cx.api.rhPreciseReference(rows,new Set(),new Set()).get(skill);
const a=record('a',0,47,323000),b=record('b',120,3,521000),newer=[record('c',240,17,600000),record('d',360,17,610000),record('e',480,17,620000)];
let v=ref([a,b]);assert.equal(v.n,50);assert.equal(v.d/v.n,334880);
v=ref([a,b,...newer]);assert.equal(v.n,54);assert.equal(v.d,3*521000+17*(600000+610000+620000));
const bOld=record('b-old',-120,3,521000);v=ref([a,bOld,...newer]);assert.equal(v.n,98);assert.equal(v.d,47*323000+17*(600000+610000+620000));
assert.equal(ref([...newer,bOld,a]).d,v.d,'recording date, never import or array order');
const exact=record('exact',240,50,600000);assert.equal(ref([a,b,exact]).n,100,'budget includes equality');
const big=record('big',0,110,300000),second=record('second',120,110,500000),third=record('third',240,40,700000);
v=ref([big,second]);assert.equal(v.n,220);assert.equal(v.d/v.n,400000);v=ref([big,second,third]);assert.equal(v.n,150);assert.equal(v.d,110*500000+40*700000);
const above50=record('above50',0,60,300000);assert.equal(ref([above50,record('sixty',120,60,500000)]).n,120,'dynamic baseline doubles largest above 50');
const dup=record('dup',0,110,300000,{burst:true});assert.equal(ref([dup,big,second]).n,220,'overlapping burst does not increase capacity');
const repeat=record('full-copy',0,110,300000);assert.equal(ref([repeat,big,second]).n,220,'overlapping full export does not increase weight');
const distinct=record('other-target',0,110,300000,{target:'other-boss'});assert.equal(ref([big,distinct]).n,220,'different known targets remain distinct');
const simult=record('sim',0,2,100);simult.r.damageHitEvents[1].relativeMs=0;const simultCopy=record('sim-copy',0,2,100,{burst:true});simultCopy.r.damageHitEvents[1].relativeMs=0;assert.equal(ref([simult,simultCopy]).n,2);
const critical=record('crit',600,10,1000000,{crit:true});v=ref([a,b,...newer,critical]);assert.equal(v.n,54);assert.equal(v.c,10);assert.equal(v.cd,10000000);
const oldUnknown=record('unknown',9999,47,900000,{undated:true});assert.equal(ref([oldUnknown,b,...newer]).n,54,'undated is not made recent by import time');
const unrelated=record('skill2',-200,45,123,{skill:'99888'});assert.equal(ref([unrelated,a,b,...newer],'99888').n,45,'capacity isolated per skill');
cx.state.reports=[a.r,b.r,...newer.map(x=>x.r)];assert.equal(cx.api.rhBuild(false).baseline.get('99887').value,(3*521000+17*(600000+610000+620000))/54);
assert.equal(a.r.damageHitEvents.length,47,'eviction never removes original hits');
// The old recording is more action-dense, even though its damage samples age out.
// Give the newest records sparse valid hits, and the oldest one a dense sequence.
for(const [i,h] of a.r.damageHitEvents.entries())h.relativeMs=i*1000;
for(const r of newer)for(const [i,h] of r.r.damageHitEvents.entries())h.relativeMs=i*3500;
const result=cx.api.rhBuild(false,true),currentRef=(3*521000+17*(600000+610000+620000))/54;
assert.equal(result.baseline.get('99887').value,currentRef);
assert.equal(result.best[10].r.id,'a','old recording can still win using current reference');
assert(Math.abs(result.best[10].score-10*currentRef)<1e-6,'old hits scored at current damage, not raw historic damage');
assert.equal(result.datedScores.get(start*1000).best[10].score,result.best[10].score,'winning date remains original recording date');
console.log('PASS: weighted reference, oldest whole-record eviction, out-of-order imports, inclusive and dynamic caps, duplicate and simultaneous hits, separate crit sums, unknown dates, skill isolation, integrated scoring, original retention');
// A historical large sample cannot indefinitely expand the reference window.
const huge=record('huge',0,400,100),small=Array.from({length:11},(_,i)=>record('small-'+i,120*(i+1),40,200+i));
assert.equal(ref([huge,...small]).n,80,'capacity contracts after largest old recording drops');
assert.equal(ref([huge,...small]).d,40*(209+210),'only newest whole groups remain');
// A new large recording cannot resurrect groups already evicted earlier.
const oldGroups=Array.from({length:3},(_,i)=>record('early-'+i,120*i,40,100+i));
assert.equal(ref([...oldGroups,record('large-late',480,150,900)]).n,230);
// A persisted shortlist is a bounded candidate pool, independent of reference weight.
const ranked=Array.from({length:5},(_,i)=>{const x=record('rank-'+i,i*120,10-i,1000);x.r.bundleFileHash='rank-revision-'+i;for(const [j,h] of x.r.damageHitEvents.entries())h.relativeMs=j*1000;return x;});
cx.state.reports=ranked.map(x=>x.r);
let first=cx.api.rhBuild(false,false,null),firstSaved=JSON.parse(JSON.stringify(first.shortlist));
const sourceIds=(r,bucket)=>Array.from(r.shortlist.rows[bucket]||[],x=>JSON.parse(x.source)[0]);
assert.deepEqual(sourceIds(first,'best:10'),['rank-0','rank-1','rank-2']);
for(const rows of Object.values(first.shortlist.rows))assert(rows.length<=3);
const latest=record('latest',900,110,10000);latest.r.bundleFileHash='latest-hash';for(const [j,h] of latest.r.damageHitEvents.entries())h.relativeMs=j*500;
cx.state.reports.push(latest.r);
const next=cx.api.rhBuild(false,false,firstSaved);
assert.equal(next.baseline.get('99887').value,(40*1000+110*10000)/150);
assert(sourceIds(next,'best:10').includes('latest'));
assert(!sourceIds(next,'best:10').some(x=>x==='rank-3'||x==='rank-4'));
assert(next.best[10].score>=10*next.baseline.get('99887').value-1e-6);
// Delete the current challenger and a retained runner-up. Nonwinning known sources
// do not silently repopulate the shortlist. Achievement projection still evaluates all.
cx.state.reports=cx.state.reports.filter(r=>!['latest','rank-1','rank-2'].includes(r.id));
const remaining=cx.api.rhBuild(false,false,JSON.parse(JSON.stringify(next.shortlist)));
assert.deepEqual(sourceIds(remaining,'best:10'),['rank-0']);
const historical=cx.api.rhBuild(false,true,remaining.shortlist);assert.equal(historical.datedScores.size,3);assert(!historical.shortlist);
// Revised evidence is a new challenge, even when its recording date is old.
ranked[4].r.bundleFileHash='revised-content';ranked[4].r.damageHitEvents=Array.from({length:10},(_,j)=>({...ranked[4].r.damageHitEvents[0],relativeMs:j*1000}));
const revised=cx.api.rhBuild(false,false,remaining.shortlist);assert(sourceIds(revised,'best:10').includes('rank-4'));
console.log('PASS: shrinking rolling budget, no resurrected old groups, three distinct recording candidates per bucket, persisted shortlist, old source pruning, deletion, revision and independent dated achievement evaluation');
