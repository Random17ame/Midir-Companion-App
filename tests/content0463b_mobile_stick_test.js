'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync('Companion Files/styles.css','utf8');
const rules=css.slice(css.indexOf('/* 0.4.62 mobile console:'));
assert(rules.includes('.midir-mobile-movement{width:min(100%,var(--move-size));'),'movement wrapper must have explicit width, avoiding intrinsic label sizing');
assert(rules.includes('.content-camera-control{width:min(100%,var(--camera-size));'),'camera wrapper has its own bounded width');
assert(rules.includes('.midir-analog-pad,#bastion-root .bast-touch .content-camera-pad{width:100%;height:auto;aspect-ratio:1;flex:0 0 auto;box-sizing:border-box}'),'both circular pads fill their independently sized wrappers');
const sizes=[...rules.matchAll(/--move-size:clamp\((\d+)px,(\d+)(vw|dvh),(\d+)px\);--camera-size:clamp\((\d+)px,(\d+)(vw|dvh),(\d+)px\)/g)];
assert.equal(sizes.length,2);
const clamp=(min,val,max)=>Math.max(min,Math.min(val,max));
const size=(a,lo,pc,unit,hi,w,h)=>Math.min(a,clamp(+lo,(unit==='vw'?w:h)*(+pc)/100,+hi));
for(const [w,h] of [[320,568],[360,640],[390,844],[412,915],[768,1024],[568,320],[667,375],[844,390],[1024,768]]){
 const landscape=w>h;
 const m=sizes[landscape?1:0];
 const dock=landscape?clamp(87,w*.15,134):clamp(92,w*.28,125);
 const available=dock-4;
 const move=size(available,...m.slice(1,5),w,h),camera=size(available,...m.slice(5,9),w,h);
 assert(move>camera*1.25,JSON.stringify({w,h,move,camera}));
 assert(move<=available&&camera<=available);
}
console.log('PASS mobile dungeon stick sizing: definite wrappers, circular pads, movement larger than camera in nine portrait/landscape viewport calculations');
