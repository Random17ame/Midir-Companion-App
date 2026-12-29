'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
require('../Companion Files/content-bastion.js');
const C=global.MIDIR_BASTION_CORE,oldRandom=Math.random;
Math.random=()=>.99;
const setup=kit=>{const s=C.makeRun(1,kit);const [e,e2]=require("./bastion-combat-fixture")(C,s);Object.assign(e,{x:8,y:150,hp:10000,max:10000});Object.assign(e2,{x:-20,y:180,hp:10000,max:10000});return [s,e,e2]};
function step(s,d){while(d>1e-8){const dt=Math.min(d,.05);s.t+=dt;C.combatTick(s,dt);d-=dt;}}
function cast(s,id,a){const k=C.allSkills(s).find(k=>k.id===id);A(k,id);A(C.castArc(s,id,a),id+' cast');if(k.confirm)A(C.commitLoaded(s,a),id+' confirm');step(s,k.wind+.001);}
let [s,e,e2]=setup('fa');A.equal(C.slotSkill(s,0).id,'watercannon');A(!C.skillsFor(s).some(k=>/fire.?bolt/i.test(k.name)));
const hp=e.hp,side=e2.hp;cast(s,'flameburst',e);A(e.hp<hp);A(e.stunnedUntil>s.t);A.equal(e2.hp,side);
const first=e.hp;step(s,.6);A(e.hp<first);A(e.stunnedUntil>s.t);
step(s,1.8);A(e.x>8);A.equal(e2.hp,side);A.equal(s.r.fire,60);step(s,.3);
A(C.worldClick(s,e));step(s,.16);A.equal(s.r.water,30);A.equal(s.r.wind,10);
[s,e,e2]=setup('fa');const q={x:8,y:150};e2.x=20;e2.y=155;
A(C.faSetFormula(s,['water','water','wind','fire']));
for(let i=0;i<5;i++){cast(s,'fangs',q);A(e.stunnedUntil>s.t);}
A(e2.x<20);A(s.r.fangCharges<1);A(!C.castArc(s,'fangs',q));A(C.faFangsWait(s)>0);
A.equal(C.faFull(s),1);let before=s.r.fangCharges;step(s,.5);A(s.r.fangCharges>before);step(s,3);A(s.r.fangCharges>=1);
cast(s,'carnival',e);A.equal(C.faFull(s),0);for(const el of ['fire','water','wind','earth'])A.equal(s.r[el],0);
s.r.fire=100;s.r.earth=100;cast(s,'serpent',q);A.equal(C.faFull(s),0);
s.r.fangCharges=1.25;s.r.water=67;s.winner=true;let n=C.advanceExpedition(s,false);A.equal(n.r.fangCharges,1.25);A.equal(n.r.water,67);A.deepEqual(n.r.faFormula,s.r.faFormula);
A(C.skillUpgradePool(n).some(b=>b.id==='skill:fangs:cd'));
console.log('PASS FA water default, five cone hits and stun/knockback, off-axis exclusion, five Fangs charges/recharge, percentage energy, payoffs and carry');

[s,e,e2]=setup('mp');A(!C.skillsFor(s).some(k=>/Control Marionette/.test(k.name)));A.equal(C.slotSkill(s,0).id,'actseven');A.equal(C.slotSkill(s,7).id,'chorus');
const h=e.hp;cast(s,'downbeat',e);cast(s,'tempo',e);cast(s,'actfour',e);A.equal(C.mpActive(s).length,3);A(!C.castArc(s,'acttwo',e));cast(s,'chorus');A(e.hp<h);A.equal(C.mpActive(s).length,3);
cast(s,'showstopper',{x:e.x,y:e.y});A.equal(C.mpActive(s).length,3);A(C.mpActive(s).every(p=>p.id==='showstopper'));for(const id of ['downbeat','tempo','actfour'])A(s.r.cd[id]<=s.t);
A(!C.castArc(s,'moving',e));step(s,1.6);A.equal(C.mpActive(s).length,0);cast(s,'downbeat',e);const p=C.mpActive(s)[0];cast(s,'moving',p);A.equal(C.mpActive(s).length,0);A.equal(s.player.x,p.x);
cast(s,'livewire',e);A(e.liveWireUntil>s.t);A(C.enemyStatuses(s,e).some(st=>st.key==='liveWireUntil'));
s.winner=true;n=C.advanceExpedition(s,false);A.equal(C.mpActive(n).length,0);A(n.r.cd.livewire>0);
console.log('PASS MP wireless three-puppet concurrency, chorus weaving, Showstopper replacement/reset, relocation, Live Wire and floor cleanup');

