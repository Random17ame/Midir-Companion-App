'use strict';
// Exercise production helpers in isolation with instrumented storage. No native-browser claim.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const app=fs.readFileSync(require('path').join(__dirname,'../Companion Files/app.js'),'utf8');
const originals=new Map(Array.from({length:5000},(_,i)=>['r'+i,{id:'r'+i,htmlSaved:i%2===0,players:[{name:'Tester'}],damageHitEvents:[{damage:i}]}]));
let reads=0,batches=0,hydrations=0,maintenance=0,saves=0,active=0,maxActive=0,fail=false;
const index=r=>({id:r.id,htmlSaved:r.htmlSaved});
const state={reportStorage:'indexeddb-v2',reports:[...originals.values()].map(index),settings:{secretSauce:false},characterName:'Tester'};
const cx={state,console,achPreparePersistentProjection:async()=>{},achInvalidateDerived:()=>{cx.achievementCombatCache=null;cx.achImportedProjectionCache=null},reportDbReady:false,reportStorageBlocked:false,reportDetailsDeferred:true,reportDetailsLoading:null,reportIndexEntry:index,achievementCombatCache:{refs:[1]},achImportedProjectionCache:{rows:[1]},window:{MIDIR_BURST_COMPARISON:{cache:new Map([['a',{}]])}},reportDbReadBatch:async entries=>{batches++;if(fail)throw Error('Missing stored report');return entries.map(e=>structuredClone(originals.get(e.id)))},reportDbRead:async id=>{reads++;active++;maxActive=Math.max(maxActive,active);await Promise.resolve();active--;return structuredClone(originals.get(id))},repairBundleScopes:async()=>false,reportAutoArchive:()=>false,archiveCompactAll:async()=>{maintenance++},rebuildOwnedMilestones:()=>{},save:()=>{saves++;return true},hydrateBurstRotationEvidence:async()=>{hydrations++},backupWait:p=>p,message:()=>{}};
vm.createContext(cx);vm.runInContext(app.slice(app.indexOf('async function reportStorageInitialize('),app.indexOf('function storageSize('))+'\nthis.api={reportStorageInitialize,ensureReportDetails,backupReadDetail,releaseReportDetails};',cx);
(async()=>{
 const a=cx.api;await a.reportStorageInitialize();assert.equal(batches,0);assert.equal(reads,0);assert.equal(hydrations,0);assert.equal(maintenance,0);assert(cx.reportDbReady&&cx.reportDetailsDeferred);assert(!state.reports[0].players);assert.equal(saves,0);
 for(const e of state.reports){const r=await a.backupReadDetail(e,true);assert.equal(r.id,e.id);assert.equal(r.players[0].name,'Tester')}
 assert.equal(reads,5000);assert.equal(maxActive,1);assert(!state.reports[0].players);assert.equal(batches,0);assert.equal(maintenance,0);
 await assert.rejects(a.backupReadDetail({id:'missing'},true),/Missing stored report/);await assert.rejects(a.backupReadDetail({id:'r0',htmlSaved:false},true),/index changed/);assert.equal(state.reports.length,5000);
 const [first,second]=await Promise.all([a.ensureReportDetails(),a.ensureReportDetails()]);assert(first&&second);assert.equal(batches,1);assert.equal(hydrations,1);assert.equal(maintenance,1);assert.equal(state.reports[0].players[0].name,'Tester');assert(!cx.reportDetailsDeferred);
 const full=state.reports[0];assert.equal(await a.backupReadDetail(full,false),full);a.releaseReportDetails();assert(cx.reportDetailsDeferred);assert(!state.reports[0].players);assert.equal(cx.window.MIDIR_BURST_COMPARISON.cache.size,0);assert.equal(cx.achievementCombatCache,null);assert.equal(cx.achImportedProjectionCache,null);
 fail=true;assert.equal(await a.ensureReportDetails(),false);assert(cx.reportStorageBlocked);assert(cx.reportDetailsDeferred);assert.equal(state.reports.length,5000);assert(!state.reports[0].players);assert.equal(hydrations,1);assert.equal(await a.ensureReportDetails(),false);assert.equal(batches,2);
 console.log('PASS: ordinary 5,000-record startup performs zero detail reads; on-demand backup reads one at a time; activation single flight; release; missing-record failure retains index (instrumented mock)');
})().catch(e=>{console.error(e);process.exitCode=1});
