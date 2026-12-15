'use strict';
const assert=require('node:assert/strict');require('../Companion Files/content-movement.js');require('../Companion Files/content-pizza.js');
const M=global.MIDIR_CONTENT_MOVEMENT,P=global.MIDIR_CONTENT_PIZZA,A={x:425,y:270,radius:226};
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const r=P.create({count:0},A,()=>.2),point={x:460,y:215};
for(const mode of ['north','south','east','west','center','edge','custom']){
 r.cameraMode=mode;r.cameraRotation=.731;const angle=M.gate1Angle(r,A),z=P.cameraZoom(r),p=M.gate1Project(r,point,z,850,540,angle),back=P.screenToWorld(r,p.x,p.y);
 near(back.x,point.x);near(back.y,point.y);
 const v=M.gate1Vector(1,0,angle),q=M.gate1Project(r,{x:r.player.x+v.x,y:r.player.y+v.y},z,850,540,angle);near(q.x,425+z);near(q.y,270);
 const ctx={setTransform(...v){this.matrix=v}};M.gate1Transform(ctx,r,z,850,540,angle);const [a,b,c,d,e,f]=ctx.matrix;near(a*point.x+c*point.y+e,p.x);near(b*point.x+d*point.y+f,p.y);
 const min=M.gate1MinZoom(r,A,A.radius,850,540),center=M.gate1Project(r,A,min,850,540,angle);assert(center.x-A.radius*min>=0&&center.y-A.radius*min>=0&&center.x+A.radius*min<=850&&center.y+A.radius*min<=540);
}
r.cameraMode='east';near(M.gate1Rotate(r,A,.1),Math.PI/2+.1);assert.equal(r.cameraMode,'custom');near(M.gate1Rotate(r,A,-.1),Math.PI/2);
console.log('PASS Gate 1 facing presets, camera drag sign, screen/world inverse, camera-relative movement, zoom bounds and canvas projection');
