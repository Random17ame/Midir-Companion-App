'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const base=path.resolve(__dirname,'../Companion Files'),app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const cx={window:{},console,state:{characterName:'Tester',arcana:'dd',reports:[],burstComparisons:[]}};vm.createContext(cx);
for(const f of ['skill-evidence.js','skill-use-rules.js','burst-comparison.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),cx);
vm.runInContext(app.slice(app.indexOf('const RH_ARCANA='),app.indexOf('// The exporter labels Wireless Puppet'))+'\nthis.api={rhPreciseReference,rhBuild};',cx);
const start=1700000000;
function record(id,time,count,damage,burst=false,crit=false){const p={name:'Tester',entityId:'p',arcana:'Dark Diviner',skills:[{skillId:'99887',name:'Fireball'}]};const r={id,sessionStart:time,duration:60,players:[p],targets:[],encounters:[{label:'Boss',start:0,end:60,entityIds:['boss']}],damageHitSchemaVersion:1,damageHitEvents:Array.from({length:count},(_,i)=>({playerId:'p',targetId:'boss',skillId:'99887',relativeMs:i*1000,damage,critical:crit}))};if(burst)Object.assign(r,{burstWindow:true,burstIdentity:String(time*1000),burstOffset:time*1000});return {r,p,precise:true,start:0,end:60,targetIds:['boss']};}
const a=record('a',start,47,323000),b=record('b',start+120,3,521000);
function ref(rows){return cx.api.rhPreciseReference(rows,new Set(),new Set()).get('99887');}
let v=ref([a,b]);assert.equal(v.n,50);assert.equal(v.d/v.n,334880);assert.equal(v.c,0);
// An overlapping burst is not a new session; the timestamp/hit multiplicity is preserved.
const overlap=record('burst',start+120,3,521000,true);v=ref([a,b,overlap]);assert.equal(v.n,50);assert.equal(v.d/v.n,334880);
const another=record('other',start+240,3,521000,true);v=ref([a,b,overlap,another]);assert.equal(v.n,53);
const critical=record('crit',start+360,2,646000,false,true);v=ref([a,b,critical]);assert.equal(v.n,50);assert.equal(v.c,2);assert.equal(v.cd,1292000);
const simultaneous=record('multi',start+480,2,521000,true);simultaneous.r.damageHitEvents[1].relativeMs=0;const repeat=record('multi-copy',start+480,2,521000,true);repeat.r.damageHitEvents[1].relativeMs=0;v=ref([simultaneous,repeat]);assert.equal(v.n,2,'same timestamp can represent two hits, duplicate export adds neither');
cx.state.reports=[a.r,b.r];assert.equal(cx.api.rhBuild(false).baseline.get('99887').value,334880);
console.log('PASS weighted 47+3 reference, independent sessions, overlapping burst, same-time multiplicity, separate critical observations and integrated scorer');
