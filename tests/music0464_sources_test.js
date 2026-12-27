'use strict';
const A=require('node:assert/strict'),fs=require('fs'),vm=require('vm');const src=fs.readFileSync(__dirname+'/../Companion Files/app.js','utf8');
const cx={};vm.createContext(cx);
const definitions=src.slice(src.indexOf('const musicFieldDefs='),src.indexOf('const musicSimSkills='));
const formula=src.slice(src.indexOf('function musicCalcForKey('),src.indexOf('function musicFormat('));
const inputs=src.slice(src.indexOf('function musicInputs('),src.indexOf('function musicCalcForKey('));
const tips=src.slice(src.indexOf('const MUSIC_SOURCE_TIPS='),src.indexOf('function musicTipAttr('));
vm.runInContext(definitions+'\n'+inputs+'\n'+formula+'\n'+tips+'\nthis.keys=Object.keys(musicBaseEffects);this.fieldDefs=musicFieldDefs;this.tips=MUSIC_SOURCE_TIPS;',cx);
cx.state={musicBuffLab:{inputs:{}}};cx.musicGearValue=()=>null;cx.musicGearSetStat=()=>0;
const set=v=>cx.state.musicBuffLab.inputs=v;
for(const [key] of cx.fieldDefs)A(cx.tips[key],key+' missing help');
for(const color of ['Red','Blue','Green']){for(const k of cx.keys){set({fairyDragonSonicEffectBuff:3});let b=cx.musicCalcForKey(k);set({fairyDragonSonicEffectBuff:3,['fairyDragon'+color]:1});let a=cx.musicCalcForKey(k);let match=k.startsWith({Red:'bo_',Blue:'vivace_',Green:'harvest_'}[color]);A.equal(a.harmony,match?2:0);A.equal(a.totalStat,3);A.equal(a.normal>b.normal,match);}}
set({fairyDragonRed:1,fairyDragonBlue:1,fairyDragonGreen:1});for(const k of cx.keys){A.equal(cx.musicCalcForKey(k).harmony,/^(bo|vivace|harvest)_/.test(k)?2:0);}
set({fairyDragonHarmonyEffectBuff:2,fairyDragonSonicEffectBuff:2});let old=cx.musicInputs();A.equal(old.fairyDragonRed,1);A.equal(old.fairyDragonBlue,1);A.equal(old.fairyDragonGreen,1);A(old.fairyDragonHarmonyReview);A.equal(old.fairyDragonSonicEffectBuff,3);old.fairyDragonRed=0;A.equal(cx.musicInputs().fairyDragonRed,0);
for(const k of cx.keys){set({});let b=cx.musicCalcForKey(k);set({itemGradeQuality:7});let a=cx.musicCalcForKey(k);A.equal(a.normal>b.normal,k==='bo_damage'||k==='vivace_damage');}
set({harvestGatheringSpeedReforge:20});const harvest=cx.musicCalcForKey('harvest_solo').normal;set({harvestGatheringSpeedReforge:20,fairyDragonGreen:1});A(Math.abs(cx.musicCalcForKey('harvest_solo').normal-harvest-.005)<1e-9);
A(cx.tips.homesteadMusicBuffEffect[1].includes('+1'));A(src.includes('MIDIR_COMPANION_PREFS?.detailedTooltipSeconds'));A(src.includes('data-music-dragon'));
console.log('PASS music source coverage, three independent dragon colors with correct song scope, legacy review migration, Sonic +3, Lyre grade attack scope');
