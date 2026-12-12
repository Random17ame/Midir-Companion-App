'use strict';
const assert=require('node:assert/strict');require('../Companion Files/content-movement.js');require('../Companion Files/content-pizza.js');const P=global.MIDIR_CONTENT_PIZZA,M=global.MIDIR_CONTENT_MOVEMENT,A={x:425,y:270,radius:226};
const make=(config={})=>P.create({count:0,...config},A,()=>.1);
function advance(r,seconds,idle=true){const stop=r.elapsed+seconds;while(r.elapsed+1e-7<stop&&!r.done){const dt=Math.min(P.T.step,stop-r.elapsed);r.elapsed+=dt;M.advance(r.anchor,r.player,r.elapsed);P.tick(r,dt,idle);}}
function place(r,p,theta,radius=92){Object.assign(p,r.polar(theta,radius));}
let r=make();advance(r,15.5,false);assert.equal(r.hp,55);assert.equal(r.stage,'prep');advance(r,.02,true);assert.equal(r.stage,'select');assert.equal(r.hp,55);place(r,r.player,0);assert(P.activate(r));assert(!P.activate(r));advance(r,1.01);assert.equal(r.locked.target,0);assert.equal(r.caughtWave,1);assert.equal(r.locked.safe.length,2);assert.equal(r.hp,55);
// Both directions: travel by one slice per wave, keeping party angle unchanged.
for(const dir of [-1,1])for(let w=1;w<10;w++){const p=P.pattern(w,dir*(w-1)*Math.PI/4,dir);assert(P.safeAt(r,r.polar(0,100),p));assert(!P.safeAt(r,r.polar(0,30),p));}
advance(r,57.15);assert.equal(r.stats.waves,10);assert.equal(r.stage,'drain');assert(r.hp<=55&&r.hp>53);assert.equal(r.popFlash.pattern.safe.length,0);advance(r,1.5);assert(r.hp<55&&r.hp>20);advance(r,1.51);assert.equal(r.phase,1);assert(r.hp<=20&&r.hp>19.8);assert(!r.tauntUsed);assert.equal(r.stage,'prep');advance(r,15.1);assert.equal(r.stage,'select');place(r,r.player,0);assert(P.activate(r));advance(r,58.2);assert.equal(r.stage,'drain');advance(r,3.01);assert(r.done);assert.equal(r.hp,0);assert.equal(r.stats.waves,20);assert.equal(r.stats.led,20);
// First wave catch fails when aura expires or range misses; active aura can override candidate before lock 2.
r=make({count:1,dead:1});place(r,r.player,0,150);P.activate(r);advance(r,15.1);assert.equal(r.forced,null);assert.equal(r.stage,'select');
r=make({count:1,dead:1});let sequence=[.9,.1,.9];r.rng=()=>sequence.shift()??.9;place(r,r.player,0,92);place(r,r.party[0],0,92);P.teleport(r);advance(r,1.01);assert.equal(r.locked.target,0); // direction draw consumes .9, candidate consumes .1
// force an initial corpse target, then take wave 2, keeping wave 1 orientation fixed
r=make({count:1,dead:1});r.rng=()=>.99;place(r,r.player,0,92);place(r,r.party[0],0,92);P.teleport(r);advance(r,1.01);assert.equal(r.locked.target,1);const lock=r.locked;P.activate(r);advance(r,.1);assert.equal(r.locked,lock);assert.equal(r.caughtWave,2);advance(r,5.9);assert.equal(r.locked.target,0);assert.equal(r.wave,2);advance(r,6);assert.equal(r.locked.target,0);assert(r.elapsed>r.tauntUntil);
// Chaos randomly chooses a target each wave, corpse included. No TT.
r=make({count:1,dead:1,mode:'chaos'});place(r,r.party[0],0);place(r,r.player,0);let choices=[.99,.99,0,.99];r.rng=()=>choices.shift()??0;P.teleport(r);assert(!P.activate(r));advance(r,1.01);assert.equal(r.locked.target,1);advance(r,6);assert.equal(r.locked.target,0);advance(r,6);assert.equal(r.locked.target,1);
// Effective landing overrides visual position, ordinary i-frames do not protect against forced kills.
for(const safe of [true,false]){r=make({count:1,dead:1,mode:'chaos'});r.rng=()=>.99;place(r,r.party[0],0,100);place(r,r.player,Math.PI,100);P.teleport(r);advance(r,3.8);r.anchor.loaded=true;M.begin(r.anchor,r.player,r.polar(safe?0:Math.PI/2,100),r.elapsed,20,r.limit);assert(M.active(r.anchor,r.elapsed));advance(r,.21);assert.equal(r.player.alive,safe);if(safe)assert.equal(r.stats.clutch,1);}
// Distinguish an early expired aura from a live but out-of-range aura. A successful
// first catch can be earned before the green target marker appears.
let e=make({count:1,dead:1});place(e,e.player,0,92);assert(P.activate(e));advance(e,15.1);advance(e,.4);assert.equal(e.forced,null);assert(e.elapsed>e.tauntUntil);
e=make({count:1,dead:1});place(e,e.player,0,160);P.teleport(e);P.activate(e);advance(e,.4);assert.equal(e.forced,null);assert(e.elapsed<e.tauntUntil);place(e,e.player,0,92);advance(e,.4);assert.equal(e.forced,0);assert.equal(e.caughtWave,1);
// A rally command is gradual; dead bodies never move, and safe teammates stop
// following the old rally flag once the pattern locks.
e=make({count:2,dead:1});const alive=e.party[0],corpse=e.party[1],old={x:alive.x,y:alive.y},deadPos={x:corpse.x,y:corpse.y},flag=e.polar(0,125);P.plant(e,flag);P.partyStep(e,.1,e.polar(Math.PI,190));assert.equal(alive.x,old.x);e.elapsed=2;P.partyStep(e,.1,e.polar(Math.PI,190));assert(Math.hypot(alive.x-flag.x,alive.y-flag.y)<Math.hypot(old.x-flag.x,old.y-flag.y));assert.equal(corpse.x,deadPos.x);assert.equal(corpse.y,deadPos.y);Object.assign(alive,e.polar(0,125));e.stage='charge';e.wave=1;e.locked={...P.pattern(1,0,1),target:0};e.deadline=5;e.elapsed=3;alive.decisionAt=0;P.partyStep(e,.1,e.center);assert.equal(alive.goal,null);
console.log('PASS Pizza thresholds, fixed lock timing, direction geometry, 20 waves, centered HP drain, Taunt range/expiry/second lock, random corpse targeting, effective landing and forced death.');
