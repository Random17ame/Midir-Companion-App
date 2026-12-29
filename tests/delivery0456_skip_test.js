'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const app=fs.readFileSync(require('node:path').join(__dirname,'../Companion Files/app.js'),'utf8');
const source=app.slice(app.indexOf('// Achievement delivery is presentation-only.'),app.indexOf('window.MIDIR_ACHIEVEMENT_DELIVERY='));
const defs=[0,1,2,2,2,2,3,4,5].map((g,i)=>({id:'award'+i,name:'Award '+i,icon:'*',description:'Test',grade:g}));
let now=0,serial=0,timers=new Map(),stored=new Map(),nodes=[],playing=false;
const document={hidden:false,querySelector:selector=>playing&&selector==='#theta-root'?{}:null,body:{appendChild:n=>nodes.push(n)},createElement:tag=>{
 const skip={hidden:true},button={focus(){},addEventListener(type,fn){this[type]=fn;}};
 return {tag,skip,button,open:false,events:{},classList:{set:new Set(),add(x){this.set.add(x)},toggle(x,v){v?this.set.add(x):this.set.delete(x)}},setAttribute(){},querySelector:s=>s==='.delivery-skip'?skip:button,addEventListener(type,fn){this.events[type]=fn;},showModal(){this.open=true},close(){this.open=false},remove(){nodes=nodes.filter(n=>n!==this)}};
}};
const state={page:'settings',settings:{},minigameUnlocked:defs.map(k=>({type:k.id})),metricMilestones:[],archiveLedger:{},characterName:'Tester'};
const context={document,state,achievementKinds:defs,ACH_BOOK_GRADES:['Achievement','Noble','Heroic','Legendary','Mythic','Secret'],ACH_COMBAT_GRADES:[],achBookGrade:k=>k.grade,achBookCombat:()=>false,companionPrefs:()=>({secretSauce:false}),esc:String,weeklyAwardRows:()=>[],minigameAwards(){},window:{MIDIR_THETA:{achievementPlaying:()=>playing}},innerWidth:390,innerHeight:844,backupBusy:false,bundleImportBusy:false,bundleSelectionBusy:false,archiveBusy:false,reportStorageBlocked:false,rotationView:'home',localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},setTimeout:(fn,ms=0)=>{timers.set(++serial,{at:now+ms,fn});return serial},clearTimeout:id=>timers.delete(id)};
vm.createContext(context);vm.runInContext(source+'\nthis.api={restore:deliveryRestored,wake:deliveryWake,active:()=>deliveryActive,pending:()=>delivery.pending,add:deliveryEnqueue,persist:deliveryPersist,load:deliveryLoad,preview:deliveryPreview};',context);
const api=context.api,step=(ms=0)=>{let end=now+ms;for(;;){let q=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0];if(!q)break;timers.delete(q[0]);now=q[1].at;q[1].fn();}now=end;};
const active=()=>api.active(), ids=()=>Array.from(active().rows,r=>r.id), click=(node,selector='.delivery-card')=>{let stopped=false;node.events.click({target:{closest:s=>selector&&s.includes(selector)?{}:null},preventDefault(){},stopPropagation(){stopped=true}});return stopped;};
api.restore();step();assert.deepEqual(ids(),['award0','award1']);assert.equal(active().node.skip.hidden,false);
const first=active().node;assert.equal(click(first,null),false);assert.deepEqual(ids(),['award0','award1']);
assert.equal(click(first),true);step();assert.deepEqual(ids(),['award2','award3','award4']);assert.equal(active().node.skip.hidden,false);
assert.equal(click(first),false,'old event cannot skip newer batch');
const blue=active().node;assert.equal(click(blue,'.delivery-skip'),true);step();assert.deepEqual(ids(),['award5']);assert.equal(api.load().pending.length,4);
step(4300);assert.deepEqual(ids(),['award6']);assert.equal(active().node.tag,'dialog');
active().node.button.click();step();assert.deepEqual(ids(),['award7']);active().node.button.click();step();assert.deepEqual(ids(),['award8']);active().node.button.click();step();assert.equal(active(),null);assert.equal(api.pending().length,0);
assert.equal(api.load().pending.length,0);assert.equal(state.minigameUnlocked.length,defs.length,'skip does not modify earned achievements');
state.settings.achievementRestorePopups=false;api.restore();step();assert.equal(active(),null);assert.equal(api.pending().length,0);
state.settings.achievementRestorePopups=true;state.settings.achievementPopups=[true,true,false,true,true];api.restore();step();click(active().node);step();assert.deepEqual(ids(),['award6'],'grade filters still work');for(let i=0;i<3;i++){active().node.button.click();step()}
state.settings.achievementPopups=[true,true,true,true,true];state.page='rotation';playing=true;for(const id of ['award2','award3','award4','award5','award7'])api.add(id,1);api.wake();step();assert.deepEqual(ids(),['award2','award3','award4']);assert.equal(active().node.skip.hidden,true);assert.equal(click(active().node),false);step(4300);assert.deepEqual(ids(),['award5']);step(4300);assert.equal(active(),null);playing=false;step(350);assert.deepEqual(ids(),['award7']);active().node.button.click();step();assert.equal(api.pending().length,0);
// Repeat totals are grouped once; newly added credit during a batch survives its dismissal.
state.page='settings';api.add('award2',3);api.add('award3',2);api.add('award4',1);api.wake();step();assert.deepEqual(Array.from(active().rows,r=>r.count),[3,2,1]);api.add('award2',1);click(active().node,'.delivery-skip');step();assert.deepEqual(ids(),['award2']);assert.equal(active().rows[0].count,1);click(active().node);step();assert.equal(api.pending().length,0);
console.log('PASS achievement restore: three-card Heroic batches, click/skip, auto-expiry, tier ordering, stale events, persistence, filters, passive gameplay, repeat counts');

// Manual celebration uses the same artwork and does not consume pending notifications or earn a second award.
state.page='vault';context.achievementBookModel={owner:state,mode:false,available:defs,earned:new Map(defs.slice(0,8).map(k=>[k.id,[{type:k.id}]]))};
const before=JSON.stringify(api.load()),count=state.minigameUnlocked.length;assert.equal(api.preview('award2'),false);assert.equal(api.preview('award8'),false);assert(api.preview('award7'));const replay=nodes.at(-1);assert(replay.open);assert.match(replay.innerHTML,/delivery-rays/);assert.match(replay.innerHTML,/Achievement earned/);assert.match(replay.innerHTML,/Award 7/);replay.button.click();assert.equal(replay.open,false);assert.equal(state.minigameUnlocked.length,count);assert.equal(JSON.stringify(api.load()),before);
console.log('PASS celebration preview uses shared ceremony, requires earned high grade, and leaves awards and queue untouched');
