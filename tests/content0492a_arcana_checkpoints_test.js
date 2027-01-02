'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');
const storage={};global.localStorage={getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v};
require('../Companion Files/content-bastion.js');
const C=global.MIDIR_BASTION_CORE,B=global.MIDIR_BASTION;
Math.random=()=>.99;
const kits=Object.keys(C.KITS),selected=()=>B.exportState().arcana;
B.importState({arcana:'fa',cleared:10,checkpoint:10,treasures:['1:4'],records:{byArcana:{sg:[1,2,3]}}});
A.equal(B.exportState().checkpoint,11);A.equal(B.exportState().arcanaProgress.sg.checkpoint,4);
A.equal(B.exportState().arcanaProgress.ag.checkpoint,1);
A(C.switchArcana('sg'));A.equal(B.exportState().cleared,3);A.equal(B.getProgress().cleared,10);
A(C.switchArcana('fa'));A.deepEqual(B.exportState().treasures,['1:4']);
B.importState({arcana:'as'});
const saved={};
for(let i=0;i<kits.length;i++){
 const kit=kits[i];C.switchArcana(kit);const s=C.makeRun(i+1,kit);s.player.hp=50+i;s.potions=i%3;
 A(C.saveCampfire(s));saved[kit]={floor:i+1,hp:50+i,potions:i%3};
 A.equal(B.exportState().expedition.arcana,kit);
 const r=s.f.rooms.find(r=>r.puzzle?.kind==='secret');C.finishPuzzle(s,r);
}
const backup=JSON.parse(JSON.stringify(B.exportState()));B.importState(backup);
for(const kit of kits){
 C.switchArcana(kit);const p=B.exportState(),record=saved[kit];
 A.equal(selected(),kit);A.equal(p.expedition.floor,record.floor);
 const s=C.resumeExpedition(record.floor,kit);A.equal(s.player.hp,record.hp);A.equal(s.potions,record.potions);
 A.equal(p.treasures.length,1);
}
const s=C.makeRun(4,'sg');C.switchArcana('sg');s.room=s.f.exit;Object.assign(s.player,C.exitSpot(s));
for(const r of s.f.rooms){s.enc[r.id].remaining=0;if(r.puzzle&&r.puzzle.kind!=='secret')s.solved.add(r.id)}
C.interact(s);A(s.winner);A.equal(B.exportState().checkpoint,5);C.switchArcana('fa');A.equal(B.exportState().checkpoint,1);A.equal(B.getProgress().cleared,4);
const migration=saved.fa;B.importState({arcana:'sg',checkpoint:8,cleared:7,expedition:backup.arcanaProgress.fa.expedition});A.equal(B.exportState().arcanaProgress.fa.checkpoint,8);A.equal(B.exportState().arcanaProgress.sg.checkpoint,1);
A.equal(C.resumeExpedition(migration.floor,'fa').player.hp,migration.hp);
// Smart evasion is perpendicular to the strip, independent of camera/player facing.
for(const kit of kits){
 for(const sign of [-1,1]){
  const t=C.makeRun(20,kit),r=t.f.rooms.find(r=>r.trapCount===2);A(r);const x=r.x+24;
  Object.assign(t.player,{x:x+sign*13,y:r.y,face:{x:0,y:1}});t.room=r.id;
  A(C.smartDodgeTarget(t));A(C.evade(t,true,{x:0,y:1}));A.equal(Math.sign(t.player.x-x),-sign);A(Math.abs(t.player.x-x)>=9.99);A(t.jumpUntil>t.t);A(!C.evade(t,true));
 }
}
let t=C.makeRun(20,'fa'),r=t.f.rooms.find(r=>r.trapCount===2);Object.assign(t.player,{x:r.x,y:r.y,face:{x:0,y:1}});A.equal(C.smartDodgeTarget(t),null);
Object.assign(t.player,{x:r.x+24-13,y:r.y});const initialX=t.player.x;A(C.evade(t,false));A.equal(t.player.x,initialX);
// Actual Flame Burst damage events, movement cancellation before the final pulse, and uninterrupted control.
function flame(){const s=C.makeRun(1,'fa');const [e]=require('./bastion-combat-fixture')(C,s,1);Object.assign(e,{x:8,y:150,hp:10000,max:10000,role:'melee',next:100});A(C.castArc(s,'flameburst',e));for(let i=0;i<10;i++)C.tick(s,.025);return [s,e]}
let [f,e]=flame();for(let i=0;i<85;i++)C.tick(f,.025);A(f.r.flameUntil>f.t);let hp=e.hp,px=f.player.x;C.tick(f,.10,{x:1,y:0});A.equal(f.r.flameUntil,0);A(f.player.x>px);for(let i=0;i<30;i++)C.tick(f,.025);A.equal(e.hp,hp);
[f,e]=flame();hp=e.hp;for(let i=0;i<110;i++)C.tick(f,.025);A(e.hp<hp);
[f,e]=flame();hp=e.hp;A(C.worldClick(f,{x:f.player.x,y:f.player.y-25}));A.equal(f.r.flameUntil,0);for(let i=0;i<110;i++)C.tick(f,.025);A.equal(e.hp,hp);
const pool=C.skillUpgradePool(C.makeRun(1,'sg'));A(pool.some(q=>q.id.endsWith(':leech')&&q.name.includes('Lifelink')&&q.desc.includes('HP')));A(pool.some(q=>q.id.endsWith(':cd')&&q.name.includes('Cooldown')));
const source=fs.readFileSync('Companion Files/content-bastion.js','utf8');A(!source.includes('Switch Arcana and restart'));A(source.includes('doDodge(mobile&&profile.smartAim)'));
console.log('PASS all ten Arcana save isolation, legacy migration, shared achievements, smart strip evasion, Flame Burst movement interruption and relic labels');
