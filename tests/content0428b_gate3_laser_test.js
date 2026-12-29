'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
require('../Companion Files/content-movement.js');require('../Companion Files/content-gate3.js');
const G=global.MIDIR_GATE3,T=G.T;
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const until=(r,t)=>{while(!r.done&&r.elapsed<t-1e-8)G.step(r,Math.min(T.step,t-r.elapsed));};
const run=(hp=100,cfg={})=>{const r=G.makeRun({party:1,mode:'rounds',rounds:20,...cfg},()=>.5);r.boss.hp=hp;r.next=Infinity;r.idleJet=r.idleMinor=true;return r;};
for(const hp of [100,40]){
 const r=run(hp),a=G.startLaser(r);assert(G.taunt(r));until(r,a.lock);near(a.directionLock,a.fire-.2);assert.equal(a.beams.length,hp<60?5:3);
 const b=a.beams[0],before=G.beamEnd(b,r.player);
 r.player.x+=40;assert.notDeepEqual(G.beamEnd(b,r.player),before);
 until(r,a.directionLock-.03);assert(!a.directionLocked);
 r.player.x+=50;const latest=G.beamEnd(b,r.player);
 until(r,a.directionLock);assert(a.directionLocked);assert.deepEqual(b.lockedEnd,latest);
 const frozen=a.beams.map(b=>({...b.lockedEnd}));
 const freeze=r.elapsed;r.paused=true;G.step(r,1);near(r.elapsed,freeze);r.paused=false;
 // Jump plus walking does not give beam immunity; it must move out of the committed path.
 assert(G.jump(r));const dx=r.player.x-r.boss.x,dy=r.player.y-r.boss.y,d=Math.hypot(dx,dy);
 r.player.goal={x:r.player.x+dy/d*200,y:r.player.y-dx/d*200};
 until(r,a.fire);assert.equal(r.player.hp,100);assert.equal(r.stats.laserDodges,1);
 const fired=r.fx.find(x=>x.kind==='laser');assert.deepEqual(fired.rays.map(b=>b.to),frozen);
 // Scorch carries the same endpoints, not a second aim.
 r.player.x+=30;assert.deepEqual(fired.rays.map(b=>b.to),frozen);
}
// A jump in place remains vulnerable. A skipped-frame tick freezes before evaluating impact.
let r=run(),a=G.startLaser(r);until(r,a.lock);until(r,a.directionLock);assert(G.jump(r));until(r,a.fire);assert(r.player.hp<100);assert.equal(r.stats.laserDodges,0);
r=run();a=G.startLaser(r);until(r,a.lock);until(r,a.directionLock-.05);const origin={...r.player};r.player.goal={x:r.player.x+200,y:r.player.y};G.step(r,.25);
assert(a.directionLocked);assert(a.beams[0].lockedTarget.x>origin.x);assert(a.beams[0].lockedTarget.x<r.player.x);const fx=r.fx.find(x=>x.kind==='laser');near(fx.spawn,a.fire);assert.deepEqual(fx.rays.map(b=>b.to),a.beams.map(b=>b.lockedEnd));
// Warning opacity alone pulses; thickness and beam geometry remain constant until discharge.
r=run();a=G.startLaser(r);until(r,a.lock);const f=a.fire-r.config.flash;
near(G.warningOpacity(a,f-.01,r.config.flash),.74);
near(G.warningOpacity(a,f,r.config.flash),.9);
near(G.warningOpacity(a,f+.067,r.config.flash),.18);
near(G.warningOpacity(a,f+.134,r.config.flash),.9);
assert.equal(T.laserWarningWidth,3);assert.equal(T.laserWarningScreenWidth,1.7);assert.equal(G.config({flash:.1}).flash,.2);
assert(T.beamWidth>T.laserWarningWidth);assert(T.bossSpriteHeight<90&&T.bossSpriteWidth<164);near(T.orbSize/T.unitsPerMeter*2,2.8);near(T.orbRadius/T.unitsPerMeter,5.5);near(T.orbEndRadiusLow/T.unitsPerMeter,15);
const src=fs.readFileSync(require.resolve('../Companion Files/content-gate3.js'),'utf8');assert(src.includes('T.laserWarningWidth,`rgba(255,51,51,${warningAlpha})`'));assert(src.includes('screenBeam(p,pr(beam.lockedTarget||r.people[beam.target]),false,warningAlpha)'));assert(src.includes('firing?12:T.laserWarningScreenWidth'));assert(src.includes('assets/gate3/winged-sentinel-v3.png'));assert(src.includes('screenBeam(p,pr(beam.to),true)'));
console.log('PASS Gate 3: exact 0.2s per-beam direction lock, tracking before lock, walking/jumping out after lock, fixed impact/scorch rays, steady warning widths and opacity-only pulse, reference-based sprite/orb scale');
// Run the actual canvas renderer against a recording context at the bright/dim warning phases,
// after movement post-lock and at discharge. Rendering must share endpoints and never widen the telegraph.
const vm=require('node:vm');
const state={};let strokes=[],fills=[],images=[],cores=[],path=[],stack=[];
const ctx={
 save(){stack.push({...state});},restore(){Object.assign(state,stack.pop());},
 arc(x,y,r){cores.push({x,y,r});},beginPath(){path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},closePath(){},
 stroke(){strokes.push({style:state.strokeStyle,width:state.lineWidth,alpha:state.globalAlpha??1,path:[...path]});},
 drawImage(...args){images.push(args);},
 fill(){fills.push({style:state.fillStyle,path:[...path]});},
 createRadialGradient(){return {addColorStop(){}};},createLinearGradient(){return {addColorStop(){}};},
};
const painter=new Proxy(ctx,{get(o,k){return k in o?o[k]:k in state?state[k]:(()=>{});},set(o,k,v){state[k]=v;return true;}});
let rr=run();let aa=G.startLaser(rr);until(rr,aa.lock);
const context=vm.createContext({$:()=>({getContext:()=>painter}),run:rr,T,TAU:Math.PI*2,center:{x:0,y:0},project:p=>G.projectAt(rr,p),clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),paintArena(){},paintArenaScenery(){},bossSprite:{complete:true,naturalWidth:500},vfxAtlas:{complete:true,naturalWidth:1261,naturalHeight:1247},beamSprite:{complete:true,naturalWidth:2172,naturalHeight:724},beamEnd:G.beamEnd,warningOpacity:G.warningOpacity,haloCount:G.haloCount,polar:(a,d)=>({x:Math.cos(a)*d,y:Math.sin(a)*d}),M:{healerAvailable:global.MIDIR_CONTENT_MOVEMENT.healerAvailable,selfActive:global.MIDIR_CONTENT_MOVEMENT.selfActive,paintActor(){},paintAnchorLoaded(){},paintDefenseLoaded(){},anchorCursor(){},statusUpdate(){}},orbAt:G.orbAt});
vm.runInContext(src.slice(src.indexOf('function draw(){'),src.indexOf('function hud(){'))+'\nthis.paint=draw;',context);
function paint(){strokes=[];fills=[];images=[];cores=[];context.paint();return {warning:strokes.filter(x=>x.style==='#ff3030'),ground:fills.filter(x=>typeof x.style==='string'&&x.style.startsWith('rgba(255,51,51,'))};}
until(rr,aa.fire-rr.config.flash+.01);const bright=paint();assert(images.some(x=>x[0]===context.vfxAtlas));assert(!images.some(x=>x[0]===context.beamSprite));
until(rr,aa.fire-rr.config.flash+.077);const dim=paint();assert(!images.some(x=>x[0]===context.beamSprite));
assert.equal(bright.warning.length,3);assert.equal(dim.warning.length,3);assert(bright.warning[0].alpha>dim.warning[0].alpha);for(const x of [...bright.warning,...dim.warning])near(x.width,T.laserWarningScreenWidth*rr.camera.zoom);
assert.deepEqual(bright.ground.map(x=>x.path),dim.ground.map(x=>x.path));assert.notEqual(bright.ground[0].style,dim.ground[0].style);
until(rr,aa.directionLock);const locked=paint();rr.player.x+=45;const moved=paint();
// Camera follows the player, so compare direction vectors, not absolute projected coordinates.
const vectors=rows=>rows.map(x=>[x.path[1][0]-x.path[0][0],x.path[1][1]-x.path[0][1]]);
for(let i=0;i<3;i++){near(vectors(locked.warning)[i][0],vectors(moved.warning)[i][0]);near(vectors(locked.warning)[i][1],vectors(moved.warning)[i][1]);}
until(rr,aa.fire);paint();assert(strokes.some(x=>x.style==='#ff2424'&&x.width===12*rr.camera.zoom));assert.equal(images.filter(x=>x[0]===context.beamSprite).length,3);
// The one visible beam per halo shares the exact center, including after the
// phase threshold changes and when the camera is rotated or pitched.
for(const health of [100,59]){
 rr=run(health);context.run=rr;aa=G.startLaser(rr);until(rr,aa.lock);
 const count=aa.count;
 for(const firing of [false,true]){
  if(firing){until(rr,aa.fire);rr.boss.hp=health===100?59:100;}
  for(let i=0;i<24;i++){rr.camera.mode='custom';rr.camera.angle=i*Math.PI/12;rr.camera.pitch=.35+(i%3)*.30;rr.camera.zoom=.9+(i%4)*.5;paint();
   const rays=strokes.filter(x=>x.style===(firing?'#ff2424':'#ff3030'));
   const centers=cores.filter(x=>Math.abs(x.r-5.5*rr.camera.zoom)<1e-7);assert.equal(rays.length,count);assert.equal(centers.length,count);
   for(let j=0;j<count;j++){near(rays[j].path[0][0],centers[j].x);near(rays[j].path[0][1],centers[j].y);}
   if(firing)assert.equal(images.filter(x=>x[0]===context.beamSprite).length,count,'no duplicate floor laser art');
  }
 }
}
rr=run(20);context.run=rr;let oo=G.startOrb(rr);until(rr,oo.start+.05);paint();assert(images.some(x=>x[0]===context.vfxAtlas&&x[1]===0&&x[2]===0&&Math.abs(x[7]-2*T.orbSize*rr.orb.size*rr.camera.zoom)<1e-6));let circle=G.startCircle(rr);assert(circle);paint();assert(images.some(x=>x[0]===context.vfxAtlas&&x[1]>0&&x[2]===392));until(rr,circle.last.hit);paint();assert(images.some(x=>x[0]===context.vfxAtlas&&x[2]===810));
console.log('PASS actual canvas draw: unchanged warning geometry/width at both opacity phases, frozen overhead direction after movement, broad discharge and detailed orb/circle draw calls');

