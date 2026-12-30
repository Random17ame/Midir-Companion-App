'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('Companion Files/content-bastion.js','utf8');
class Image {constructor(){this.complete=true;} set src(v){this.url=v;this.naturalWidth=v.includes('merchant-idle')?512:v.includes('weapon-atlas')?1056:2048;} get src(){return this.url;}}
const context={Image,console,devicePixelRatio:1,matchMedia:()=>({matches:false})};vm.createContext(context);
vm.runInContext(source.replace('g.MIDIR_BASTION={','g.drawForTest=draw;g.MIDIR_BASTION={'),context);
const C=context.MIDIR_BASTION_CORE;
const frames=[0,1,2,3,2,1,0];
frames.forEach((frame,i)=>A.equal(C.merchantFrame(i/4),frame));
const file=fs.readFileSync('Companion Files/assets/bastion/merchant-idle.webp');
A.equal(file.toString('ascii',12,16),'VP8L');const dim=file.readUInt32LE(21);A(dim&(1<<28));A.equal((dim&0x3fff)+1,512);A.equal(((dim>>>14)&0x3fff)+1,128);
const images=[],ctx=new Proxy({drawImage:(...args)=>images.push(args),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const canvas={getBoundingClientRect:()=>({width:390,height:650})};
const s=C.makeRun(5,'sg'),r=s.f.rooms.find(r=>r.enemies&&!r.boss);s.merchantRoom=r.id;s.merchantUsed=false;s.enc[r.id].remaining=0;s.room=r.id;Object.assign(s.player,C.interestSpot(s,'merchant'));
A.equal(C.interestTarget(s).kind,'merchant');
for(let i=0;i<frames.length;i++){s.t=i/4;images.length=0;context.drawForTest(ctx,canvas,s,1);const merchant=images.find(q=>q[0].src?.includes('merchant-idle'));A(merchant);A.deepEqual(merchant.slice(1,5),[frames[i]*128,0,128,128]);}
s.merchantUsed=true;images.length=0;context.drawForTest(ctx,canvas,s,1);A(!images.some(q=>q[0].src?.includes('merchant-idle')));
A(fs.readFileSync('service-worker.js','utf8').includes('assets/bastion/merchant-idle.webp'));
console.log('PASS four-frame merchant idle atlas, canvas rendering, interaction, consumed trader state and offline registration');