[s,e,e2]=setup('bb');A.equal(C.bbStage(s),0);A.equal(C.bbRouteSkill(s,'routeignite').id,'flurry');A.equal(C.bbRouteSkill(s,'routecharge').id,'chargingstrike');A.equal(C.bbRouteSkill(s,'routefocus').id,'focusfist');
A(C.castArc(s,'routeignite',e));step(s,.13);A.equal(C.bbStage(s),1);A.equal(C.bbRouteSkill(s,'routefocus').id,'somersault');A(!C.castArc(s,'hammer',e));
A(C.castArc(s,'routefocus',e));step(s,.19);A.equal(C.bbStage(s),2);A.equal(C.bbRouteSkill(s,'routecharge').id,'pummel');
A(C.loadSkill(s,'routecharge'));A.equal(s.r.loaded.id,'pummel');A(C.worldClick(s,e));step(s,.23);A.equal(C.bbStage(s),0);A(s.r.fury>0);A(s.r.cd.pummel>s.t);
s.r.fury=90;cast(s,'piercing',e);A.equal(s.r.fury,60);A(s.r.absoluteUntil>s.t);cast(s,'berserk');A.equal(s.r.berserkLevel,1);A.equal(s.r.fury,30);
s.boons.comboReset=1;A.equal(C.bbResetChance(s),.3);s.r.cd.uppercut=s.t+9;s.r.cd.flurry=s.t+9;s.r.cd.tumble=s.t+9;
C.bbCrit(s,'uppercut',()=>.3);A(s.r.cd.uppercut>s.t);A.equal(s.r.cd.tumble,s.t);
C.bbCrit(s,'uppercut',()=>.299);A.equal(s.r.cd.uppercut,s.t);A(s.r.cd.flurry>s.t);
s.r.cd.flurry=s.t+9;C.bbCrit(s,'flurry',()=>.99);A(s.r.cd.flurry<s.t+9&&s.r.cd.flurry>s.t);
s.boons.comboReset=2;A.equal(C.bbResetChance(s),.5);s.boons.comboReset=3;A.equal(C.bbResetChance(s),.51);s.boons.comboReset=52;A.equal(C.bbResetChance(s),1);A(!C.rollComboReset(s,()=>0));
s=C.makeRun(5,'bb');A(C.rollComboReset(s,()=>.99));s.pending=true;A(C.rewardOffers(s,()=>0).some(b=>b.id==='comboReset'));A(C.selectReward(s,'comboReset'));A(C.confirmReward(s));A.equal(C.bbResetChance(s),.3);
n=C.makeRun(9,'bb',s.boons);A(C.rollComboReset(n,()=>.99));n.pending=true;A(C.selectReward(n,'comboReset'));A(C.confirmReward(n));A.equal(C.bbResetChance(n),.5);
n.r.fury=52;n.r.comboStage=2;n.r.comboUntil=n.t+4;n.r.cd.pummel=n.t+6;n.winner=true;s=C.advanceExpedition(n,false);A.equal(s.r.fury,52);A.equal(C.bbStage(s),2);A.equal(s.r.cd.pummel,6);A.equal(C.bbResetChance(s),.5);
A(C.skillUpgradePool(s).some(x=>x.id==='skill:pummel:damage'));A(!C.skillUpgradePool(s).some(x=>x.id.includes('route')));
// Real combat hits, not just the helper, reset Fighter cooldowns when a qualifying crit succeeds.
let [critRun,critEnemy]=setup('bb');critRun.boons.comboReset=2;critRun.r.cd.uppercut=10;critRun.r.cd.tumble=10;Math.random=()=>0;
A(C.castArc(critRun,'routecharge',critEnemy));step(critRun,.5);A(critRun.r.cd.chargingstrike<=critRun.t);A(critRun.r.cd.uppercut<=critRun.t);A(critRun.r.cd.tumble<=critRun.t);Math.random=()=>.99;
console.log('PASS BB shared stage, three mixed routes, individual recovery, Fury spends and buffs, independent critical effects, reset ranks and cache availability before floor 20, carry');
for(const kit of ['fa','mp','bb']){s=C.makeRun(1,kit);const slots=C.skillsFor(s).map(k=>C.skillSlot(s,k));A.equal(new Set(slots).size,slots.length);A(slots.every(i=>C.DEFAULT_KEYS['slot'+i]));}
// Render new kits and active indicators through the same canvas surface as the deployment smoke test.
const code=fs.readFileSync(path.join(__dirname,'../Companion Files/content-bastion.js'),'utf8').replace('g.MIDIR_BASTION={','g.renderTest=draw;g.MIDIR_BASTION={');
const sandbox={console};vm.createContext(sandbox);vm.runInContext(code,sandbox);
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]??(()=>{}),set:(obj,k,v)=>(obj[k]=v,true)});
const canvas={width:0,height:0,getBoundingClientRect:()=>({width:900,height:500})};
for(const arc of ['fa','mp','bb']){const r=sandbox.MIDIR_BASTION_CORE.makeRun(1,arc);if(arc==='mp')r.r.puppets[0]={x:0,y:150,slot:0,id:'downbeat',until:3,hits:[]};if(arc==='bb'){r.r.fury=74;r.r.absoluteUntil=4;}sandbox.renderTest(ctx,canvas,r)}
console.log('PASS new kits hotkeys and canvas render smoke');
Math.random=oldRandom;
