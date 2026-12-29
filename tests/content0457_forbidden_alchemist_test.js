'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE,oldRandom=Math.random;Math.random=()=>.99;
const near=(a,b)=>A(Math.abs(a-b)<1e-6,a+' ≠ '+b);
function setup(){const s=C.makeRun(1,'fa');const [e,b]=require("./bastion-combat-fixture")(C,s);Object.assign(e,{x:8,y:150,hp:10000,max:10000,role:'melee',next:100});Object.assign(b,{x:-20,y:180,hp:10000,max:10000,role:'melee',next:100});return [s,e,b]}
function step(s,d,world=false){while(d>1e-8){let dt=Math.min(d,.025);if(world)C.tick(s,dt);else{s.t+=dt;C.combatTick(s,dt)}d-=dt}}
function cast(s,id,a){const k=C.skillsFor(s).find(k=>k.id===id);A(k,id);A(C.castArc(s,id,a),id+' cast');if(k.confirm)A(C.commitLoaded(s,a),id+' confirm');step(s,k.wind+.03)}
const energy=s=>Object.fromEntries(['fire','water','wind','earth'].map(e=>[e,s.r[e]]));
let [s,e,b]=setup();
A.equal(C.FA.fangsMax,5);A.equal(C.FA.orbMax,100);A.equal(C.FA.shockInterval,1.5);A.equal(C.FA.shockDuration,10.5);A.equal(C.FA.shockStun,.5);
for(const id of ['amplify','wave','catalyst'])A(!C.skillsFor(s).some(k=>k.id===id));
for(const id of ['watercannon','heatbuster','sandburst','flameburst'])A.equal(C.skillsFor(s).find(k=>k.id===id).cd,0);
A.equal(C.slotSkill(s,7).id,'windblast');A.equal(C.slotSkill(s,12).id,'compounding');A.equal(C.slotSkill(s,13).id,'shock');
A(!C.castArc(s,'compounding'));A(!C.faSetFormula(s,['water']));A(C.faSetFormula(s,['wind','wind','wind','wind']));
A.deepEqual(C.faFangsEnergy(s),{fire:0,water:30,wind:20,earth:0});near(C.skillRadius(s,'fangs',23),27.6);near(C.skillRadius(s,'carnival',19),22.8);near(C.skillRadius(s,'serpent',35),42);near(C.skillRadius(s,'windblast',14),14);
A(C.faSetFormula(s,['water','water','wind','fire']));A.deepEqual(C.faFangsEnergy(s),{fire:5,water:40,wind:5,earth:0});near(C.skillDamageMultiplier(s,'fangs'),1.1);near(C.skillDamageMultiplier(s,'carnival'),1.05);near(C.skillDamageMultiplier(s,'serpent'),1);
s.boons.upgrades={watercannon:{damage:2},fangs:{damage:1},heatbuster:{damage:1,radius:2},carnival:{damage:2,radius:1},flameburst:{damage:3,radius:2,duration:2}};
near(C.skillDamageMultiplier(s,'fangs'),1.04*1.08*1.1);near(C.skillDamageMultiplier(s,'carnival'),1.08*1.04*1.05);near(C.skillDamageMultiplier(s,'serpent'),1.12);near(C.skillRadius(s,'carnival',19),19*1.05*1.1*1.05);near(C.skillRadius(s,'serpent',35),35*1.1*1.05);
const pool=C.skillUpgradePool(s);for(const id of ['skill:flameburst:duration','skill:windblast:radius','skill:shock:duration','skill:shock:radius','skill:hydra:duration','skill:hydra:radius'])A(pool.some(x=>x.id===id),id);for(const id of ['amplify','wave','catalyst','compounding'])A(!pool.some(x=>x.id.startsWith('skill:'+id+':')),id);for(const id of ['watercannon','heatbuster','sandburst','flameburst'])A(!pool.some(x=>x.id==='skill:'+id+':cd'));A(pool.find(x=>x.id==='skill:flameburst:duration').desc.includes('+1 Serpentcall'));
console.log('PASS formula, shared radius/damage multipliers, retained hotkeys and linked reward offers');

