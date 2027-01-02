'use strict';
// Production route gate, single-flight hydration and 5,000-record index with storage doubles.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const app=fs.readFileSync(require('path').join(__dirname,'../Companion Files/app.js'),'utf8');
const records=Array.from({length:5000},(_,i)=>({id:'r'+i,htmlSaved:true,players:[{name:'Tester'}],targets:[],damageHitEvents:[{damage:i}]}));
const index=r=>({id:r.id,htmlSaved:r.htmlSaved});
const state={page:'settings',arcana:'as',reportStorage:'indexeddb-v2',settings:{secretSauce:true},characterName:'Tester',reports:records.map(index)};
let batches=0,bursts=0,renders=0,maintenance=0,fail=false;
const cx={state,console,profileLoadError:null,profileSaveError:null,reportStorageError:null,rotationView:'reference',lastHubArcana:'as',reportDbReady:false,reportStorageBlocked:false,reportDetailsDeferred:true,reportDetailsLoading:null,reportStorageReady:Promise.resolve(),backupBusy:false,bundleImportBusy:false,bundleSelectionBusy:false,archiveBusy:false,reportIndexEntry:index,reportDbReadBatch:async entries=>{batches++;if(fail)throw Error('Missing stored report');return entries.map(e=>structuredClone(records[Number(e.id.slice(1))]));},reportDbRead:async id=>structuredClone(records[Number(id.slice(1))]),repairBundleScopes:async()=>false,reportAutoArchive:()=>false,archiveCompactAll:async()=>{maintenance++},rebuildOwnedMilestones:()=>{},save:()=>true,hydrateBurstRotationEvidence:async()=>{bursts++},achPreparePersistentProjection:async()=>{},achInvalidateDerived:()=>{},window:{MIDIR_BURST_COMPARISON:{cache:new Map()}},backupWait:p=>p,message:()=>{},render:()=>{renders++}};
vm.createContext(cx);vm.runInContext(app.slice(app.indexOf('function storageFailure('),app.indexOf('function openVaultDb('))+'\n'+app.slice(app.indexOf('async function reportStorageInitialize('),app.indexOf('function storageSize('))+'\nthis.api={reportStorageInitialize,ensureReportDetails,backupReadDetail,releaseReportDetails,reportRouteNeedsEvidence,reportCurrentRouteNeedsEvidence,requestReportRouteDetails,wait:()=>reportRouteRequest};',cx);
(async()=>{
 const a=cx.api;await a.reportStorageInitialize();assert.equal(batches,0);assert(cx.reportDetailsDeferred);assert(!state.reports[0].players);assert.equal(maintenance,0);
 for(const page of ['settings','debuff'])assert(!a.reportRouteNeedsEvidence(page,'reference',true));
 for(const view of ['reference','oath','ogham','theta','as-invaders','herbs','pig','bb-bandit','reforge','erg','vertrag','music-calc','rhythm'])assert(!a.reportRouteNeedsEvidence('rotation',view,true),view);
 for(const view of ['craft','highlights','future-unknown'])assert(a.reportRouteNeedsEvidence('rotation',view,true),view);
 for(const page of ['vault','imports','records','encounter'])assert(a.reportRouteNeedsEvidence(page,'reference',true));assert(!a.reportRouteNeedsEvidence('vault','reference',false));
 // Simulate Overview's intermediate reference route followed by a game in the same stack.
 state.page='rotation';cx.rotationView='reference';a.requestReportRouteDetails();cx.rotationView='herbs';await a.wait();assert.equal(batches,0);assert.equal(renders,0);
 // An Arcana change resets to the lightweight reference menu, with no evidence load.
 state.arcana='dd';assert(!a.reportCurrentRouteNeedsEvidence());cx.lastHubArcana='dd';assert(!a.reportCurrentRouteNeedsEvidence());
 state.page='vault';cx.backupBusy=true;a.requestReportRouteDetails();await a.wait();assert.equal(batches,0);cx.backupBusy=false;
 a.requestReportRouteDetails();const pending=a.wait();a.requestReportRouteDetails();assert.equal(a.wait(),pending);await pending;assert.equal(batches,0);assert.equal(bursts,0);assert.equal(renders,0);assert(await a.ensureReportDetails());assert.equal(batches,1);assert.equal(bursts,1);assert.equal(maintenance,1);assert(!cx.reportDetailsDeferred);assert.equal(state.reports[4999].damageHitEvents[0].damage,4999);
 state.page='settings';a.releaseReportDetails();assert(cx.reportDetailsDeferred);assert(!state.reports[0].players);assert.equal((await a.backupReadDetail(state.reports[4999],true)).damageHitEvents[0].damage,4999);
 state.page='rotation';cx.rotationView='craft';a.requestReportRouteDetails();await a.wait();assert.equal(batches,2);assert.equal(bursts,2);assert.equal(renders,1);
 a.releaseReportDetails();fail=true;state.page='rotation';cx.rotationView='craft';a.requestReportRouteDetails();await a.wait();assert(cx.reportStorageBlocked);assert(cx.reportDetailsDeferred);assert.equal(state.reports.length,5000);assert.equal(renders,2);a.requestReportRouteDetails();assert.equal(a.wait(),null);assert.equal(batches,3);
 console.log('PASS: advanced index startup, independent routes, Overview transient route, arcana reset, backup conflict, single-flight full hydration, manual release, complete backup read, Crafter rehydration and missing-record recovery (mock)');
})().catch(e=>{console.error(e);process.exitCode=1});
