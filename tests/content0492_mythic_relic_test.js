'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');
const storage={};global.localStorage={getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v};
require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE,B=global.MIDIR_BASTION;
const elements=['fire','water','wind','earth'];
const setup=(kit,ids=[],floor=1)=>{const s=C.makeRun(floor,kit);for(const id of ids)A(C.mythicGrant(s,id),id);const es=require('./bastion-combat-fixture')(C,s,3);es.forEach((e,i)=>Object.assign(e,{x:s.player.x+(i+1)*8,y:s.player.y+5,hp:1000,max:1000,role:'melee',next:999}));return [s,...es]};
const step=(s,n)=>{for(let t=0;t<n;t+=.05){const dt=Math.min(.05,n-t);s.t+=dt;C.combatTick(s,dt)}};
const cast=(s,id,a=s.player)=>{const k=C.skillsFor(s).find(k=>k.id===id);A(k,id);A(C.castArc(s,id,a),id);if(k.confirm)A(C.commitLoaded(s,a),id+' confirm');step(s,(k.wind||0)+.02)};
const raw=(s,e,id,n)=>{s.r.effectSkill=id;C.damage(s,e,n);s.r.effectSkill=null};
for(let n=1;n<=100;n++){const w=C.relicWeight(n);A(Math.abs(w.reduce((a,b)=>a+b,0)-100)<1e-7);if(n>=90){A.equal(C.relicQuality(n,()=>0),3);A.equal(C.relicQuality(n,()=>.99999),5)}}
A.equal(C.relicQuality(10,()=>.999),3);A.equal(C.relicQuality(10,()=>0),1);
for(let seed=1;seed<=300;seed++){const schedule=C.mythicSchedule(seed);A(schedule.length===2||schedule.length===3);A.equal(new Set(schedule).size,schedule.length);A(schedule.every(n=>n>=3&&n<=100));}
for(const arc of Object.keys(C.KITS)){let [s]=setup(arc);const ids=C.MYTHIC_RELICS[arc];A.equal(ids.length,3);for(const [id] of ids){A(C.mythicGrant(s,id));A(!C.mythicGrant(s,id));}A.equal(C.boonInventory(s).filter(q=>q.id.startsWith('mythic:')).length,3);s.winner=true;const n=C.advanceExpedition(s,false);A.equal(n.boons.mythic.length,3);A(ids.every(([id])=>C.mythic(n,id)));}
{
 let [s]=setup('fa');const pool=C.skillUpgradePool(s),q=pool.find(q=>q.id==='skill:fangs:radius'),roll=C.relicMultiline(s,q,pool,()=>0,5);
 A.equal(roll.lines,5);A.equal(new Set(roll.id.split(':')[2].split('+')).size,5);s.pending=true;s.rewardOffers=[roll];A(C.selectReward(s,roll.id));A(C.confirmReward(s));for(const t of roll.id.split(':')[2].split('+'))A.equal(C.upgradeRank(s,'fangs',t),1);
 A(!pool.some(q=>q.id==='skill:watercannon:cd'));A(pool.some(q=>q.id==='skill:fangs:leech'));
 const f=s.f; s.f={...f,floor:100};s.rewardOffers=null;s.pending=true;const offers=C.rewardOffers(s,()=>.7);A(offers.every(q=>q.unique||q.lines>=3));s.f=f;
}
{
 let found=false;for(let seed=1;seed<150&&!found;seed++){const floor=C.mythicSchedule(seed)[0];if(floor>30)continue;const s=C.makeRun(floor,'ek',{weapon:{seed,tier:0,claims:{}}});const rooms=s.f.rooms.filter(r=>r.puzzle?.kind==='secret'),hits=rooms.filter(r=>C.mythicOffer(s,r));A.equal(hits.length,1);s.relicMythic=C.mythicOffer(s,hits[0]);s.pending=true;const q=C.rewardOffers(s,()=>0)[0];A(q.unique);A(C.selectReward(s,q.id));A(C.confirmReward(s));A(C.mythic(s,q.id.slice(7)));found=true;}A(found)
}
{
 let [s,e]=setup('ek',['cataclysm','frozenDominion','unboundSteel']);C.mythicAfterCast(s,{id:'steel'},{q:s.player});C.mythicAfterCast(s,{id:'smash'},{q:s.player});A.equal(e.hp,1000);C.mythicAfterCast(s,{id:'windmill'},{q:s.player});A(e.hp<1000);A(s.r.frozenUntil>s.t+19);const old=e.hp;C.mythicTick(s,.1);A(e.hp<old);raw(s,e,'steel',10);A.equal(s.r.stacks,1);
}
{
 let [s,e,f]=setup('as',['ricochet','alchemicalNexus','elementalOverflow']);raw(s,e,'arrow',20);A(f.hp<1000);C.mythicAfterCast(s,{id:'gale'},{q:s.player});A.equal(s.r.tornadoes.length,1);const q=s.r.tornadoes[0];C.mythicTick(s,.3);A(q.x!==s.player.x||q.y!==s.player.y);s.r.fire=3;s.r.cd.triple=99;cast(s,'ember',e);A(s.r.cd.triple<99);
}
{
 let [s,e,f,g]=setup('dd',['stormConduit','eternalTwilight','soulDevourer']);s.r.residual=8;cast(s,'surge',e);A(s.r.twilightWell);s.r.residual=0;Object.assign(s.player,s.r.twilightWell);step(s,1.05);A.equal(s.r.residual,1);cast(s,'blight',e);A([e,f,g].every(q=>q.blight>s.t));s.r.dorcha=0;s.player.hp=50;C.damage(s,e,1e5);A(s.r.dorcha>=2&&s.player.hp>50);const mem=C.floorMemory(s);A(mem.twilightWell);const n=C.makeRun(1,'dd',s.boons,false,null,{1:mem});A(n.r.twilightWell)
}
{
 let [s,e]=setup('hs',['echoingSanctuary','divineOverflow','shatteredHalo']);cast(s,'pulse',s.player);A(s.r.fields[0].follow&&s.r.fields[0].until-s.t>44);let old=e.hp;cast(s,'echo',s.player);A(e.hp<old);s.r.ward=5;s.r.wardUntil=s.t+10;old=e.hp;C.lose(s,10);A(e.hp<old&&s.r.ward===0);
}
{
 let [s,e]=setup('sg',['divineReflection','judgmentFaithful','penanceUnbound']);s.r.oath=true;cast(s,'rend',e);A(s.r.rendUntil-s.t>2.3);let old=e.hp;C.lose(s,10,false,e);A(e.hp<old&&s.r.rendParried&&s.player.hp===100);s.r.virtue=100;cast(s,'retribution');A(s.r.consecration);s.r.pledgeUntil=s.t+10;C.mythicAfterCast(s,{id:'zeal'},{});A(s.r.penance>0);
}
{
 let [s,e,f]=setup('ev',['chainDetonation','overpressure','perpetualEngine']);const old=s.r.shells;raw(s,e,'charge',10);A(s.r.shells>old);e.hp=1;raw(s,e,'blast',100);A(f.hp<1000);s.r.pressure=100;s.r.shells=20;cast(s,'blast');A(f.hp<980)
}
{
 let [s,e]=setup('ag',['walkingArsenal','autonomousArtillery','deadeyeGambit']);C.mythicTick(s,.1);A.equal(C.agZoneCount(s),1);A.equal(s.r.energy,0);A(C.castArc(s,'barrage',e));A(!C.skillMovementLocked(s));C.endBarrage(s);e.hp=1;raw(s,e,'scope',100);A(s.r.events.length>0)
}
{
 let [s,e,f]=setup('mp',['ensemblePerformance','fourthString','encore']);Object.assign(e,{x:s.player.x+4,y:s.player.y});const prev=Math.random;Math.random=()=>0;try{cast(s,'actone',e);A(e.hp<980);step(s,.4)}finally{Math.random=prev}e.hp=1;s.r.cd.showstopper=s.t+20;raw(s,e,'actone',100);A(s.r.cd.showstopper<=s.t+18)
}
{
 let [s,e,f]=setup('fa',['philosopherCatalyst','immortalHydra','unstableCompound']);A.equal(s.r.faFormula.length,8);A(!C.faSetFormula(s,elements));A(C.faSetFormula(s,Array(8).fill('wind')));A.equal(C.skillRadius(s,'fangs',10),18);A(C.faSetFormula(s,[...elements,...elements]));cast(s,'hydra',e);A.equal(s.r.faZones[0].until,Infinity);s.r.cd.hydra=s.t;cast(s,'hydra',f);A.equal(s.r.faZones.length,1);A.equal(s.r.faZones[0].x,f.x);for(const x of elements)s.r[x]=100;let old=f.hp;const prev=Math.random;Math.random=()=>0;try{cast(s,'watercannon',e);step(s,.6)}finally{Math.random=prev}A(f.hp<old);const mem=C.floorMemory(s);A(mem.hydra);s.winner=true;const n=C.advanceExpedition(s,false);A.equal(n.r.faFormula.length,8);A.deepEqual(n.r.faFormula,[...elements,...elements])
}
{
 let [s,e,f]=setup('bb',['endlessFury','aftershock','perfectCounter']);C.lose(s,3);A(s.r.endlessUntil>s.t);A.equal(s.r.fury,C.BB.furyUnit*C.BB.furyMax);raw(s,e,'uppercut',20);A(f.hp<1000);s.r.travel={tumble:true,immune:true,start:s.t,end:s.t+1};C.lose(s,5);A(s.r.perfectReady);s.r.travel=null;C.mythicCastStart(s,{id:'uppercut'});A(!s.r.perfectReady);A.equal(s.r.perfectSkill,'uppercut')
}
{
 let [s,e]=setup('ek',['hunterMark','glassCrown','phoenixFeather','adrenaline','vampiricPact','merchantFortune','temporalFracture']);e.hp=1;raw(s,e,'bash',100);A.equal(s.r.hunterStacks,1);A(C.skillCooldown(s,'bash',10)<10);s.player.hp=20;A(!C.use(s,3));C.lose(s,1e5);A.equal(s.r.hunterStacks,0);A.equal(s.player.hp,50);A(s.boons.phoenixSpent);s.jumpUntil=0;C.lose(s,1e5);A(s.ended)
}
const src=fs.readFileSync('Companion Files/content-bastion.js','utf8');for(const hex of ['#77634e','#397049','#345c99','#7848a1','#94600b'])A(src.includes(hex));A(src.includes('relicCaption(b)'));
console.log('PASS rarity curves and unique schedule; all ten class inventories, persistence, compatible multi-line rewards and representative combat interactions for each kit and universal relics');