// Animated orbs release only on actual HP/size interaction, not on mere overlapping frames.
rr=run();context.run=rr;oo=G.startOrb(rr);until(rr,oo.start+.01);
context.orbAtlas={complete:true,naturalWidth:1261,naturalHeight:1247};
rr.player.x=-400;rr.player.y=-400;
const orbFrame=()=>{paint();const d=images.find(x=>x[0]===context.orbAtlas);assert(d,'orb atlas drawn');return (d[1]>0?1:0)+(d[2]>0?2:0);};
const base=rr.elapsed;
const frames=new Set();for(let i=0;i<4;i++){rr.elapsed=base+i*.18;frames.add(orbFrame());}assert.deepEqual([...frames].sort(),[0,1,2]);
rr.elapsed=base;Object.assign(rr.player,G.orbPoint(rr,oo,base+T.step));G.step(rr,T.step);near(oo.size,1-T.orbShrink);near(oo.releaseAt,rr.elapsed);assert.equal(orbFrame(),3);
const last=oo.releaseAt;G.step(rr,T.step);assert.equal(oo.releaseAt,last);near(oo.size,1-T.orbShrink);
rr.elapsed=last+.21;assert.notEqual(orbFrame(),3);
rr.player.defense=true;Object.assign(rr.player,G.orbPoint(rr,oo,rr.elapsed+T.step));G.step(rr,T.step);near(oo.size,1-T.orbShrink-1/3);assert.equal(orbFrame(),3);
oo.size=.1;rr.player.defense=true;rr.player.defenseReady=0;Object.assign(rr.player,G.orbPoint(rr,oo,rr.elapsed+T.step));G.step(rr,T.step);assert.equal(rr.orb,null);assert(rr.fx.some(f=>f.kind==='orb-clear'&&Number.isFinite(f.spawn)));paint();assert(images.some(x=>x[0]===context.orbAtlas&&x[1]>0&&x[2]>0));

