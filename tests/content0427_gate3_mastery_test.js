'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');require('../Companion Files/content-movement.js');require('../Companion Files/content-gate3.js');const G=global.MIDIR_GATE3,T=G.T;
const run=(c={})=>{const r=G.makeRun({mode:'rounds',rounds:20,party:1,...c},()=>.5);r.next=Infinity;r.idleJet=r.idleMinor=true;return r;};
const until=(r,t)=>{while(!r.done&&r.elapsed<t-1e-8)G.step(r,Math.min(T.step,t-r.elapsed));};
const award=(r,prior={})=>{r.done=true;return G.awardRun(prior,r);};
// Full cooldown from actual activation, not buff duration; missed casts do not consume another cooldown.
let r=run({mode:'hard',extension:6}),a=G.startLaser(r);assert(G.taunt(r));assert.equal(r.tauntUntil,11.3);assert.equal(r.tauntReady,30);assert(!G.taunt(r));assert.equal(r.stats.missed,0);until(r,a.lock);assert.equal(r.stats.tauntOpportunities,1);until(r,a.fire-.2);r.player.anchor.loaded=true;assert(G.anchor(r,r.player,{x:100,y:100}));until(r,a.fire);assert.equal(r.stats.safePulls,1);assert.equal(r.stats.eligibleSafePulls,1);r.next=Infinity;until(r,r.elapsed+4);a=G.startLaser(r);assert(a&&!a.eligible);assert(!G.taunt(r));until(r,a.lock);assert.equal(r.stats.tauntOpportunities,1);assert.equal(r.stats.missed,0);
// Automatic scheduling is independent of TT cooldown in every mode. Suppress other attacks for isolation.
for(const mode of ['normal','hard']){r=run({mode,pattern:'laser'});r.rng=()=>.99;a=G.startLaser(r);assert(G.taunt(r));until(r,a.lock);until(r,a.fire-.2);r.player.anchor.loaded=true;assert(G.anchor(r,r.player,{x:100,y:100}));until(r,a.fire);const next=r.next;until(r,next+.05);assert(r.attack?.kind==='laser');assert(!r.attack.eligible);until(r,r.attack.lock);assert.equal(r.stats.tauntOpportunities,1);}
// Personal orb contribution vs passive resolution. Finishing Defense must actually remove the final fraction.
for(const block of [true,false]){r=run();let o=G.startOrb(r);o.size=.1;o.angle=0;until(r,o.start-.01);Object.assign(r.player,{x:T.orbRadius,y:0});if(block)assert(G.toggleDefense(r));until(r,o.start);assert.equal(r.stats.playerOrbClears,1);assert.equal(r.stats.orbFinishes,block?1:0);const p=award(r,{orbClears:24});assert(p.earned['gate3-orb-eater']);assert(p.earned['gate3-orb-25']);assert.equal(!!p.earned['gate3-orb-finisher'],block);assert.equal(p.orbClears,25);assert.deepEqual(G.cleanProgress(p),p);}
r=run({party:2});let o=G.startOrb(r);o.size=.1;o.angle=0;until(r,o.start-.01);Object.assign(r.player,{x:500,y:0});Object.assign(r.people[1],{x:T.orbRadius,y:0,defense:true});until(r,o.start);assert.equal(r.stats.orbClears,1);assert.equal(r.stats.playerOrbClears,0);assert(!award(r).earned['gate3-orb-eater']);
// Actual jump and linked circle transitions, not movement-only evasion or hit survival.
r=run();a=G.startCircle(r,r.player);until(r,a.last.hit-.15);assert(G.jump(r));until(r,a.last.hit);assert.equal(r.stats.jumpDodges,1);assert.equal(r.stats.stationaryJumpDodges,1);assert(award(r).earned['gate3-jump-first']);
r=run();Object.assign(r.player,{x:0,y:0});a=G.startCircle(r,r.player);for(let i=0;i<3;i++){r.player.x+=110;G.step(r);}assert.equal(r.stats.threeCircleDodges,1);assert.equal(r.stats.cleanThreeChains,1);assert(award(r).earned['gate3-chain-three']);
r=run();Object.assign(r.player,{x:0,y:0});a=G.startCircle(r,r.player);r.player.anchor.loaded=true;assert(G.anchor(r,r.player,{x:250,y:0})); // Actual continuous Anchor Rush must be able to trigger non-overlap during flight.
until(r,r.elapsed+.4);assert.equal(r.stats.brokenChainDodges,1);assert(award(r).earned['gate3-chain-break']);
// Cooperative block tracks only those actually defending the same marked circle.
r=run({party:4});for(const p of r.people)Object.assign(p,{x:0,y:0});let f=G.startMinor(r,r.people[1]);assert(G.toggleDefense(r));until(r,f.hit);assert.equal(r.stats.otherDefense,1);assert.equal(r.stats.sharedDefense,1);assert.equal(r.stats.formationDefense,1);let p=award(r);for(const id of ['defense-other','defense-shared','defense-formation'])assert(p.earned['gate3-'+id]);
// Preserve grandfathered unlocks; Not a Scratch deliberately ignores ordinary orb contact, but not minor hits or explosion.
for(const key of ['orbHits','minorHits','hits']){r=run({mode:'hard',party:4});r.boss.hp=0;r.stats[key]=1;p=award(r);assert.equal(!!p.earned['gate3-clean-mixed'],key==='orbHits');assert(p.earned['gate3-marathon']);}
r=run({mode:'hard',party:8});r.boss.hp=0;Object.assign(r.stats,{safePulls:3,playerOrbClears:1,allyHits:20});assert(award(r).earned['gate3-flawless-party']);
// Every new definition is registered and survives progress sanitation; no duplicate IDs.
const src=fs.readFileSync(require('node:path').join(__dirname,'../Companion Files/app.js'),'utf8');const ids=[...src.matchAll(/"id": "(gate3-[^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,59);assert.equal(new Set(ids).size,59);const earned=Object.fromEntries(ids.map(x=>[x,Date.now()-100]));assert.equal(Object.keys(G.cleanProgress({earned}).earned).length,59);
console.log('PASS Gate 3 mastery: cooldown and cadence, personal vs NPC orb credit, finishing Defense, jump/chain events, cooperative blocks, preserved IDs and revised flawless/endurance requirements');

// Healing is party-only, uses the Gate 2 cadence/ground radius, never resurrects or grants potion credit.
r=run({party:4});r.people.slice(1).forEach(p=>p.potionReady=Infinity);const hs=r.people.find(p=>p.hs);assert(hs&&hs.id!==0);Object.assign(hs,{x:0,y:0,hp:40});Object.assign(r.player,{x:90,y:0,hp:1});Object.assign(r.people.find(p=>p!==hs&&p!==r.player),{x:-500,y:0,hp:40});const dead=r.people.find(p=>p!==hs&&p!==r.player&&p.x!==-500);Object.assign(dead,{alive:false,hp:0,x:0,y:0});r.deadlySince=0;r.deadlyDodges=2;until(r,4.99);assert.equal(r.player.hp,1);until(r,5);assert.equal(r.player.hp,61);assert.equal(r.player.shield,0);assert.equal(hs.hp,100);assert.equal(hs.shield,0);assert.equal(dead.hp,0);assert.equal(r.stats.potions,0);assert.equal(r.stats.recoveries,0);assert.equal(r.deadlySince,null);assert(r.fx.some(x=>x.kind==='echoes'));until(r,10);assert.equal(r.player.hp,100);assert.equal(r.player.shield,0);assert.equal(hs.shield,T.echoesShield.rounds);hs.alive=false;until(r,15);assert.equal(r.player.hp,100);
r=run();r.player.hp=50;until(r,10);assert.equal(r.player.hp,50);assert(!r.people.some(p=>p.hs));
// NPCs dodge their own circles and jump out of an imminent stacked detonation without waiting for death.
for(const stacked of [false,true]){r=run({party:4});r.people.forEach((p,i)=>Object.assign(p,{x:i*160-240,y:0}));const bot=r.people[1];if(stacked)Object.assign(r.people[2],{x:bot.x,y:bot.y});const a=G.startCircle(r,bot);until(r,2.1);assert.equal(bot.hp,100);assert(r.stats.circleRounds>=1);assert(bot.jumpReady>0);}
// Above 60% the scheduled patterns are sequential, with a <=1s gap after each resolution
// and more circle sequences than lasers without waiting for TT cooldown.
r=G.makeRun({party:1,mode:'rounds',rounds:20},()=>.5);r.boss.hp=100;r.next=.1;
let previous=null,ended=null,gaps=[],starts=[],lastCircle=0,lastLaser=0;
const kind=()=>r.attack?.kind||(r.jet?'jet':r.minor?'minor':r.orb?'orb':null);
while(!r.done&&r.elapsed<240){
 const active=kind(),a=r.attack;
 if(a?.kind==='laser'){if(a.phase==='mist'&&r.elapsed>=r.tauntReady)G.taunt(r);if(a.phase==='track'&&r.elapsed>=a.fire-.18&&!r.player.anchor.flight){r.player.anchor.loaded=true;G.anchor(r,r.player,{x:-r.player.x,y:-r.player.y});}}
 if(a?.kind==='circle'&&r.elapsed>=a.last.hit-.16)G.jump(r);
 if(r.minor&&r.elapsed>=r.minor.hit-.2&&!r.player.defense)G.toggleDefense(r);
 if(r.orb&&r.elapsed>=r.orb.start){Object.assign(r.player,G.orbPoint(r,r.orb,r.elapsed+T.step));if(r.elapsed>=r.player.defenseReady&&!r.player.defense)G.toggleDefense(r);}
 if(r.player.hp<40){r.player.potionReady=0;G.potion(r);}
 G.step(r);const current=kind();
 assert([!!r.attack,!!r.jet,!!r.minor,!!r.orb].filter(Boolean).length<=1,'high-HP pattern overlap');
 if(active&&!current)ended=r.elapsed;
 if(!active&&current){starts.push(current);if(ended!==null){gaps.push(r.elapsed-ended);assert(r.elapsed-ended<=1+T.step,'idle gap exceeds 1s');}}
}
assert(starts.filter(x=>x==='circle').length>starts.filter(x=>x==='laser').length);assert(gaps.length>=8);assert(starts.includes('orb')&&starts.includes('minor'));console.log('PASS HP-sequential cadence, more frequent bad circles, NPC timed jumps and 5s Echoes support');

// Isolated per-pattern reaction decisions across evenly spaced random values.
let circles=0,lasers=0;
for(let i=0;i<100;i++){
 const roll=(i+.5)/100;
 r=run({party:2});r.echoReady=Infinity;const bot=r.people[1];bot.potionReady=Infinity;r.rng=()=>roll;
 a=G.startCircle(r,bot);until(r,a.last.hit);if(!r.stats.allyHits)circles++;
 r=run({party:2});r.echoReady=Infinity;r.people[1].potionReady=Infinity;r.rng=()=>.99;
 a=G.startLaser(r);until(r,a.lock);assert(a.beams.every(b=>b.target===1));r.rng=()=>roll;until(r,a.fire);
 if(!r.stats.allyHits){lasers++;assert.equal(r.people[1].anchor.used,1);}
}
assert.equal(circles,80);assert.equal(lasers,95);
// Potion trigger, shared cooldown, and no NPC credit on the player's achievements.
r=run({party:2});r.echoReady=Infinity;const bot=r.people[1];bot.hp=50;G.step(r);assert.equal(bot.hp,50);bot.hp=49;G.step(r);assert.equal(bot.hp,100);assert.equal(bot.potionReady,r.elapsed+T.potionCooldown);bot.hp=49;G.step(r);assert.equal(bot.hp,49);until(r,bot.potionReady);assert.equal(bot.hp,100);assert.equal(r.stats.potions,0);
// Full HP receives shield; injured HP receives 60 points, not both at once.
// Shield absorbs ordinary damage and offsets a critical hit without counting it as a dodge.
assert.deepEqual(T.echoesShield,{normal:1.5,advanced:.7,hard:.5,rounds:1.5,endless:.5});
for(const mode of ['normal','advanced','hard']){
 r=run({mode,party:2});Object.assign(r.player,{x:0,y:0});Object.assign(r.people[1],{x:10,y:0});until(r,5);const shield=T.echoesShield[mode];assert.equal(r.player.shield,shield);assert.equal(r.people[1].shield,shield);
 r.echoReady=Infinity;r.rng=()=>.99;Object.assign(r.people[1],{x:400,y:400});a=G.startCircle(r,r.player);until(r,a.last.hit);assert.equal(r.player.hp,Math.max(1,Math.round(Math.min(1,shield)*100)));assert.equal(r.player.shield,Math.max(0,shield-1));assert.equal(r.stats.circleHits,1);
}
r=run({party:4,mode:'hard'});r.done=r.won=true;r.boss.hp=0;Object.assign(r.stats,{laserRounds:5,tauntOpportunities:2,eligibleSafePulls:2,safePulls:2,allyHits:3,laserHits:1});assert.equal(G.weeklyMetrics(r).perfectPullClear,1);assert.equal(G.weeklyMetrics(r).flawlessLaserClear,0);assert(G.awardRun({},r).earned['gate3-perfect-pull']);r.stats.eligibleSafePulls=1;assert.equal(G.weeklyMetrics(r).perfectPullClear,0);
console.log('PASS 80% circle and 95% Anchor laser decisions, exact potion threshold/cooldown, shields, and cooldown-exempt weekly and run achievements');

// A lingering TT buff can still draw lasers, but a new cast entirely inside cooldown is exempt.
r=run({party:2});r.tauntReady=30;r.tauntUntil=11;a=G.startLaser(r);assert(!a.eligible);until(r,a.lock);assert(a.taunted);assert.equal(r.stats.tauntOpportunities,0);
