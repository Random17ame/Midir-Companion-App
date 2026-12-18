'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
require('../Companion Files/content-movement.js');require('../Companion Files/content-gate3.js');
const G=global.MIDIR_GATE3,M=global.MIDIR_CONTENT_MOVEMENT,T=G.T;
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`),run=(cfg={})=>{const r=G.makeRun({mode:'rounds',rounds:20,party:1,...cfg},()=>.5);r.next=Infinity;r.idleJet=r.idleMinor=true;r.player.x=500;r.player.y=0;return r;};
const until=(r,t)=>{while(!r.done&&r.elapsed<t-1e-8)G.step(r,Math.min(T.step,t-r.elapsed));};
const radius=(r,o,t)=>{const p=G.orbPoint(r,o,t);return Math.hypot(p.x-r.boss.x,p.y-r.boss.y);};
let prior=0;
for(const hp of [100,80,60,40,20,1].reverse()){
 const r=run();r.boss.hp=hp;const o=G.startOrb(r);o.angle=0;near(o.end-o.start,26.4);near(T.orbPeriod,8.8);near(radius(r,o,o.start)/T.unitsPerMeter,5.5);
 const final=radius(r,o,o.end)/T.unitsPerMeter;
 if(hp<=20)near(final,15);
 if(hp===100)near(final,5.75);
 if(prior)assert(final<=prior);prior=final;
 // Identical quarter-turn and full-turn timing at each HP and every radius.
 let lastRadius=0;
 for(let i=0;i<=12;i++){
  const t=o.start+i*T.orbPeriod/4,p=G.orbPoint(r,o,t),rad=radius(r,o,t);
  near(p.x,r.boss.x+rad*Math.cos(i*Math.PI/2));near(p.y,r.boss.y+rad*Math.sin(i*Math.PI/2));
  if(i)assert(rad>lastRadius);lastRadius=rad;
 }
 // Equal angular displacements produce longer distances farther out (not a constant linear speed).
 const segment=(t)=>{const a=G.orbPoint(r,o,t),b=G.orbPoint(r,o,t+.1);return Math.hypot(a.x-b.x,a.y-b.y);};
 assert(segment(o.start+2*T.orbPeriod)>segment(o.start));
 // Moving the boss moves the entire spiral without resetting its pitch or angle.
 const before=G.orbPoint(r,o,o.start+10);r.boss.x+=100;r.boss.y-=70;r.boss.hp=100;const after=G.orbPoint(r,o,o.start+10);near(after.x-before.x,100);near(after.y-before.y,-70);
 r.boss.x=0;r.boss.y=0;
 until(r,o.start+T.orbPeriod);near(o.x,radius(r,o,r.elapsed));near(o.y,0);
 until(r,o.end-.01);assert.equal(r.orb,o);assert.equal(r.stats.orbFails,0);
 until(r,o.end);assert.equal(r.orb,null);assert.equal(r.stats.orbFails,1);assert.equal(r.player.hp,1);
}
// The starting tangential speed is half the former 4.4-second orbit.
near((2*Math.PI*T.orbRadius/T.orbPeriod)/(2*Math.PI*T.orbRadius/4.4),.5);
// Existing and new walking goals remain possible while Defense is loaded, at exactly 70% of ordinary speed.
for(const marchEnabled of [false,true]){
 const r=run({marchEnabled,march:65});r.player.x=0;r.player.y=0;r.player.goal={x:400,y:0};
 const walk=M.briWalk(T.speed,r.config);
 G.step(r,.5);near(r.player.x,walk*.5);
 const goal=r.player.goal;assert(G.toggleDefense(r));assert.equal(r.player.goal,goal);G.step(r,.5);near(r.player.x,walk*.5+walk*.5*.7);assert(r.player.defense);
 r.player.goal={x:r.player.x,y:400};G.step(r,.5);near(r.player.y,walk*.5*.7);
 assert.equal(G.toggleDefense(r),false);assert.equal(r.player.defenseReady,0);G.step(r,.5);near(r.player.y,walk*.5*.7+walk*.5);
 r.player.anchor.loaded=true;assert(G.toggleDefense(r));assert(!r.player.anchor.loaded);r.player.goal=null;
 const f=G.startMinor(r,r.player);until(r,f.hit);assert.equal(r.player.defense,false);near(r.player.defenseReady,r.elapsed+T.defenseCooldown);assert(!G.toggleDefense(r));
}
// An actual contact near the wide third orbit still uses the same spiral coordinates and consumes Defense.
const r=run();r.boss.hp=20;const o=G.startOrb(r);o.angle=0;until(r,o.start+T.orbPeriod*2.8);o.size=.25;assert(G.toggleDefense(r));Object.assign(r.player,G.orbPoint(r,o,r.elapsed+T.step));G.step(r);assert.equal(r.orb,null);assert.equal(r.stats.orbDefenseClears,1);assert.equal(r.stats.orbBlocks,1);
// Both loaded icons use the shared framing and separate existing packed skill image IDs.
const drawn=[];global.Image=class{constructor(){this.complete=true;this.naturalWidth=32;}};global.MIDIR_ICON_URL=path=>'packed:'+path;
const ctx={save(){},restore(){},fillRect(){},strokeRect(){},drawImage(image,...args){drawn.push([image.src,...args]);}};
assert(!M.paintDefenseLoaded(ctx,false,10,20,1.5));assert(!M.paintAnchorLoaded(ctx,{loaded:false},10,20,1.5));
assert(M.paintDefenseLoaded(ctx,true,10,20,1.5));assert(M.paintAnchorLoaded(ctx,{loaded:true},10,20,1.5));
assert(drawn[0][0].endsWith('gui_icon_skill_000_6_0.png'));assert(drawn[1][0].endsWith('gui_icon_skill_003_0_15.png'));assert.deepEqual(drawn[0].slice(1),drawn[1].slice(1));
assert(fs.readFileSync(require.resolve('../Companion Files/content-gate3.js'),'utf8').includes('M.paintDefenseLoaded(c,p.defense,q.x,q.y-43*z,z)'));
console.log('PASS Gate 3: half initial orb speed, constant 8.8s rotation, HP-scaled outward pitch, boss-relative position, exact third-turn detonation, moving Defense at 70%, valid cooldown and overhead icon');

// The orb appears at the initial orbital point from the very first frame, then stays there
// throughout the non-damaging summon interval. The camera selects a side only once.
for(const mode of ['diagonal','outward','north','east','south','west','custom'])for(const roll of [.2,.8]){
 const r=run();r.camera.mode=mode;r.camera.angle=.24;r.rng=()=>roll;r.boss.x=20;r.boss.y=20;
 const o=G.startOrb(r),b=G.projectAt(r,r.boss),q=G.projectAt(r,o);
 near(Math.abs(q.x-b.x),T.orbRadius*r.camera.zoom);near(q.y,b.y);
 const initial={x:o.x,y:o.y};near(radius(r,o,o.spawn),T.orbRadius);
 // Move the camera after summoning; the already-chosen world direction stays fixed.
 r.camera.angle+=.6;Object.assign(r.player,initial);until(r,o.start-.03);
 near(o.x,initial.x);near(o.y,initial.y);near(r.player.hp,100);near(o.size,1);
 const atStart=G.orbPoint(r,o,o.start);near(atStart.x,initial.x);near(atStart.y,initial.y);
 until(r,o.start);near(o.size,1-T.orbShrink);near(r.player.hp,100-T.orbDamage);
}
console.log('PASS orb spawns on a visible lateral orbit point, fixed through summoning, with no early contact damage or movement jump');