for(const [id,target,gains] of [
 ['watercannon','enemy',{water:30,wind:10}],['heatbuster','enemy',{fire:60,earth:30}],['flameburst','enemy',{fire:60}],['windblast','enemy',{wind:60}],['sandburst','enemy',{earth:30,wind:10}],['hydra','ground',{earth:25,fire:15}],['shock','self',{wind:30,fire:10}]
]){[s,e,b]=setup();cast(s,id,target==='self'?s.player:target==='ground'?{x:8,y:150}:e);A.deepEqual(energy(s),{fire:0,water:0,wind:0,earth:0,...gains},id)}
[s,e,b]=setup();C.faSetFormula(s,['water','water','water','water']);const hp=e.hp;cast(s,'fangs',{x:8,y:150});A.equal(s.r.water,50);A.equal(s.effects.filter(f=>f.alchemy==='fangs').length,1);near(hp-e.hp,35*1.2*1.1*1.12);
cast(s,'watercannon',e);cast(s,'watercannon',e);A.equal(s.r.water,100);A.equal(s.r.wind,20);
console.log('PASS exact energy generation, cap, Fangs visual and actual compounded damage');
[s,e,b]=setup();const px=s.player.x,ex=e.x;cast(s,'heatbuster',e);A(s.r.travel);A(!s.r.travel.immune);step(s,.45);A(s.player.x<px);A(e.x>ex);A.equal(s.effects.filter(f=>f.alchemy==='heat').length,3);A.equal(C.skillsFor(s).find(k=>k.id==='heatbuster').cd,0);A(C.castArc(s,'heatbuster',e));
[s,e,b]=setup();const x=e.x,side=b.hp;cast(s,'windblast',e);A.equal(s.r.faWinds.length,1);step(s,.65);A(e.x>x);A(e.hp<e.max);A.equal(b.hp,side);A.equal(s.r.faWinds.length,0);
[s,e,b]=setup();s.boons.upgrades={flameburst:{duration:2}};let h=e.hp;cast(s,'flameburst',e);step(s,3.62);near(h-e.hp,7*8*1.1*1.12);A(e.x>8);A(s.effects.filter(f=>f.fan).length===7);
[s,e,b]=setup();cast(s,'flameburst',{x:s.player.x,y:s.player.y+40});A.equal(e.hp,e.max);A(b.hp<b.max);C.cancelCast(s);const stopped=b.hp;step(s,3);A.equal(b.hp,stopped);
console.log('PASS three recoil explosions, traveling circular Wind Blast, directional Flame Burst plus extra ticks and cancel');

[s,e,b]=setup();s.r.fire=100;s.r.water=55;s.r.wind=100;s.r.earth=20;cast(s,'carnival',e);A.deepEqual(energy(s),{fire:0,water:0,wind:0,earth:0});A.equal(s.r.faZones[0].id,'carnival');A.equal(s.r.faZones[0].pulses,3);A(s.effects.some(f=>f.alchemy==='splash'));step(s,1.7);A.equal(s.r.faZones.length,0);
[s,e,b]=setup();s.r.fire=100;s.r.earth=100;s.r.water=99;s.boons.upgrades={flameburst:{duration:2},hydra:{radius:2,duration:2}};cast(s,'serpent',{x:8,y:150});let zone=s.r.faZones[0];A.deepEqual(zone.heads,['fire','earth']);A.equal(zone.pulses,5);A.deepEqual(energy(s),{fire:0,water:0,wind:0,earth:0});step(s,.6);A(s.effects.some(f=>f.alchemy==='breath'&&f.big));cast(s,'hydra',{x:8,y:150});zone=s.r.faZones.find(z=>z.id==='hydra');A.deepEqual(zone.heads,['fire','water','wind','earth']);near(zone.r,19*1.1);near(zone.until-zone.start,6*1.1);step(s,.2);A(s.effects.some(f=>f.alchemy==='breath'&&!f.big));A(e.weaken>s.t);
s.winner=true;let n=C.advanceExpedition(s,false);A.equal(n.r.faZones.length,0);A.equal(n.r.faWinds.length,0);
console.log('PASS orb spending, splash and bubbling lifetime, actual elemental heads, breath damage, Hydra duration/radius, floor cleanup');

