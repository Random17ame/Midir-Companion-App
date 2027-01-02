'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE,B=global.MIDIR_BASTION;
const old=B.exportState();
// Original cache identities are retained from 0.4.84, including Zone 2.
const cacheIds=[[4,5],[8,10],[13,15],[15,18],[17,19],[19,22],[20,24],[22,26],[24,28],[25,29],[7,8,34,39],[8,9,40,43],[8,9,42,46],[9,10,45,50],[9,10,50,53],[9,10,53,57],[10,11,55,60],[10,11,61,64],[11,12,63,67],[12,13,66,71]];
A.deepEqual(C.FLOORS.map(C.secretCount),[2,2,2,2,2,2,2,2,2,2,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14,15,15]);
A.equal(Array.from({length:80},(_,i)=>C.plannedSecrets(i+1)).reduce((a,b)=>a+b,0),1630);
let total=0,physical=0,doubles=0,traps=0;
for(const f of C.FLOORS){
 A.equal(C.roomCount(f),f.floor*5);A.equal(C.secretCount(f),C.plannedSecrets(f.floor));A.equal(new Set(f.rooms.map(r=>r.id)).size,f.rooms.length);
 total+=C.roomCount(f);physical+=f.rooms.length;
 for(const id of cacheIds[f.floor-1]||[])A(f.rooms.some(r=>r.id===id&&r.puzzle?.kind==='secret'));
 for(const a of f.rooms)for(const b of f.rooms)if(a.id<b.id)A(Math.abs(a.x-b.x)>(a.w+b.w)/2||Math.abs(a.y-b.y)>(a.h+b.h)/2,'nonoverlapping physical chambers');
 for(const r of f.rooms.filter(r=>r.roomUnits===2)){
  doubles++;A(!r.puzzle&&!r.boss);A(r.w>=160&&r.h>=130);A.equal(C.roomCount(f,new Set([r.id])),2);
  if(r.trapCount===2){traps++;A.equal(r.enemies,r.baseEnemies);A.deepEqual(C.trapOffsets(r),[-24,24]);}
  else A.equal(r.enemies,2*r.baseEnemies);
 }
 for(const e of f.edges){const a=f.rooms.find(r=>r.id===e.a),b=f.rooms.find(r=>r.id===e.b);A(a&&b);A(a.x===b.x||a.y===b.y);}
}
A.equal(total,2325);A.equal(physical,1615);A.equal(doubles,710);A(traps>0);A.equal(C.SECRET_TOTAL,230);
// Zone 2 spawns occupied rooms only when entered, keeping large maps economical.
let s=C.makeRun(20,'as');A.equal(s.enemies.length,0);
const r=s.f.rooms.find(r=>r.roomUnits===2&&r.enemies===2*r.baseEnemies&&r.style==='occupied');A(r);
Object.assign(s.player,{x:r.x,y:r.y});C.entered(s,r);const enc=s.enc[r.id];A.equal(enc.spawned,r.baseEnemies);A.equal(enc.remaining,r.enemies);
for(const e of s.enemies.filter(e=>e.room===r.id))C.damage(s,e,99999);
A.equal(enc.remaining,r.baseEnemies);
const gate=s.geo.halls.find(e=>e.a===r.id&&e.kind==='combat');
if(gate)A(!C.open(s,gate),'first wave must not unlock combat gate');
for(let i=0;i<500&&enc.remaining>0;i++){s.player.hp=s.player.max;C.tick(s,.1);for(const e of s.enemies.filter(e=>e.room===r.id&&e.hp>0))C.damage(s,e,99999);}
A.equal(enc.remaining,0);A.equal(enc.spawned,r.enemies);if(gate)A(C.open(s,gate));
// Both separate trap strips are actual hazards, with no damage from the safe center.
s=C.makeRun(20,'fa');const tr=s.f.rooms.find(r=>r.trapCount===2);A(tr);for(const e of s.enemies)e.hp=0;
s.enc[tr.id].entered=true;s.enc[tr.id].remaining=0;s.enc[tr.id].spawned=tr.enemies;
for(const dx of [0,-24,24]){s.player.hp=s.player.max;s.hazardReady=0;Object.assign(s.player,{x:tr.x+dx,y:tr.y});C.tick(s,.05);A(dx===0?s.player.hp===s.player.max:s.player.hp<s.player.max,'trap offset '+dx);}
// All previous 60 identities retain their discovered status and user currencies.
B.importState({checkpoint:20,cleared:19,treasures:cacheIds.flatMap((ids,i)=>ids.map(id=>(i+1)+':'+id)),shop:{marks:123}});
A.equal(B.exportState().treasures.length,60);A.equal(B.exportState().shop.marks,123);
const app=fs.readFileSync('Companion Files/app.js','utf8'),awardBlock=app.slice(app.indexOf(' const bastion=window.MIDIR_BASTION?.getProgress?.()'),app.indexOf(' const thetaAwards='));
const unlocked=[],ctx={window:{MIDIR_BASTION:B},add:id=>unlocked.push(id)};vm.createContext(ctx);
vm.runInContext('(()=>{'+awardBlock+'})()',ctx);A(unlocked.includes('bastion-secret-50'));A(!unlocked.includes('bastion-secret-100'));
B.importState({...B.exportState(),arcanaProgress:undefined,treasures:C.FLOORS.flatMap(f=>f.rooms.filter(r=>r.puzzle?.kind==='secret').map(r=>f.floor+':'+r.id)).slice(0,50)});
vm.runInContext('(()=>{'+awardBlock+'})()',ctx);A(unlocked.includes('bastion-secret-50'));A(!unlocked.includes('bastion-secret-100'));
const ids=C.FLOORS.flatMap(f=>f.rooms.filter(r=>r.puzzle?.kind==='secret').map(r=>f.floor+':'+r.id));
B.importState({...B.exportState(),arcanaProgress:undefined,treasures:ids.slice(0,99)});
vm.runInContext('(()=>{'+awardBlock+'})()',ctx);A(!unlocked.includes('bastion-secret-100'));
B.importState({...B.exportState(),arcanaProgress:undefined,treasures:ids});vm.runInContext('(()=>{'+awardBlock+'})()',ctx);A(unlocked.includes('bastion-secret-100'));A(unlocked.includes('bastion-secret-200'));
B.importState(old);
console.log('PASS 5-room-per-floor counting, 710 double chambers, paired hazards, reinforcement completion, lazy entry, 230 caches, legacy IDs, 50/100-cache awards');