// The approved image is sampled directly at fixed width; the central person remains stationary.
const poses=[];const hoverContext=vm.createContext({bossSprite:{complete:true,naturalWidth:1727,naturalHeight:910},TAU:Math.PI*2,clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),document:{createElement(){const calls=[];poses.push(calls);return {getContext:()=>({drawImage(...args){calls.push(args)}})}}}});
vm.runInContext(src.slice(src.indexOf('const hoverPoses=[];'),src.indexOf('function project(p)'))+'\nthis.pose=hoverFrame;',hoverContext);
const neutral=hoverContext.pose(0),up=hoverContext.pose(.8),down=hoverContext.pose(2.4+1e-6);assert.equal(hoverContext.pose(0),neutral);assert.equal(poses.length,4);assert.equal(poses[1].length,1);
assert.equal(poses[0][114][6],poses[2][114][6]);assert.equal(poses[0][114][6],poses[3][114][6]);assert(poses[2][0][6]>poses[0][0][6]);assert(poses[3][0][6]<poses[0][0][6]);for(const frame of [poses[0],poses[2],poses[3]])for(const [i,a] of frame.entries()){assert.equal(a[1],i*2);assert.equal(a[5],i*2);assert(Number.isInteger(a[6]));assert(a[6]>=4&&a[6]+a[8]<=280);}assert.equal(neutral.pad,20/240);
// The green cue has a bounded visual flicker, never extinguishes, and retains its mist interval.
rr=run();context.run=rr;aa=G.startLaser(rr);const cueAlphas=[];
const originalDraw=context.paint; // capture alpha at draw time for the green atlas sprite
const origDraw=ctx.drawImage;ctx.drawImage=function(...args){if(args[0]===context.vfxAtlas&&args[1]===420&&args[2]===0)cueAlphas.push(state.globalAlpha);origDraw(...args);};
paint();until(rr,rr.elapsed+.3);paint();assert(cueAlphas.length>=6);assert(cueAlphas.every(a=>a>.65&&a<=1));assert(new Set(cueAlphas).size>1);assert.equal(aa.phase,'mist');ctx.drawImage=origDraw;
console.log('PASS three registered orb frames, shrink-only fourth frame, Defense and final clear release, cached wing-only hover poses and bounded green cue flicker');

