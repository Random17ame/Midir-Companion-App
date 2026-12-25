'use strict';
const assert=require('node:assert/strict');
for(const s of ['movement','rush','ddr','pizza','gate3'])require('../Companion Files/content-'+s+'.js');
const M=global.MIDIR_CONTENT_MOVEMENT,R=global.MIDIR_CONTENT_RUSH,D=global.MIDIR_CONTENT_DDR,P=global.MIDIR_CONTENT_PIZZA,G=global.MIDIR_GATE3;
const pizza=(count)=>P.create({count},{x:425,y:270,radius:226},()=>.1);
for(const n of [1,2,3,4,8]){
 for(const r of [R.makeRun({party:n,difficulty:'normal'}),R.makeRun({party:n,difficulty:'veteran'}),D.makeRun({party:n}),G.makeRun({party:n}),pizza(n-1)]){
   const people=r.people||[r.player,...r.party];assert.equal(people.slice(1).some(p=>p.hs),n>1);
 }
}
const actor=(id,hs=false)=>({id,hs,x:0,y:0,hp:100,alive:true});
let p=actor(0),hs=actor(1,true),npc=actor(2),r={player:p,elapsed:0,stage:'prep'};
npc.alive=false;M.markDeath(r,npc,[p,hs,npc]);assert(M.reviveEligible(npc));
M.reviveTick(r,[p,hs,npc],{range:100});assert(!npc.alive);assert.equal(r.revival.pending.caster,hs);
r.elapsed=.9;M.reviveTick(r,[p,hs,npc],{range:100});assert(!npc.alive);
r.elapsed=1;M.reviveTick(r,[p,hs,npc],{range:100});assert(npc.alive);assert.equal(npc.hp,50);
npc.alive=false;M.markDeath(r,npc,[p,hs,npc]);assert(!M.reviveEligible(npc));assert(!M.hymn(r,hs,npc,100));
p.alive=false;M.markDeath(r,p,[p,hs,npc]);r.done=true;assert(r.revival.choice);assert(M.waitForRescue(r));assert(!p.alive&&!r.done);
r.elapsed=4;M.reviveTick(r,[p,hs,npc],{range:100});r.elapsed=5;M.reviveTick(r,[p,hs,npc],{range:100});assert(p.alive&&!r.revival.waiting);
p.alive=false;assert(!M.markDeath(r,p,[p,hs,npc]));assert(!M.waitForRescue(r));
p=actor(0);r={player:p,elapsed:0,stage:'prep'};p.alive=false;assert(!M.markDeath(r,p,[p]));
r=R.makeRun({party:3,difficulty:'normal'});R.setupPhase(r,1);r.elapsed=10;R.spawnRush(r,0,0);r.hazards[0].redUntil=0;
[hs,npc]=r.party;Object.assign(hs,{x:400,y:100});Object.assign(npc,{x:400,y:0,alive:false});M.markDeath(r,npc,[r.player,...r.party]);R.reviveRun(r,.01);assert(!npc.alive);r.elapsed=11;R.reviveRun(r,.01);assert(npc.alive&&npc.crystallized);assert(R.hands(r,hs,npc));assert(!npc.crystallized);assert(!R.hands(r,hs,npc));
// A red corpse must never receive Hymn, including a cast interrupted by a red transition.
r=R.makeRun({party:3,difficulty:'normal'});R.setupPhase(r,1);r.elapsed=10;R.spawnRush(r,0,0);r.hazards[0].redUntil=20;
[hs,npc]=r.party;Object.assign(hs,{x:400,y:100});Object.assign(npc,{x:400,y:0,alive:false});M.markDeath(r,npc,[r.player,...r.party]);R.reviveRun(r,.01);assert(!r.revival.pending&&!R.safeHymn(r,npc));
r.hazards[0].redUntil=0;R.reviveRun(r,.01);assert(r.revival.pending);r.hazards[0].redUntil=20;r.elapsed=11;R.reviveRun(r,.01);assert(!npc.alive&&!r.revival.pending);
r=D.makeRun({party:3});[p,hs,npc]=r.people;Object.assign(hs,{x:100,y:100});Object.assign(npc,{x:110,y:100});assert(D.crystal(r,npc,5));assert(D.hands(r,hs,npc));assert.equal(npc.crystalAt,null);r.elapsed=4;npc.immuneUntil=0;assert(D.crystal(r,npc,5));assert(D.echoes(r,hs,npc));assert.equal(npc.crystalAt,null);
r=pizza(2);Object.assign(r.player,r.center);P.tick(r,0,true);[hs,npc]=r.party;Object.assign(npc,hs,{id:2,hs:false});P.ordinaryHit(r,npc,20000);P.tick(r,0,true);assert(!npc.alive);r.elapsed=1;P.tick(r,0,true);assert(npc.alive);
console.log('PASS Brí resurrection: party HS coverage, targeted delayed Hymn, one use, solo failure, player rescue, green-gunk revival, single-target and area cleansing, Pizza revival');