[s,e,b]=setup();b.x=e.x+8;b.y=e.y;const he=e.hp,hb=b.hp;cast(s,'shock',e);A.equal(s.r.faCloaks[0].target,e);step(s,.12);A(e.hp<he&&b.hp<hb);A(e.stunnedUntil>s.t&&b.stunnedUntil>s.t);const first=e.hp;step(s,1.1);A.equal(e.hp,first);e.x+=13;b.x+=13;step(s,.5);A(e.hp<first);A(b.hp<hb);step(s,9);near(he-e.hp,7*1.1*1.12);A.equal(s.r.faCloaks.length,0);
[s,e,b]=setup();cast(s,'shock',s.player);A.equal(s.r.faCloaks[0].target,s.player);step(s,.6);s.winner=true;n=C.advanceExpedition(s,false);A.equal(n.r.faCloaks[0].target,n.player);A(n.r.faCloaks[0].until<10.5);A.equal(n.r.faCloaks.length,1);
[s,e,b]=setup();e.wind={x:s.player.x,y:s.player.y,radius:12,end:s.t+.1,damage:20};const startHp=e.hp,origin={x:e.x,y:e.y};cast(s,'sandburst',e);near(startHp-e.hp,1*1.1*1.12);A.equal(e.wind,null);A(C.enemyStatuses(s,e).some(st=>st.name==='Blinded'));const until=e.sandBlindUntil;near(until-s.r.cd.sandburst,5);step(s,4.8,true);near(e.x,origin.x);near(e.y,origin.y);step(s,.4,true);A(e.x<origin.x);
console.log('PASS target/self Shock, 7 pulses at 1.5s, moving cloak, player carry, weak 5s Sand Burst and pursuit recovery');

[s,e,b]=setup();const old=C.captureCarry(s);delete old.faOrbVersion;delete old.faFormula;old.values={...old.values,fire:1,water:2,wind:3,earth:0,fangCharges:1.25,element:2};old.cd={watercannon:10,heatbuster:10,sandburst:10,flameburst:10,shock:3};n=C.makeRun(2,'fa',undefined,false,old);near(n.r.fire,100/3);near(n.r.water,200/3);A.equal(n.r.wind,100);near(n.r.fangCharges,3.25);A.deepEqual(n.r.faFormula,['wind','wind','wind','wind']);A.equal(n.r.cd.watercannon,undefined);A.equal(n.r.cd.shock,3);const newCarry=C.captureCarry(n);const nn=C.makeRun(3,'fa',undefined,false,newCarry);near(nn.r.water,n.r.water);near(nn.r.fangCharges,n.r.fangCharges);A.deepEqual(nn.r.faFormula,n.r.faFormula);A.equal(C.orbFill(nn,'wind'),100);const as=C.makeRun(1,'as');as.r.water=2;near(C.orbFill(as,'water'),200/3);
A.equal(C.KITS.mp[0],'Melodic Puppeteer');A.equal(C.KITS.bb[0],'Blazing Brawler');
console.log('PASS old save migration, old cooldown removal, round-trip and AS isolation, canonical kit names');

// Exercise all new visual branches through a projected canvas double, with real combat-created states.
const source=fs.readFileSync(path.join(__dirname,'../Companion Files/content-bastion.js'),'utf8');const sb={console};vm.createContext(sb);vm.runInContext(source.replace('g.MIDIR_BASTION={','g.inspectDraw=draw;g.MIDIR_BASTION={'),sb);const cc=sb.MIDIR_BASTION_CORE;const r=cc.makeRun(1,'fa');const target=require("./bastion-combat-fixture")(cc,r)[0];Object.assign(target,{x:8,y:150,hp:1e5,max:1e5});const drawCalls=[];const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),arc(){drawCalls.push('arc')},ellipse(){drawCalls.push('ellipse')},lineTo(){drawCalls.push('line')}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)}),canvas={width:0,height:0,getBoundingClientRect:()=>({width:390,height:600})};
function ccstep(d){while(d>1e-8){let dt=Math.min(d,.025);r.t+=dt;cc.combatTick(r,dt);d-=dt}}
function cccast(id,a){const k=cc.skillsFor(r).find(k=>k.id===id);A(cc.castArc(r,id,a));if(k.confirm)A(cc.commitLoaded(r,a));ccstep(k.wind+.03);sb.inspectDraw(ctx,canvas,r)}
cccast('fangs',{x:8,y:150});r.r.fire=100;cccast('carnival',target);r.r.water=100;r.r.wind=100;cccast('serpent',{x:8,y:150});cccast('hydra',{x:8,y:150});cccast('shock',target);cccast('windblast',target);cccast('sandburst',target);cccast('heatbuster',target);ccstep(.2);sb.inspectDraw(ctx,canvas,r);A(drawCalls.includes('arc')&&drawCalls.includes('ellipse')&&drawCalls.includes('line'));
A(source.includes('aria-labelledby="ba-formula-title"'));A(source.includes('data-formula-slot'));A(source.includes('class="notranslate"'));Math.random=oldRandom;
console.log('PASS canvas rendering for all new alchemy visuals and formula book markup');
