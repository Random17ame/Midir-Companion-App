'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const cx={window:{},console};vm.createContext(cx);for(const f of ['reforge-data.js','hs-litany-lab.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../Companion Files',f),'utf8'),cx);
const lab=cx.window.MIDIR_HS_LITANY, a=lab.initial(),near=(x,y,epsilon=1e-8)=>assert(Math.abs(x-y)<=epsilon,`${x} != ${y}`);
assert.equal(a.mode,'calibrated');assert.equal(a.version,8);assert.equal(a.debuffs[0].phys,28);assert(Number.isNaN(lab.calc(a).protEach));assert.equal(lab.calc(a).roundedProt,null);
let v=lab.calc({...a,mode:'reference'});near(v.protEach,.01);near(v.defEach,.05);near(v.referenceRecovery,10);
assert.equal(lab.hydrate({...a,version:7,mode:'reference',debuffs:[{phys:30}]}).mode,'calibrated');assert.equal(lab.hydrate({...a,version:7,debuffs:[{phys:30}]}).debuffs[0].phys,28);assert.equal(lab.hydrate({...a,version:7,debuffs:[{phys:31}]}).debuffs[0].phys,31);assert.equal(lab.hydrate({...a,debuffs:[{phys:30}]}).debuffs[0].phys,30);
for(const mode of ['manual','ratio','legacyHypothetical','tooltip'])assert.equal(lab.hydrate({...a,version:6,mode}).mode,mode);
// Known test-build modifiers, NOT a reconstruction of the character's other gear.
const gear=lab.initial();Object.assign(gear,{wandType:'nightbringer',specialStep:7,ergRank:'A',ergLevel:41,upgradeRecoveryPct:5});
gear.boosts.spirit.enabled=true;Object.assign(gear.spirit.attack,{training:5,attunement:5,control:5});gear.spirit.baseMP=4000;
gear.slots.acc1.enabled=true;gear.slots.acc1.reforges[0]={key:'heal',level:3};gear.slots.body.enabled=true;gear.slots.body.reforges[0]={key:'heal',level:16};gear.slots.hat.enabled=true;gear.slots.hat.setPoints=10;
gear.slots.gloves.enabled=true;gear.slots.gloves.partyFlat=7;gear.slots.shoes.enabled=true;gear.slots.shoes.partyFlat=6;gear.slots.shoes.healFlat=8;
let full=lab.calc(gear);assert.equal(full.ergRecovery,9);assert.equal(full.upgradeRecovery,5);assert.equal(full.hPct,135);assert.equal(full.flatH,94);assert.equal(full.flatP,22);assert.equal(full.spiritMax,15);
gear.calibration={...full.calibrationSnapshot,def:8.06,prot:1.61};
const clone=x=>JSON.parse(JSON.stringify(x));
for(const [name,disabled,def,prot] of [['full',[],8.06,1.61],['accessory',['acc1'],7.63,1.53],['outfit',['body'],7.44,1.49],['both',['acc1','body'],7.02,1.40],['enhancement',['hat'],7.40,1.48],['party rune',['gloves'],7.97,1.59],['both runes',['gloves','shoes'],7.76,1.55],['mixed rune',['shoes'],7.85,1.57]]){
 const c=clone(gear);for(const id of disabled)c.slots[id].enabled=false;const r=lab.calc(c);assert(r.calibrationValid,name);near(r.defEach,def,.011);near(Number(r.protEach.toFixed(2)),prot,.001);near(r.protTotal,r.protEach*5);console.log(name,r.defEach.toFixed(2),r.protEach.toFixed(2));
}
const absent=clone(gear);absent.wandType='none';assert(!lab.calc(absent).calibrationValid);assert.equal(lab.calc(absent).roundedProt,null);assert.equal(lab.calc(absent).pnext,null);assert.equal(lab.calc(absent).ergRecovery,0);assert.equal(lab.calc(absent).upgradeRecovery,0);absent.calibration={...lab.calc(absent).calibrationSnapshot,def:3.79,prot:.76};near(lab.calc(absent).defEach,3.79);near(lab.calc(absent).protEach,.758);
const pulse=clone(gear);pulse.boosts.pulse.enabled=true;assert(!lab.calc(pulse).calibrationValid);
const magic=clone(gear);magic.slots.hat.prefix.magicAttack=999;near(lab.calc(magic).protEach,lab.calc(gear).protEach);
const override=clone(gear);override.ergRecoveryOverride=0;assert.equal(lab.calc(override).ergRecovery,0);assert(!lab.calc(override).calibrationValid);
assert.equal(lab.calc(clone(gear)).calibrationValid,true);assert.equal(lab.hydrate({...gear,calibration:{signature:'bad'}}).calibration,null);
// Tooltip is a separate mode, with no direct bonus double counting.
v=lab.calc({...a,mode:'tooltip',wandType:'soul',protPerStack:1.21,defPerStack:4.5});near(v.protEach,1.21);near(v.defEach,4.5);assert.equal(v.roundedProt,7);assert.deepEqual([v.beforeP,v.beforeM,v.afterP,v.afterM,v.p0,v.p1,v.m0,v.m1],[148,136,141,129,74,73,72,70]);near(v.pgain,27/26-1);near(v.mgain,30/28-1);near(v.pnext.strength,1.61);near(v.mnext.strength,2.21);
assert.equal(lab.roundProtection(1.2,5),6);assert.equal(lab.roundProtection(1.21,5),7);assert.equal(lab.roundProtection(0,5),0);
const expected=[[72,73,70],[72,72,70],[71,72,69],[71,71,69],[71,71,68],[70,71,68],[70,70,68],[70,70,67],[69,70,67],[69,69,67],[69,69,66],[68,69,66]];
assert.equal(JSON.stringify([1.2,1.6,2.2,2.6,3,3.2,3.6,3.8,4.2,4.6,4.8,5].map(x=>[146,148,136].map(p=>lab.lookupProtection(p-lab.roundProtection(x+.01,5))))),JSON.stringify(expected));
for(let n=1;n<=5;n++)for(let p=23;p<=161;p++)for(const strength of [0,.01,.2,.21,1.21,3.94,5.01]){const x=lab.nextBreakpoint(p,strength,n);if(x){assert(x.strength>strength);assert(x.gain>0);assert(lab.roundProtection(x.strength,n)>lab.roundProtection(strength,n));}}
for(const locale of ['en','ko','es']){cx.window.MIDIR_I18N={language:()=>locale};const html=lab.view({...gear,output:'dissonance'});assert(!html.includes('hsl-break-table'));assert(html.includes('data-hsl-calibrate'));assert(html.includes('value="tooltip"'));assert(!html.includes('NaN'));}
console.log('PASS measured gear cases, separate weapon modifiers, reference guard, profile migration, tooltip, dynamic breakpoints and 3-language markup');
