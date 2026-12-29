'use strict';
const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict'),zlib=require('node:zlib'),crypto=require('node:crypto');
const src=fs.readFileSync('Companion Files/vertrag-survival.js','utf8');
const atlas=JSON.parse(src.match(/const GIANT_ATLAS=(\{[^\n]+\});/)[1]);
const manifest=JSON.parse(fs.readFileSync('Midir-Companion-Documentation/features/vertrag-sprites/giant-atlas.json','utf8'));
A.deepEqual(atlas,manifest);A.deepEqual(atlas.pages,['silver','red','rose','gold']);
const [w,h]=atlas.tile,W=w*3,H=h*2;
const core=JSON.parse(fs.readFileSync('service-worker.js','utf8').match(/const CORE=(\[.*?\]);/s)[1]);
const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
const hashes=new Set();
for(const name of atlas.pages){
 const path='Companion Files/assets/vertrag/v1/giants/'+name+'.png',png=fs.readFileSync(path);A(core.includes('./'+path));
 A.equal(png.readUInt32BE(16),W);A.equal(png.readUInt32BE(20),H);A.equal(png[24],8);A.equal(png[25],6);A.equal(png[28],0);
 const chunks=[];for(let p=8;p<png.length;){const n=png.readUInt32BE(p);if(png.toString('ascii',p+4,p+8)==='IDAT')chunks.push(png.subarray(p+8,p+8+n));p+=12+n;}
 const raw=zlib.inflateSync(Buffer.concat(chunks)),alpha=Buffer.alloc(W*H);A.equal(raw.length,(W*4+1)*H);
 for(let y=0;y<H;y++){const start=y*(W*4+1),f=raw[start];A(f<5);for(let x=0;x<W;x++){const i=y*W+x,a=x?alpha[i-1]:0,b=y?alpha[i-W]:0,c=y&&x?alpha[i-W-1]:0;alpha[i]=(raw[start+4+4*x]+[0,a,b,(a+b)>>1,paeth(a,b,c)][f])&255;}}
 const bounds=[];
 for(let i=0;i<6;i++){
  const ox=i%3*w,oy=Math.floor(i/3)*h;let left=w,right=0,top=h,bottom=0,count=0;const pixels=[];
  for(let y=0;y<h;y++){const row=alpha.subarray((oy+y)*W+ox,(oy+y)*W+ox+w);pixels.push(row);for(let x=0;x<w;x++)if(row[x]){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++;}}
  A(count>10000,name+' frame '+i+' nonempty');A(left>=8&&right<w-8&&top>=8&&bottom<h-8,name+' transparent gutters '+i);
  if(i!==4)A(Math.abs(bottom-atlas.pivot[1])<=6,name+' planted feet '+i);
  const hash=crypto.createHash('sha256').update(Buffer.concat(pixels)).digest('hex');A(!hashes.has(hash));hashes.add(hash);bounds.push({top,bottom});
 }
 A(Math.abs(bounds[0].bottom-bounds[0].top-atlas.idleBodyHeight)<=10,name+' normalized idle height');
}
const context={window:{addEventListener(){}},document:{getElementById:id=>id==='vt-root'?{}:id==='vt-canvas'?{focus(){}}:null,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},Image:function(){this.complete=true;this.naturalWidth=960},console};
vm.createContext(context);vm.runInContext(src.replace(/\}\)\(\);\s*$/, 'window.__test={init,getRun:()=>run,data,spawnStomps,update,giantFrame,paintGiant};})();'),context);
const T=context.window.__test;
T.data.config.giantOccupied=[false,true,false,false];T.init('endless');const r=T.getRun();r.awaitingStart=false;r.elapsed=1;r.stompTimer=1e6;r.attackTimer=1e6;r.boss.mode='chargeWindup';r.boss.until=1e6;r.player.x=425;r.player.y=270;
r.giants[2].alive=false;T.spawnStomps();
A(r.giants[0].x>425&&r.giants[0].y<270&&r.giants[1].x>425&&r.giants[1].y>270&&r.giants[2].x<425&&r.giants[2].y>270&&r.giants[3].x<425&&r.giants[3].y<270,'clockwise 1, 5, 7, 11 placement');
const g=r.giants[0],inactive=r.giants[1],impact=r.stomps[0].impact,duration=impact-1;
A(r.stomps.every(s=>s.impact===impact));A.equal(T.giantFrame(inactive,1),0);A.equal(T.giantFrame(r.giants[2],1),0);
for(const [time,frame] of [[.99,0],[1,1],[1+duration*.4,2],[impact-.001,3],[impact,4],[impact+.1,4],[impact+.15,5],[impact+.31,0]])A.equal(T.giantFrame(g,time),frame);
r.stomps.forEach(s=>{s.x=0;s.y=0});r.elapsed=impact-.01;T.update(.01);A(r.stomps.every(s=>s.hit));A.equal(T.giantFrame(g,r.elapsed),4,'impact frame matches damage update');
const overlap={stompAnimations:[{start:1,impact:3},{start:2,impact:4}]};A.equal(T.giantFrame(overlap,3),4);A.equal(T.giantFrame(overlap,3.15),5);A.equal(T.giantFrame(overlap,3.5),3);A.equal(T.giantFrame(overlap,4),4);
const draws=[];const ctx={save(){},restore(){},translate(){},rotate(){},drawImage(im,...args){draws.push([im.src,...args]);}};
T.paintGiant(ctx,g,impact);A.equal(draws[0][0],'assets/vertrag/v1/giants/silver.png');A.deepEqual(draws[0].slice(1,5),[w,h,w,h]);T.paintGiant(ctx,g,impact,true);A.deepEqual(draws[1].slice(1,5),[0,0,w,h]);A.equal(T.paintGiant(ctx,r.giants[2],impact),false);
A(!src.includes('disciple-staff-atlas.png'));A(src.indexOf('paintGiant(ctx,g,r.elapsed)')>src.indexOf('// Giant silhouettes'));
console.log('PASS 24 distinct RGBA sprites, transparent gutters, normalized sizing and ground pivot; idle/setup, active-only warnings, fifth-frame impact, overlapping warnings, recovery, defeat, and offline atlas pages.');
