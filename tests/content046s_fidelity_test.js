'use strict';
const assert=require('node:assert/strict');
require('../Companion Files/content-movement.js');require('../Companion Files/content-pizza.js');require('../Companion Files/content-rush.js');require('../Companion Files/content-ddr.js');
const M=global.MIDIR_CONTENT_MOVEMENT,P=global.MIDIR_CONTENT_PIZZA,R=global.MIDIR_CONTENT_RUSH,D=global.MIDIR_CONTENT_DDR;
// Loaded Anchor cursor, faster flight and unchanged range.
const canvas={style:{}};M.anchorCursor(canvas,true);assert.match(decodeURIComponent(canvas.style.cursor),/#7effa4/);M.anchorCursor(canvas,false);assert.equal(canvas.style.cursor,'');assert.equal(M.ANCHOR.travelSeconds,.4);assert.equal(M.ANCHOR.maxMeters,15.4);
// Direction chosen by encounter RNG, never a setup preference.
for(const direction of [-1,1])for(const draw of [.1,.9]){const p=P.create({direction,count:0},{x:425,y:270,radius:226},()=>draw);P.teleport(p);assert.equal(p.direction,draw<.5?-1:1);assert.equal(p.config.direction,0);}
// Fallback and available movement choices depend on original party size.
for(let party=1;party<=8;party++){const steps=D.wizardSteps({party,strategy:'rotation'});assert.equal(steps.some(s=>s.key==='fallback'),party<4);assert.deepEqual(steps.find(s=>s.key==='strategy').options.map(o=>o[0]),party<4?['rotation','reactive']:['controlled']);assert.equal(steps.some(s=>s.key==='pattern'),party<4);assert(!D.wizardSteps({party,strategy:'reactive'}).some(s=>s.key==='pattern'));}
for(const pattern of ['6/11/3','6/3/11','6/9/1','6/1/9'])assert.equal(D.config({party:3,pattern}).pattern,pattern);
assert.equal(D.config({party:4,strategy:'rotation'}).strategy,'controlled');assert.equal(D.config({width:60}).width,35.5);
// Breath creates precisely one persistent narrow-cone footprint on the third pulse.
const r=R.makeRun({party:1});R.setupPhase(r,3);R.beginMechanic(r);Object.assign(r.boss,{x:0,y:0});Object.assign(r.player,{x:500,y:0});R.handleMechanicEvent(r,{type:'breath-lock'});Object.assign(r.player,{x:-500,y:0});const b=r.breath;for(const tick of [1,2])R.handleMechanicEvent(r,{type:'breath-tick',tick});assert.equal(r.hazards.length,0);R.handleMechanicEvent(r,{type:'breath-tick',tick:3});assert.equal(r.hazards.length,1);const h=r.hazards[0];assert.equal(h.spread,b.visibleAngle);assert(h.spread<b.damageAngle);assert.equal(h.greenUntil,Infinity);assert.equal(R.hazardState(r,h),'red');assert(R.hazardContains(h,{x:500,y:0}));assert(!R.hazardContains(h,{x:500,y:h.half+Math.tan(h.spread/2)*500+1}));R.handleMechanicEvent(r,{type:'breath-tick',tick:3});assert.equal(r.hazards.length,1);R.handleMechanicEvent(r,{type:'complete'});assert.equal(R.hazardState(r,h),'green');R.beginMechanic(r);assert.equal(R.hazardState(r,h),'red');
console.log('PASS Anchor cursor/travel, random Pizza direction, party-specific DDR wizard and four anchor sequences, persistent narrower Breath footprint and phase color');
