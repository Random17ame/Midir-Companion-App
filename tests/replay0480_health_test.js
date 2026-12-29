'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,'Companion Files',f),'utf8');
const cx={window:{},safeNum:Number,atob};for(const f of ['skill-use-rules.js','analysis.js','combat-replay.js'])vm.runInNewContext(read(f),cx);
const R=cx.window.MIDIR_COMBAT_REPLAY,worker=read('import-worker.js'),app=read('app.js');
const parsePart=worker.slice(worker.indexOf('function decodeObservationFieldTypes('),worker.indexOf('// Worker protocol'));
assert.equal(parsePart,app.slice(app.indexOf('function decodeObservationFieldTypes('),app.indexOf('async function filesSelected(')));
const parser=vm.createContext({safeNum:n=>Number.isFinite(Number(n))?Number(n):null,atob});vm.runInContext(parsePart+'\nthis.parse=parseReport;',parser);
const h=(time,currentHp,maxHp=100,source='stat-update')=>({time,currentHp,maxHp,source,timePrecision:'second'});
const sh=(time,active,capacity,source='condition-enable')=>({time,active,capacity,source,damageReduction:.5,attackerId:'saint',timePrecision:'second'});
const p={entityId:'p',name:'P',skills:[{skillId:'21001',name:'Magnum Shot'}],deathTimes:[120],reviveTimes:[125],conditions:[],health:{hpEvidence:'recorded',overshieldEvidence:'recorded',hp:[h(10,90),h(105,50),h(105,40),h(108,null,null,'disappear'),h(110,80,200,'appearance'),h(115,-12,200),h(120,0,200),h(126,100,200),h(129,100,0)],overshield:[sh(50,true,60),sh(104,false,0,'condition-disable'),sh(110,true,300),sh(118,null,null,'disappear'),sh(125,true,150)]}};
const a={group:'bri-g2',start:100,end:150,targetIds:['b'],clear:true};
const payload={format:'midir-companion',version:1,playerHealthSchemaVersion:1,players:[p],session:{duration:150},targets:[{entityId:'b',raceId:7602,hp:[h(100,100),h(150,0)]},{entityId:'p',raceId:9002,hp:[h(100,99)]}]};
const r=parser.parse(JSON.stringify(payload),'test.json');assert.equal(r.playerHealthSchemaVersion,1);assert.equal(r.players[0].health.hp.length,8);
r.damageHitEvents=[{playerId:'p',relativeMs:101000,skillId:21001,targetId:'b',damage:1}];r.damageHitSchemaVersion=1;
const m=R.build(r,a,{arcana:()=> 'as'});const at=t=>R.layout(m,t,R.G2_ARENA).people[0];
assert.equal(at(0).hp,90);assert.equal(at(0).overshield,60);assert.equal(at(4).shieldActive,false);assert.equal(at(5).hp,40);assert.equal(at(8).hp,null);assert.equal(at(10).hp,40);assert.equal(at(10).maxHp,200);assert.equal(at(10).overshield,300);assert.equal(at(15).hp,-6);assert(at(15).deadly);assert.equal(at(18).shieldActive,false);assert.equal(at(20).hp,0);assert.equal(at(25).hp,null);assert.equal(at(26).hp,50);assert.equal(at(26).overshield,150);
// New encounter: stale death and zero HP must not survive automatic resurrection.
const next={...r,players:[{...r.players[0],deathTimes:[90,120],reviveTimes:[125],health:{hp:[h(90,0),h(105,80)],overshield:[]}}]};
const nextM=R.build(next,a,{arcana:()=> 'as'}),nextAt=t=>R.layout(nextM,t,R.G2_ARENA).people[0];
assert.equal(nextAt(0).dead,false);assert.equal(nextAt(0).hp,100);assert.equal(nextAt(5).hp,80);assert.equal(nextAt(20).dead,true);
delete payload.playerHealthSchemaVersion;const legacy=parser.parse(JSON.stringify(payload),'legacy.json');assert.equal(legacy.players[0].health,undefined);legacy.damageHitEvents=r.damageHitEvents;legacy.damageHitSchemaVersion=1;assert.equal(R.layout(R.build(legacy,a,{arcana:()=> 'as'}),0,R.G2_ARENA).people[0].hp,99);
const upgrade=vm.runInNewContext(app.slice(app.indexOf('function healthEvidenceUpgrade('),app.indexOf('\n}',app.indexOf('function healthEvidenceUpgrade('))+2)+';healthEvidenceUpgrade');
assert(upgrade(legacy,r));assert(!upgrade(r,r));assert(!upgrade(r,legacy));assert(!upgrade({...legacy,archiveCompact:true},r));
// Optional private test inputs are never bundled in the release.
for(const file of process.argv.slice(2)){
 const report=parser.parse(fs.readFileSync(file,'utf8'),path.basename(file));
 const attempts=cx.window.MIDIR_ANALYSIS.encounters(report).filter(a=>['bri-g1','bri-g2'].includes(a.group));assert(attempts.length);
 assert(report.players.every(p=>p.health?.hp.length&&p.health?.overshield.length));
 for(const a of attempts){const M=R.build(report,a,{arcana:()=> 'as'});let count=0;for(const p of M.people){assert(p.hp.length);assert(p.overshield.length);if(p.hp.some(x=>x.value!==null))count++;}console.log(path.basename(file),a.group,'HP',count+'/'+M.people.length);}
}
console.log('PASS player-native HP and shield import, prior samples, same-second order, missing intervals, max HP changes, negative HP, death/revival, legacy target fallback');