const cuts=[];const sliceContext=vm.createContext({WeakMap,Map,document:{createElement(){return {getContext:()=>({drawImage(...args){cuts.push(args)}})}}}});
vm.runInContext(src.slice(src.indexOf('const spriteSlices='),src.indexOf('const hoverPoses='))+'\nthis.slice=spriteSlice;',sliceContext);
const art={naturalWidth:1261,naturalHeight:1247},isolated=sliceContext.slice(art,836,392,425,418);
assert.equal(isolated.width,425);assert.equal(isolated.height,418);assert.deepEqual(cuts[0],[art,836,392,425,418,0,0,425,418]);assert.equal(sliceContext.slice(art,836,392,425,418),isolated);assert.equal(cuts.length,1);
console.log('PASS pixel-aligned, isolated and cached sprite frame sampling; seamless integer hover strips');

// Decode the alpha channel of the exact packaged RGBA PNGs using only Node's built-ins.
// For this channel PNG predictors use alpha from the previous pixel and scanline.
const zlib=require('node:zlib'),pathMod=require('node:path');
function pngAlpha(name){
 const buf=fs.readFileSync(pathMod.join(__dirname,'../Companion Files/assets/gate3/',name));
 const width=buf.readUInt32BE(16),height=buf.readUInt32BE(20);assert.equal(buf[24],8);assert.equal(buf[25],6);assert.equal(buf[28],0);
 let pos=8;const data=[];
 while(pos<buf.length){const len=buf.readUInt32BE(pos),type=buf.toString('ascii',pos+4,pos+8);if(type==='IDAT')data.push(buf.subarray(pos+8,pos+8+len));pos+=len+12;}
 const raw=zlib.inflateSync(Buffer.concat(data)),alpha=new Uint8Array(width*height);assert.equal(raw.length,height*(4*width+1));
 function paeth(a,b,c){const p=a+b-c,A=Math.abs(p-a),B=Math.abs(p-b),C=Math.abs(p-c);return A<=B&&A<=C?a:B<=C?b:c;}
 for(let y=0;y<height;y++){const start=y*(width*4+1),filter=raw[start];assert(filter<=4);for(let x=0;x<width;x++){const i=y*width+x,a=x?alpha[i-1]:0,b=y?alpha[i-width]:0,c=x&&y?alpha[i-width-1]:0;alpha[i]=(raw[start+1+x*4+3]+(filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):filter===4?paeth(a,b,c):0))&255;}}
 const edge=(x0,y0,x1,y1,pad=4,horiz=true,vert=true)=>{let max=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if((horiz&&(x<x0+pad||x>=x1-pad))||(vert&&(y<y0+pad||y>=y1-pad)))max=Math.max(max,alpha[y*width+x]);return max;};
 return {width,height,edge};
}
const bounds=name=>JSON.parse(src.match(new RegExp(name+'=(\\[[0-9,]+\\])'))[1]);
for(const [name,xs,ys] of [['spell-effects.png',bounds('VFX_X'),bounds('VFX_Y')],['orb-motion.png',bounds('ORB_X'),bounds('ORB_Y')]]){
 const im=pngAlpha(name);assert.equal(xs[0],0);assert.equal(ys[0],0);assert.equal(xs.at(-1),im.width);assert.equal(ys.at(-1),im.height);
 for(let y=0;y<ys.length-1;y++)for(let x=0;x<xs.length-1;x++){const max=im.edge(xs[x],ys[y],xs[x+1],ys[y+1]);assert(max<=5,`${name} cell ${x},${y} edge alpha ${max}`);}
}
const beam=pngAlpha('crimson-beam.png');assert(beam.edge(0,231,beam.width,522,4,false,true)<=5,'beam top and bottom must fade to transparent; horizontal endpoints are intentional');
const bossImage=pngAlpha('winged-sentinel-v3.png');assert(bossImage.edge(0,0,bossImage.width,bossImage.height,1)<=5,'approved art extends beyond sprite texture');
console.log('PASS exact packaged PNG alpha: all 13 atlas frame gutters <=5/255 over four pixels, beam vertical margins and boss outer edges transparent');

// Actual overhead bars for all live actors, including full HP, injured and deadly.
rr=run(100,{party:4});context.run=rr;rr.player.hp=100;rr.player.shield=T.echoesShield[rr.config.mode]*.6;rr.people[1].hp=50;rr.people[2].hp=1;rr.people[3].alive=false;
const rects=[];ctx.fillRect=(x,y,w,h)=>rects.push({x,y,w,h,style:state.fillStyle});paint();
const bars=rects.filter(x=>['#70d7ac','#f5a85e','#ff5050'].includes(x.style)&&Math.abs(x.h-4*rr.camera.zoom)<1e-6);
assert.equal(bars.length,3);near(bars[0].w+bars[1].w+bars[2].w,28*rr.camera.zoom*1.51);
for(const bar of bars)assert(rr.people.filter(p=>p.alive).some(p=>Math.abs(bar.y-(G.projectAt(rr,p).y-62*rr.camera.zoom))<1e-6));
const shields=rects.filter(x=>x.style==='#7bdcf4');assert.equal(shields.length,1);near(shields[0].w,28*rr.camera.zoom*.6);
console.log('PASS overhead player and living teammate HP bars, actual fill widths and deadly color');
