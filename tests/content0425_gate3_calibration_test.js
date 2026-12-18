'use strict';
const assert=require('node:assert/strict');require('../Companion Files/content-movement.js');require('../Companion Files/content-gate3.js');const G=global.MIDIR_GATE3,T=G.T;
const run=(c={})=>{const r=G.makeRun({mode:'rounds',rounds:20,party:1,...c},()=>.5);r.next=Infinity;r.idleJet=r.idleMinor=true;return r;};
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,`${x} != ${y}`);const until=(r,t)=>{while(!r.done&&r.elapsed<t-1e-8)G.step(r,Math.min(T.step,t-r.elapsed));};
// HP thresholds are strict, beam count snapshotted even across a phase boundary.
assert(!('halos' in G.config({halos:5})));let r=run();r.boss.hp=60;let a=G.startLaser(r);assert.equal(a.count,3);r.boss.hp=59;until(r,a.lock);assert.equal(a.beams.length,3);assert.equal(G.haloCount(r),5);near(a.fire-a.lock,5);near(a.lock,2.5);assert(!G.startOrb(r));assert(!G.startMinor(r));assert(!G.startJet(r));
r=run();r.boss.hp=59;a=G.startLaser(r);assert.equal(a.count,5);assert(G.taunt(r));until(r,a.lock);assert(a.beams.every(b=>b.target===0));
// 2s per latest circle; early circles remain until final exit, no-overlap or fill.
r=run();a=G.startCircle(r);until(r,1.1);r.player.x+=105;G.step(r);assert.equal(a.circles.length,2);near(a.last.hit-a.last.spawn,2);until(r,2.1);assert.equal(r.attack,a);assert(!a.circles[0].resolved);r.player.x+=105;G.step(r);assert.equal(a.circles.length,3);r.player.x+=105;G.step(r);assert(!r.attack);assert(a.circles.every(c=>c.resolved));
r=run();a=G.startCircle(r);r.player.x+=205;G.step(r);assert.equal(a.circles.length,2);assert(!r.attack);assert.equal(r.player.hp,1);
r=run();a=G.startCircle(r);until(r,a.last.hit-.16);assert(G.jump(r));until(r,a.last.hit);assert.equal(r.player.hp,100);assert.equal(r.stats.circleDodges,1);
// Defense valid circle consumes cooldown and exactly one stack; invalid major cancels without cooldown.
r=run();r.player.featherStacks=3;let f=G.startMinor(r);assert(G.toggleDefense(r));near(f.hit-f.show,1);until(r,f.hit);assert.equal(r.player.featherStacks,2);near(r.player.defenseReady,r.elapsed+T.defenseCooldown);assert(!G.toggleDefense(r));
r=run();a=G.startCircle(r);assert(G.toggleDefense(r));until(r,a.last.hit);assert.equal(r.player.hp,1);assert(!r.player.defense);assert.equal(r.player.defenseReady,0);r.next=Infinity;r.idleMinor=true;r.idleJet=true;f=G.startMinor(r);until(r,f.hit);assert(r.done&&!r.player.alive,'minor chip is lethal at deadly');
// Orb consumes exactly one-third of original size on valid Defense, then clears at smaller threshold.
r=run();let o=G.startOrb(r);near(o.end-o.start,13.2);until(r,o.start-.01);assert(G.toggleDefense(r));o.angle=0;Object.assign(r.player,{x:r.boss.x+T.orbRadius,y:r.boss.y});until(r,o.start);near(o.size,2/3);assert.equal(r.stats.orbBlocks,1);assert(r.player.defenseReady>r.elapsed);assert.equal(r.player.hp,100);r.player.x=500;r.player.y=0;until(r,r.player.defenseReady);o.size=.3;assert(G.toggleDefense(r));const angle=o.angle+(r.elapsed+T.step-o.start)*Math.PI*2/T.orbPeriod;Object.assign(r.player,{x:r.boss.x+Math.cos(angle)*T.orbRadius,y:r.boss.y+Math.sin(angle)*T.orbRadius});G.step(r);assert(!r.orb);assert.equal(r.stats.orbClears,1);assert.equal(r.stats.orbBlocks,2);
// An unabsorbed orb puts healthy players in deadly and kills already-deadly players.
r=run();o=G.startOrb(r);r.player.x=500;r.player.y=0;until(r,o.end);assert.equal(r.player.hp,1);assert.equal(r.stats.orbFails,1);
r=run();r.player.hp=1;o=G.startOrb(r);r.player.x=500;r.player.y=0;until(r,o.end);assert(r.done&&!r.player.alive);
// Orb occupies the boss at >=60, but not below 60. A new orb cannot initiate during laser windup.
r=run();o=G.startOrb(r);assert(!G.startLaser(r));assert(!G.startCircle(r));assert(!G.startJet(r));r.boss.hp=59;assert(G.startLaser(r));assert.equal(r.orb,o);assert(!G.startMinor(r));
r=run();r.boss.hp=40;assert(G.startCircle(r));assert(!G.startOrb(r));r.boss.hp=39;assert(G.startOrb(r));
console.log('PASS Gate 3 calibration: dynamic lasers, linked triggers, Defense cooldown and stack removal, orb consumption/critical damage, HP overlap');
