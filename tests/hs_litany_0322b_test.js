'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const cx={window:{},console};vm.createContext(cx);for(const f of ['reforge-data.js','hs-litany-lab.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../Companion Files',f),'utf8'),cx);
const lab=cx.window.MIDIR_HS_LITANY,a={...lab.initial(),mode:"hypothetical"};const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} != ${y}`);
assert.equal(a.mode,'hypothetical');let v=lab.calc(a);near(v.defEach,3.33);near(v.protEach,.666);near(v.defTotal,16.65);near(v.protTotal,3.33);
for(const stacks of [1,3,5]){v=lab.calc({...a,wandType:'soul',stacks});const r=v.healing[1]+v.party[1];near(v.defEach,r*.01+2);near(v.protEach,r*.002+.8);near(v.defTotal,v.defEach*stacks);near(v.protTotal,v.protEach*stacks);}
const previous={...a,mode:'hypothetical'};assert.equal(lab.hydrate(previous).mode,'hypothetical');v=lab.calc({...a,mode:'legacyHypothetical'});near(v.defEach,16.65);near(v.protEach,3.33);assert.equal(lab.hydrate(lab.hydrate({...a,mode:'legacyHypothetical'})).mode,'legacyHypothetical');
for(const mode of ['manual','ratio']){const saved={...a,mode,protPerStack:4.27,defPerStack:12,anchorHeal:106,anchorParty:227};assert.equal(lab.hydrate(saved).mode,mode);near(lab.calc(saved).protEach,4.27);near(lab.calc(saved).defEach,12);}
const withMagic=JSON.parse(JSON.stringify(a));withMagic.slots.hat.enabled=true;withMagic.slots.hat.prefix.magicAttack=500;v=lab.calc(withMagic);assert.equal(v.enchantMagicAttack,500);near(v.protEach,.666);near(v.defEach,3.33);
for(const mode of ['hypothetical','legacyHypothetical']){const html=lab.view({...a,mode,output:'dissonance'});assert(html.includes('Hypothetical estimate — unverified'));assert(html.includes('legacyHypothetical'));}
console.log('PASS 0.3.22b: reduced coefficients, direct bonuses, all four models, save hydration, Magic Attack exclusion, uncertainty and selection');
