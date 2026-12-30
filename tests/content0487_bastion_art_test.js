'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../Companion Files/content-bastion.js'),'utf8');
class Image{constructor(){this.complete=true;this.naturalWidth=2048;}}
const context={Image,console,devicePixelRatio:1,matchMedia:()=>({matches:false})};vm.createContext(context);
vm.runInContext(source.replace('g.MIDIR_BASTION={','g.drawForTest=draw;g.MIDIR_BASTION={'),context);const C=context.MIDIR_BASTION_CORE,M=C.BASTION_ATLAS;
A.equal(M.size,2048);A.equal(M.cell,128);A.equal(Object.keys(M.zones).length,3);
for(const [key,z] of Object.entries(M.zones)){
 const file=fs.readFileSync(path.join(__dirname,'../Companion Files',z.file));A.equal(file.toString('ascii',0,4),'RIFF');A.equal(file.toString('ascii',8,12),'WEBP');A.equal(file.toString('ascii',12,16),'VP8X');A.equal(file.readUIntLE(24,3)+1,2048);A.equal(file.readUIntLE(27,3)+1,2048);A(file.length<2e6);A(file[20]&0x10);
 const bounds=[],add=r=>{const [x,y,w,h]=r;A(x>=0&&y>=0&&x+w<=2048&&y+h<=2048);for(const [a,b,c,d] of bounds)A(x+w<=a||a+c<=x||y+h<=b||b+d<=y,'atlas cells overlap');bounds.push(r)};
 for(const arr of Object.values(z.rooms))for(const r of arr)add(r);
 let index=0;for(const a of Object.values(z.actors)){A.equal(a.first,index);A(a.idleHeight>35&&a.idleHeight<116);for(let i=0;i<a.frames;i++)add(C.atlasFrame(index++));}A.equal(index,66);
}
const expected=['ironbound-infantry','bastion-arbalest','bulwark-guard','chainkeeper','inkbound-scribe','astral-archivist','shard-guardian','ink-wraith','rootbound-thrall','sporecaster','bramble-bulwark','vinethread-hexer'];
let i=0;for(const floor of [1,11,21])for(const role of ['melee','ranged','guard','support'])A.equal(C.actorArtKey(C.FLOORS[floor-1],{role}),expected[i++]);
for(const f of C.FLOORS){
 const s=C.makeRun(f.floor,'as'),boss=f.rooms.find(r=>r.boss);
 A.equal(C.terrainVariant(f,f.rooms[0]).index,0);A.equal(C.terrainVariant(f,f.rooms[0]).turn,C.entranceSide(f));A(C.walkable(s,C.interestSpot(s,'stairs'),3));
 for(const r of f.rooms){const v=C.terrainVariant(f,r);A(M.zones[C.artZone(f)].rooms[v.kind][v.index]);}
 if(boss){A(Math.abs(boss.w*boss.h-3*(f.floor<=10?116*88:120*96))<1e-5);A.equal(C.terrainVariant(f,boss).index,f.floor%10===0?1:0);A(M.zones[C.artZone(f)].actors[C.actorArtKey(f,{role:'boss'})]);}
 for(const a of f.rooms)for(const b of f.rooms)if(a.id<b.id)A(Math.abs(a.x-b.x)>(a.w+b.w)/2||Math.abs(a.y-b.y)>(a.h+b.h)/2,'enlarged rooms remain distinct');
 for(const h of s.geo.halls){const a=s.geo.rooms.find(r=>r.id===h.a),b=s.geo.rooms.find(r=>r.id===h.b);A(h.w>0&&h.h>0);A(h.dx?Math.abs(b.x-a.x)>(a.w+b.w)/2:Math.abs(b.y-a.y)>(a.h+b.h)/2);}
}
let e={hp:10,role:'melee'};A.equal(C.actorPose(e,1),0);A([1,2].includes(C.actorPose(e,1,true)));e.wind={};A.equal(C.actorPose(e,1),3);e.wind=null;e.visualStrike=1;A.equal(C.actorPose(e,1.05),4);A.equal(C.actorPose(e,1.25),5);e.visualHit=2;A.equal(C.actorPose(e,2.05),6);e.hp=0;e.defeatedAt=3;A.equal(C.actorPose(e,3.1),7);A.equal(C.actorPose(e,3.3),8);
e={hp:50,role:'boss',visualAttack:2,wind:{}};A.equal(C.actorPose(e,1),9);e.wind=null;e.visualStrike=1;A.equal(C.actorPose(e,1.1),10);A.equal(C.actorPose(e,1.2),11);
const images=[],ctx=new Proxy({drawImage:(...args)=>images.push(args),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const canvas={getBoundingClientRect:()=>({width:900,height:650})};
for(const floor of [5,15,25]){const s=C.makeRun(floor,'as'),r=s.f.rooms.find(r=>r.boss);Object.assign(s.player,{x:r.x,y:r.y});s.room=r.id;C.entered(s,r);images.length=0;context.drawForTest(ctx,canvas,s,1);A(images.some(q=>q[0].src===M.zones[C.artZone(s.f)].file));const meta=M.zones[C.artZone(s.f)].actors[C.actorArtKey(s.f,{role:'boss'})],src=C.atlasFrame(meta.first);A(images.some(q=>q.slice(1,5).join()===src.join()),'boss sprite drawn at idle');}
console.log('PASS three compact atlases, 198 distinct animation slots, all floor variants and enemy roles, 3x arenas, preserved geometry, entrance and draw paths');
