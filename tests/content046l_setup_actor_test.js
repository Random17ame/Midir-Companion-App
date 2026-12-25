'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');let images=[];
global.Image=class{constructor(){this.complete=true;this.naturalWidth=256;images.push(this);}decode(){return Promise.resolve();}};
require('../Companion Files/content-movement.js');const M=global.MIDIR_CONTENT_MOVEMENT;
const c={mode:'normal',party:4},steps=[{key:'mode',title:'Mode',description:'Choose your role',options:[['normal','Normal','Auto protection'],['hs','HS','Protect the party']]},{key:'party',title:'Party',description:'Choose size',options:[[4,'Four','Three teammates'],[2,'Two','One teammate']]}];
const html=()=>M.setupWizard('test',c,steps,'<p>Calibration</p>');let rendered=0;const action=id=>M.setupAction('test',id,steps,(k,v)=>c[k]=v,()=>rendered++);
assert(html().includes('data-setup-step="single"')&&html().includes('data-test="start"')&&html().includes('Calibration'));action('wizard:pick:mode:hs');assert.equal(c.mode,'hs');action('wizard:pick:party:2');assert.equal(c.party,2);assert(html().includes('data-test="wizard:pick:party:2"')&&html().includes('aria-pressed="true"'));action('wizard:pick:party:99');assert.equal(c.party,2);action('wizard:pick:unknown:2');assert.equal(rendered,2);M.setupReset('test');assert(html().includes('data-test="start"'));
for(const self of ['as','dd','ek','hs','sg','ev','ag','fa','mp','bb']){M.setArcana(self);const ids=Array.from({length:8},(_,i)=>M.actorArcana(i));assert.equal(ids[0],self);assert.equal(new Set(ids).size,8);}
M.setArcana('dd');assert.equal(M.actorArcana(0,'hs'),'hs');M.warmActors(8);assert.equal(images.length,56);const core=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');for(const im of images){assert(fs.existsSync(path.join(root,'Companion Files',im.src)),im.src);assert(core.includes('./Companion Files/'+im.src),im.src);}
let calls=[];const ctx={save(){},restore(){},translate(){},scale(...a){calls.push(['scale',...a]);},beginPath(){},ellipse(){},fill(){},stroke(){},fillText(){},drawImage(im,...a){calls.push(['draw',im.src,...a]);}};
const p={x:0,y:0},proj=p=>({x:p.x*2,y:p.y});M.paintActor(ctx,p,proj,2,0,0);assert(calls.some(x=>x[0]==='draw'&&x[1].endsWith('mage-0.png')&&x[4]===66&&x[5]===82));calls=[];p.x=-10;M.paintActor(ctx,p,proj,2,.1,0);assert(calls.some(x=>x[0]==='draw'&&x[1].endsWith('mage-3.png')));assert(calls.some(x=>x[0]==='scale'&&x[1]===-1));calls=[];M.paintActor(ctx,p,proj,2,.2,0,undefined,true);assert(calls.some(x=>x[0]==='draw'&&x[1].endsWith('mage-6.png')));
// Approved connected crystal: verify the actual shared canvas operations, not a separate image.
const polygons=[],ellipses=[],strokes=[];let points=[];
const crystalCtx={...ctx,beginPath(){points=[]},ellipse(...a){ellipses.push(a)},moveTo(x,y){points.push([x,y])},lineTo(x,y){points.push([x,y])},closePath(){},fill(){if(points.length)polygons.push({points:[...points],fill:this.fillStyle,alpha:this.globalAlpha})},stroke(){strokes.push(this.strokeStyle)}};
const a={x:0,y:0};M.paintActor(crystalCtx,a,proj,2.2,0,0,undefined,false,false);assert.equal(polygons.length,0);
polygons.length=ellipses.length=strokes.length=0;M.paintActor(crystalCtx,a,proj,2.2,0,0,undefined,false,true,.35);
assert(polygons.length>=10);assert.equal(strokes.length,1);assert(polygons.every(f=>f.alpha===.35));
const shell=polygons[0].points,w=33*2.2,h=41*2.2;assert(Math.abs(Math.min(...shell.map(p=>p[1]))/h+.85)<1e-8);assert(Math.max(...shell.map(p=>p[1]))/h>.12);assert(Math.min(...shell.map(p=>p[0]))<-.45*w&&Math.max(...shell.map(p=>p[0]))>.45*w);
assert(ellipses.some(e=>e[1]===h*.10&&e[2]===w*.49));assert(polygons.slice(-4).every(f=>f.points.some(p=>p[1]>=0)));
console.log('PASS single-screen choices and retained selections, unique party Arcana, HS override, animated idle/stride/stagger, world-scale draw and offline assets');
