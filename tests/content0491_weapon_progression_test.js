'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');
const storage={};global.localStorage={getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v};
require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE,B=global.MIDIR_BASTION;
A.equal(C.WEAPON_QUOTA.reduce((a,b)=>a+b,0),10);A(C.WEAPON_QUOTA.slice(7).reduce((a,b)=>a+b,0)>5);
A.deepEqual(C.WEAPON_TIERS,['Base','Demonic','Celtic','Apostle','Divine','Revenant','Perseus','Nightbringer','Soul Liberator']);
A.equal(C.weaponZone(80),8);A.equal(C.weaponZone(81),9);
for(const arc of Object.keys(C.KITS)){
 let boons=null;
 for(const f of C.FLOORS){
  const s=C.makeRun(f.floor,arc,boons||undefined),plan=C.weaponPlan(f,s.boons.weapon.seed);
  A.equal(plan.length,C.WEAPON_QUOTA[(f.floor-1)%10]);A.equal(new Set(plan).size,plan.length);
  A.deepEqual(plan,C.weaponPlan(f,s.boons.weapon.seed));
  for(const id of plan){const r=f.rooms.find(r=>r.id===+id.split(':')[0]);A(r.boss||r.puzzle&&r.puzzle.kind!=='secret');A(C.weaponDrop(s,{id,x:r.x,y:r.y}));A.equal(C.weaponDrop(s,{id,x:r.x,y:r.y}),false);}
  A(!C.weaponDrop(s,{id:'teaser:1',teaser:true}));A(!C.weaponDrop(s,{id:'1:add:2',guardianAdd:true}));
  if(f.floor%10===0){let tier=f.floor/10;A.equal(C.weaponReadyTier(s),tier);A.equal(C.weaponFragments(s,tier),10);A(C.upgradeWeapon(s,'campfire'));A.equal(C.weaponTier(s),tier);A.equal(C.weaponMultiplier(s),1+.03*tier);A(!C.upgradeWeapon(s,'campfire'));}
  boons=s.boons;
 }
 A.equal(C.weaponTier(C.makeRun(1,arc)),0,'new expedition resets weapon');
}
{
 // Drop via actual damage, and retry rolls back only unsaved state.
 let s=C.makeRun(2,'as'),id=C.weaponPlan(s.f,s.boons.weapon.seed)[0],r=s.f.rooms.find(r=>r.id===+id.split(':')[0]);C.spawn(s,r,+id.split(':')[1]);const e=s.enemies.find(e=>e.id===id);C.damage(s,e,1e6);
 A.equal(C.weaponFragments(s,1),1);const retry=C.advanceExpedition(s,false);A.equal(C.weaponFragments(retry,1),0);
 A.equal(C.weaponFragments(C.makeRun(2,'as',s.boons),1),1);
}
{
 // Upgrade at a safe campfire, persist and prevent repeat claims after reload/backtracking.
 let s;
 for(let f=1;f<=10;f++){s=C.makeRun(f,'sg',s?.boons);for(const id of C.weaponPlan(s.f,s.boons.weapon.seed))C.weaponDrop(s,{id,x:0,y:0});}
 A(C.canCampfire(s));A(C.forgeAndSave(s,'campfire'));A.equal(C.weaponTier(s),1);
 const backup=B.exportState();A.equal(backup.arcanaProgress.sg.expedition.boons.weapon.tier,1);B.importState(JSON.parse(JSON.stringify(backup)));const n=C.resumeExpedition(10,'sg');A.equal(C.weaponTier(n),1);A.equal(C.weaponFragments(n,1),10);A(!C.weaponReadyTier(n));
 for(const id of C.weaponPlan(n.f,n.boons.weapon.seed))A(!C.weaponDrop(n,{id,x:0,y:0}));
}
{
 // Older expeditions with cleared history recover corresponding fragment credit.
 const history={};for(let i=1;i<=10;i++)history[i]={complete:true};
 const s=C.makeRun(11,'as',{},false,null,history);A.equal(C.weaponFragments(s,1),10);A.equal(C.weaponReadyTier(s),1);
 A.equal(C.weaponFragments(s,2),0);
 // No auto-upgrade: actual forge is restricted to a safe room or a trader.
 s.pending=true;A(!C.upgradeWeapon(s,'campfire'));s.pending=false;A(!C.upgradeWeapon(s,'merchant'));
 const r=s.f.rooms.find(r=>r.enemies&&!r.boss);s.merchantRoom=r.id;s.merchantUsed=false;s.enc[r.id].remaining=0;s.room=r.id;Object.assign(s.player,{x:r.x,y:r.y});A(C.upgradeWeapon(s,'merchant'));
 A.equal(C.weaponTier(s),1);
 // Real damage multiplier, independent of a relic.
 const a=C.makeRun(11,'as',{weapon:{seed:1,tier:1,claims:{}},power:2}),b=C.makeRun(11,'as',{weapon:{seed:1,tier:0,claims:{}},power:2});
 const victim=s=>({id:'fake',role:'melee',hp:1000,max:1000,x:s.player.x,y:s.player.y,room:1});
 const ea=victim(a),eb=victim(b);C.damage(a,ea,100);C.damage(b,eb,100);A(Math.abs((1000-ea.hp)/(1000-eb.hp)-1.03)<1e-9);
}
const source=fs.readFileSync('Companion Files/content-bastion.js','utf8');A(source.includes('data-forge'));A(source.includes('ba-weapon'));A(source.includes('weaponDrop(s,e)'));
console.log('PASS all ten Arcana and thirty floors: zone quotas, seeded required-enemy drops, no duplication, actual kills, retries, migration, damage multiplier, campfire/merchant upgrades and save/reload');
const atlas=fs.readFileSync('Companion Files/assets/bastion/weapon-atlas.webp');
A.equal(atlas.toString('ascii',0,4),'RIFF');A.equal(atlas.toString('ascii',8,12),'WEBP');A.equal(atlas.toString('ascii',12,16),'VP8L');A.equal(atlas[20],0x2f);const dim=atlas.readUInt32LE(21);A(dim&(1<<28));A.equal((dim&0x3fff)+1,1056);A.equal(((dim>>>14)&0x3fff)+1,864);A(atlas.length<1e6);
const sourceFiles=['bow','staff','two-handed-sword','healing-wand','shield','lance','dual-guns','cylinder','control-bars','knuckles'];for(const name of sourceFiles)A(fs.readFileSync('Companion Files/gear-item-icons.js','utf8').includes('assets/equipment/'+name+'.png'));
A(fs.readFileSync('service-worker.js','utf8').includes('assets/bastion/weapon-atlas.webp'));
console.log('PASS transparent 99-cell weapon atlas, original Soul Liberator files and offline registration');
