'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');require('../Companion Files/content-bastion.js');const C=global.MIDIR_BASTION_CORE;
function setup(arc){const s=C.makeRun(1,arc);require("./bastion-combat-fixture")(C,s);Object.assign(s.player,{x:0,y:150});for(const e of s.enemies){e.hp=10000;e.next=999;e.attack=999;}return s;}
function tick(s,t,x=0,y=0){for(let i=0;i<Math.round(t/.02);i++)C.tick(s,.02,{x,y,analog:true,aim:{x,y,mobile:true}})}
let s=setup('ek');C.worldClick(s,{x:0,y:178});tick(s,.1);let pre=s.player.y;A(C.loadSkill(s,'smash'));tick(s,.1);A.equal(s.player.y,pre);A(s.r.goal);A(C.commitLoaded(s,{x:5,y:150}));tick(s,.2);A.equal(s.player.y,pre);tick(s,.6);A(s.player.y>pre,'click path resumes');
s=setup('fa');tick(s,.1,0,1);pre=s.player.y;A(C.smartCast(s,'watercannon',{x:1,y:0}));tick(s,.08,0,1);A.equal(s.player.y,pre);tick(s,.3,0,1);A(s.player.y>pre,'held joystick resumes');
s=setup('fa');A(C.smartCast(s,'watercannon',{x:1,y:0}));tick(s,.5);A.equal(s.player.y,150,'released stick stays neutral');
s=setup('mp');A(C.loadSkill(s,'downbeat'));tick(s,.15,0,1);A(s.player.y>150,'puppeteer moves during targeting');A(C.commitLoaded(s,{x:0,y:150}));pre=s.player.y;tick(s,.2,0,1);A(s.player.y>pre,'puppeteer moves during puppet animation');
s=setup('mp');A(C.startActSeven(s,{x:0,y:150}));tick(s,.2,0,1);A(s.player.y>150,'desktop Act 7 does not lock movement');A(C.releaseActSeven(s));
s=setup('mp');A(C.mobileAimStart(s,'actseven'));tick(s,.2,0,1);A.equal(s.player.y,150,'mobile aim remains a distinct mode');
const src=fs.readFileSync(__dirname+'/../Companion Files/content-bastion.js','utf8');A(src.includes('touchPointer!==e.pointerId'));A(src.includes('if(commit&&!special)activateSkill(held)'));A(src.includes('if(!s.r.barrage&&!s.r.mobileAim)s.r.goal=null'));
console.log('PASS cast movement priority, click path resume, held and released joystick, puppet mobility, Act 7 mobile aim and independent touch capture');
