'use strict';
const assert=require('node:assert/strict');require('../Companion Files/content-movement.js');require('../Companion Files/content-ddr.js');const D=global.MIDIR_CONTENT_DDR,M=global.MIDIR_CONTENT_MOVEMENT,T=D.T;
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;}
function at(p,q){Object.assign(p,{x:q.x,y:q.y});p.goal=null;}
function inRock(r){for(const p of r.people)at(p,D.rock(p.assigned));D.updateOccupancy(r);}
// Uniform cardinal subsets without replacement; fallbacks and one-per-rock assignment.
for(let n=1;n<=8;n++){const seen=new Set();for(let s=1;s<=50;s++){const r=D.makeRun({party:n,primary:0,fallback:3},rng(s*7919));if(n<4)assert.equal(r.rocks.length,0);D.spawn(r);assert.equal(r.rocks.length,Math.min(4,n));assert.equal(new Set(r.rocks.map(k=>k.id)).size,r.rocks.length);assert.equal(new Set(r.people.map(p=>p.assigned)).size,r.rocks.length);assert.equal(r.player.assigned,r.rocks.some(k=>k.id===0)?0:r.rocks.some(k=>k.id===3)?3:r.rocks[0].id);seen.add(r.rocks.map(k=>k.id).join(','));}if(n<4)assert(seen.size>=4);}
// Ready check requires actual arrival; HP does not move before acknowledgement.
let r=D.makeRun({party:4,layout:'clear'},rng(1));assert.equal(D.ready(r),false);D.step(r);assert(r.hp<55&&r.hp>=53);inRock(r);assert(D.ready(r));assert.equal(r.hp,53);while(!r.spawned)D.step(r);assert.equal(r.hp,50);assert.equal(r.notice,D.MSG[0]);
// Individual continuous occupancy, global occupancy gate, death extension and reset.
r=D.makeRun({party:4,layout:'clear'},rng(2));D.spawn(r);inRock(r);r.elapsed=6.99;D.updateOccupancy(r);assert(!D.protectedAt(r,r.player));r.elapsed=7;D.updateOccupancy(r);assert(D.protectedAt(r,r.player));const mate=r.people[1];at(mate,{x:0,y:0});D.updateOccupancy(r);assert(!D.protectedAt(r,r.player));at(mate,D.rock(mate.assigned));D.updateOccupancy(r);assert(D.protectedAt(r,r.player));assert(!D.protectedAt(r,mate));D.die(r,mate,'test');D.updateOccupancy(r);assert.equal(D.requirement(r),8);assert(!D.protectedAt(r,r.player));
// Protected party with an extra member loses immunity until added second passes, then regains.
r=D.makeRun({party:5,layout:'clear'},rng(3));D.spawn(r);inRock(r);r.elapsed=7.5;D.updateOccupancy(r);assert(D.protectedAt(r,r.player));D.die(r,r.people[4],'test');D.updateOccupancy(r);assert(r.allOccupied);assert(!D.protectedAt(r,r.player));r.elapsed=8;D.updateOccupancy(r);assert(D.protectedAt(r,r.player));
// Unoccupied rock on opposite side invalidates all protection on full-map line.
r=D.makeRun({party:4,layout:'clear'},rng(4));D.spawn(r);inRock(r);r.elapsed=8;D.updateOccupancy(r);assert(D.protectedAt(r,r.player));const l=D.newLine(r,{axis:'x',coord:0});assert(D.hit(l,D.rock(0)));assert(D.hit(l,D.rock(2)));D.die(r,r.people.find(p=>p.assigned===3),'test');D.resolve(r,[l]);assert(!r.player.alive);
// Simultaneous impact cascade: a late arriver dies and loses a previously protected rock.
r=D.makeRun({party:4,layout:'clear'},rng(5));D.spawn(r);inRock(r);r.elapsed=8;const south=r.people.find(p=>p.assigned===2);south.entered=7;D.updateOccupancy(r);D.resolve(r,[D.newLine(r,{axis:'x',coord:0})]);assert(!south.alive&&!r.player.alive);
// True corner overlap geometry: ordinary grid centers fail, outer-edge 1/11 points fit.
const k=D.rock(0),w=2*T.rockRadius*D.config().width/100,x={axis:'x',coord:k.x,width:w},y={axis:'y',coord:k.y,width:w};for(const s of [-1,1]){let p=D.local(k,s*T.rockRadius*2/3,-T.rockRadius*2/3);assert(!D.hit(x,p)&&!D.hit(y,p));assert(Math.hypot(p.x-k.x,p.y-k.y)<=T.rockRadius-T.body);p=D.local(k,s*T.rockRadius*.35,-T.rockRadius*.35);assert(D.hit(x,p)&&D.hit(y,p));}for(const mirror of [false,true])for(const reverse of [false,true])for(const p of D.rotationPoints(k,{mirror,reverse}))assert(Math.hypot(p.x-k.x,p.y-k.y)<=T.rockRadius-T.body);
// Effective landing, not travel position; outside-to-inside crossing doesn't start occupancy before landing.
r=D.makeRun({party:1,layout:'clear'},rng(6));D.spawn(r);const a=D.rock(r.player.assigned);at(r.player,D.local(a,0,45));D.updateOccupancy(r);const start=r.player.entered;r.elapsed=1;assert(D.startAnchor(r,r.player,D.local(a,55,0)));D.updateOccupancy(r);assert.equal(r.player.entered,start);assert(!D.hit({axis:'x',coord:a.x-50,width:20},D.effective(r.player)));while(r.player.anchor.flight)D.step(r);assert.equal(r.player.entered,start);
// Standard north gap cannot be walked but can be skipped with a legal anchor.
r=D.makeRun({party:4,layout:'standard'},rng(7));const dest={x:0,y:-300};assert(D.inGunk(r,{x:0,y:0}));assert(!D.inGunk(r,dest));at(r.player,{x:0,y:-80});assert(D.startAnchor(r,r.player,dest));while(r.player.anchor.flight)D.step(r);assert.equal(r.player.crystalAt,null);assert.equal(r.player.y,-300);
// Same-third positions share an exact locked lane but remain separate attacks.
r=D.makeRun({party:1,layout:'clear'},rng(91));D.spawn(r);
const targetRock=D.rock(r.player.assigned),radius=T.rockRadius;
for(const axis of ['x','y'])for(const third of [-1,0,1]){
 const center=targetRock[axis]+third*2*radius/3;
 const a={...targetRock,[axis]:center-radius*.1},b={...targetRock,[axis]:center+radius*.1};
 at(r.player,a);const first=D.newLine(r,{axis});at(r.player,b);const second=D.newLine(r,{axis});
 assert.equal(first.coord,center);assert.equal(second.coord,center);assert.notEqual(first.id,second.id);
 assert(D.hit(first,r.player));at(r.player,{...targetRock,[axis]:targetRock[axis]-third*2*radius/3});assert.equal(first.coord,center);
}
const outside={x:0,y:0};assert.equal(D.laneCoord(r,outside,'x'),0);
// Cadence: exact opening clearance, then progressively earlier and faster rushes.
r=D.makeRun({party:1,layout:'clear'},rng(8));D.spawn(r);at(r.player,D.rock(r.player.assigned));r.config.protection=0;r.nextTell=0;const attacks=[];let peak=0,both=0;
while(r.phaseTime<19.99&&!r.done){const n=r.serial;D.step(r);if(r.serial!==n)attacks.push(r.lines.at(-1));if(r.phaseTime>15){const pending=r.lines.filter(l=>!l.hit);peak=Math.max(peak,pending.length);if(new Set(pending.map(l=>l.axis)).size===2)both++;}}
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
assert(attacks.length>=18);near(attacks[1].spawn-attacks[0].end,T.firstGap);near(attacks[2].spawn,attacks[1].end);near(attacks[3].spawn-attacks[2].end,-T.firstOverlap);
for(let i=1;i<attacks.length;i++){assert(attacks[i].tell<=attacks[i-1].tell);assert(attacks[i].flash<=attacks[i-1].flash);assert(attacks[i].impact<=T.phaseLength+1e-6);if(i>1)assert(attacks[i].spawn-attacks[i-1].spawn<=attacks[i-1].spawn-attacks[i-2].spawn+1e-6);}
near(attacks.at(-1).spawn-attacks.at(-2).spawn,T.finalInterval);assert(peak>=2&&peak<=3&&both>50,`late pressure ${peak}/${both}`);
// Complete seeded runs with the same player/NPC rules; no invulnerability overrides.
for(const party of [1,2,3,4,8])for(let seed=1;seed<=10;seed++){r=D.makeRun({party,...(party>=4?{layout:'clear'}:{})},rng(seed));r.boss.nextAttack=Infinity;const p=r.player;if(party>=4){at(p,p.home);for(let i=0;i<1200&&r.stage==='ready';i++){D.step(r);D.ready(r);}}while(!r.spawned&&!r.done&&r.elapsed<35)D.step(r);assert(r.spawned);const k=D.rock(p.assigned);if(party<4)D.approach(r,p,k);let last=0;while(!r.done&&r.elapsed<65){if(!p.anchor.flight){if(!D.circleOf(r,p))D.approach(r,p,k);else{const first=r.lines.find(l=>!l.hit);if(first&&first.id!==last){last=first.id;const ch=D.chooseDodge(r,p,k);if(ch){if(ch.jump)D.startAnchor(r,p,ch.p);else p.goal=ch.p;}}}}D.step(r);}assert.equal(r.result,'cleared',`${party}p seed ${seed}: ${r.result}`);assert(r.stats.firstProtection>=7-1e-6);assert.equal(r.hp,40);}
console.log('PASS DDR cardinal subsets and fallback, ready/HP, individual/global protection, death extension and simultaneous cascade, exact corner geometry, Anchor occupancy/gunk, accelerating locked full-map lasers, 50 seeded isolated/small-party full clears');
