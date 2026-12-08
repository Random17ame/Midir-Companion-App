'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base=path.join(__dirname,'..','Companion Files'),app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const state={characterName:'Tester',arcana:'dd',reports:[],burstComparisons:[],minigameUnlocked:[]};let secret=true;
const cx={window:{},state,console,companionPrefs:()=>({secretSauce:secret}),save:()=>{},SG_STATS:['hp','def','prot','mdef','mprot'],SG_CAPS:{hp:3000,def:150,prot:15,mdef:150,mprot:15},sgOathBonus:(k,v)=>0,chosenPlayer:r=>r.players.find(p=>p.name===state.characterName)};vm.createContext(cx);
for(const file of ['skill-evidence.js','skill-use-rules.js','burst-comparison.js','analysis.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),cx);
vm.runInContext(app.slice(app.indexOf('function hpIntervals('),app.indexOf('function awardFor('))+'\n'+app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\n'+app.slice(app.indexOf('const achievementKinds='),app.indexOf('function achievementCatalogHtml'))+'\nthis.api={achNewCoord,achMasteryReport,achApplications,achMaxDamage,achTuanRenewals,achAbsent,achCombat,minigameAwards,visibleAchievementKinds,achievementKinds,achLinkedImpact,achExtraReport,achExtraCombat,achStoreExtra,achievementBookPages};',cx);

const a=cx.api,plain=x=>JSON.parse(JSON.stringify(x));
const H=(t,d,id='21002',p='p',target='b')=>({relativeMs:t,damage:d,skillId:id,playerId:p,targetId:target});
// Same-actor and same-target, unique parent; three stable independent ratio examples.
const training=[H(0,100),H(10,50,'58101'),H(1000,200),H(1010,100,'58101'),H(2000,300),H(2010,150,'58101')];
assert.equal(a.achLinkedImpact([...training,H(3000,1e7),H(3010,2e7,'58009'),H(3020,5e6,'58101')]),35e6);
assert.equal(a.achLinkedImpact([H(0,1e7),H(50,2e7,'58009','other')]),1e7);
assert.equal(a.achLinkedImpact([H(0,1e7),H(50,2e7,'58009','p','other')]),1e7);
assert.equal(a.achLinkedImpact([H(0,1e7),H(30,9e6),H(50,2e7,'58009')]),1e7);
assert.equal(a.achLinkedImpact([H(0,1e7),H(50,2e7,'58009'),H(60,2e7,'58009')]),1e7);
assert.equal(a.achLinkedImpact([H(0,1e7),H(50,5e6,'58101')]),1e7);
assert.equal(a.achLinkedImpact([...training,H(3000,1e7),H(3050,4e6,'58101')]),1e7);
assert.equal(a.achLinkedImpact([H(0,1e7,'9999'),H(50,2e7,'58009')]),0);
// Discovery gating and advanced achievements cannot leak after toggling off.
secret=false;state.minigameUnlocked=[];const visible=()=>a.visibleAchievementKinds();const hidden=a.achievementKinds.filter(k=>k.hidden);assert.equal(hidden.length,15);const before=visible().length;assert(!visible().some(k=>k.hidden));assert(visible().some(k=>k.id==='hidden-hunt-1'));assert(!visible().some(k=>k.id==='hidden-hunt-2'));const publicIds=new Set(visible().map(k=>k.id));
state.minigameUnlocked=[{type:hidden[0].id},{type:'hidden-hunt-1'},{type:'combat-impact-100'},{type:'achievement-425'}];assert(visible().some(k=>k.id===hidden[0].id));assert(visible().some(k=>k.id==='hidden-hunt-2'));assert(!visible().some(k=>k.id==='hidden-hunt-3'));assert(!visible().some(k=>k.id==='combat-impact-100'));assert(!visible().some(k=>k.id==='achievement-425'));assert.equal(visible().length,before+2);assert(!a.minigameAwards().some(k=>k.type==='combat-impact-100'||k.type==='achievement-425'));assert(state.minigameUnlocked.some(k=>k.type==='combat-impact-100'));
secret=true;assert(visible().some(k=>k.id==='combat-impact-100'));secret=false;state.minigameUnlocked=hidden.map(k=>({type:k.id}));a.minigameAwards();assert(visible().some(k=>k.id==='hidden-hunt-4'));assert(state.minigameUnlocked.some(k=>k.type==='hidden-hunt-4'));
assert.equal(new Set(a.achievementKinds.map(k=>k.id)).size,a.achievementKinds.length);
console.log('PASS 0.3.22 linked impact, ambiguous/duplicate proc rejection, discovery counts and stages, advanced toggle and catalog uniqueness');
