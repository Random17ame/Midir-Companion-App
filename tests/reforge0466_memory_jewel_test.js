'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('../Companion Files/content-movement.js');
const storage=new Map(),handlers=new Map(),events=new Map();let selection={},rng=.5,blocked=null;
const roots={};function dom(id){return roots[id]??=( {innerHTML:'',querySelector(q){return {addEventListener:(event,fn)=>handlers.set(id+q+':'+event,fn),focus(){}}},querySelectorAll(q){const x=selection[q];return x?[{dataset:x,addEventListener:(event,fn)=>handlers.set(id+q+':'+event,fn)}]:[]}});}
const math=Object.create(Math);math.random=()=>rng;
const cx={window:{MIDIR_CONTENT_MOVEMENT:global.MIDIR_CONTENT_MOVEMENT,MIDIR_ICON_URL:x=>x,addEventListener(){}},document:{querySelector:q=>dom(q.slice(1)),getElementById:id=>dom(id),addEventListener:(event,fn)=>events.set(event,fn)},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(k===blocked)throw Error('storage blocked');storage.set(k,v)}},Math:math,JSON,Date,console,performance:{now:()=>0},navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},Image:function(){}};
vm.createContext(cx);for(const file of ['reforge-data.js','reforge-simulator.js','erg-simulator.js','special-upgrade.js','vertrag-survival.js'])vm.runInContext(fs.readFileSync(__dirname+'/../Companion Files/'+file,'utf8'),cx);
const R=cx.window.MIDIR_REFORGE,E=cx.window.MIDIR_ERG,S=cx.window.MIDIR_SPECIAL_UPGRADE,V=cx.window.MIDIR_VERTRAG;
const click=(id,q)=>handlers.get(id+q+':click')(),buy=(id='muriasRefine')=>events.get('click')({target:{closest:q=>q==='[data-vt]'?{dataset:{vt:'buy:'+id}}:null},preventDefault(){}});

const id='reforge-sim-root',html=()=>dom(id).innerHTML,has=x=>html().includes('id="'+x+'"'),data=()=>R.getState(),clone=x=>JSON.parse(JSON.stringify(x));
R.render();for(const x of ['reforge-switch-tool','murias-switch-water','reforge-memory','murias-select-roll'])A(!has(x),x);
A(has('reforge-roll'));A(has('murias-bless'));A.equal((html().match(/class="reforge-blessing-lines"/g)||[]).length,1);A.equal((html().match(/class="reforge-combined"/g)||[]).length,0);A(html().includes('reforge-results reforge-combined'));
R.addDazzlingTools(1);R.addGoldenMurias(1);R.addMemoryJewels(2);R.addMuriasSelectionScrolls(1);R.render();
for(const x of ['reforge-switch-tool','murias-switch-water','reforge-memory','murias-select-roll'])A(has(x),x);
A(!R.startReforgeChoice());rng=.45;click(id,'#reforge-roll');A.equal(data().results.length,3);A.equal((html().match(/id="reforge-save-item"/g)||[]).length,1);R.bless();const old=clone(data().results),blessing=clone(data().muriasWater);
click(id,'#reforge-switch-tool');A.equal(data().toolMode,'dazzling');rng=.79;click(id,'#reforge-memory');A.equal(R.getMemoryJewels(),1);A.equal(R.getDazzlingTools(),0);A(!has('reforge-switch-tool'));A(!has('reforge-save-item'));A(!has('murias-select-roll'));A.deepEqual(clone(data().results),old);A.deepEqual(clone(data().muriasWater),blessing);const next=clone(data().reforgeCandidate);A.equal(next.length,3);A.notDeepEqual(next,old);A(!R.bless());A(!R.cleanse());A(!R.startMuriasChoice());A(!R.startReforgeChoice());
const pending=clone(R.exportState());R.importState(pending);R.render();A(has('reforge-keep-old'));A(has('reforge-keep-new'));A.deepEqual(clone(data().reforgeCandidate),next);
blocked='midir-reforge-sandbox-v1';A(!R.chooseReforge(true));A.deepEqual(clone(data().reforgeCandidate),next);blocked=null;
click(id,'#reforge-keep-old');A.deepEqual(clone(data().results),old);A.equal(data().reforgeCandidate,null);
blocked='midir-reforge-sandbox-v1';A(!R.startReforgeChoice());A.equal(R.getMemoryJewels(),1);A.deepEqual(clone(data().results),old);blocked=null;
rng=.8;A(R.startReforgeChoice());const newer=clone(data().reforgeCandidate);A.equal(R.getMemoryJewels(),0);click(id,'#reforge-keep-new');A.deepEqual(clone(data().results),newer);A.deepEqual(clone(data().muriasWater),blessing);A(!has('reforge-memory'));A(has('murias-select-roll'));A(has('reforge-save-item'));
R.importState({});R.render();A.equal(R.getMemoryJewels(),0);A(!has('murias-switch-water'));
console.log('PASS unified panel, stock-conditional switches and Memory buttons, single Save, Memory Jewel whole-roll selection, Dazzling cost, persistence and rollback, unchanged blessings and legacy saves');
// Exercise both existing shops' real event handlers, including failed ledger writes.
cx.document.querySelector=q=>q==='#reforge-sim-root'?dom(id):null;
cx.document.querySelectorAll=()=>[];
cx.document.getElementById=id=>id==='reforge-sim-root'?dom(id):null;
vm.runInContext(fs.readFileSync(__dirname+'/../Companion Files/as-chicken-invaders.js','utf8'),cx);
const AS=cx.window.MIDIR_AS_INVADERS;AS.bind();const asClick=events.get('click'),buyAS=()=>asClick({target:{closest:q=>q==='.asci-wrap'?{}:q==='[data-asci-buy]'?{dataset:{asciBuy:'memoryJewel'}}:null}});
AS.importState({...AS.exportState(),chunks:40});buyAS();A.equal(AS.exportState().chunks,22);A.equal(R.getMemoryJewels(),1);buyAS();A.equal(AS.exportState().chunks,4);A.equal(R.getMemoryJewels(),2);buyAS();A.equal(R.getMemoryJewels(),2);
AS.importState({...AS.exportState(),chunks:40});blocked='midir-reforge-sandbox-v1';buyAS();blocked=null;A.equal(AS.exportState().chunks,40);A.equal(R.getMemoryJewels(),2);
vm.runInContext(fs.readFileSync(__dirname+'/../Companion Files/theta-rhythm.js','utf8'),cx);
const T=cx.window.MIDIR_THETA,buyTheta=()=>events.get('click')({target:{closest:q=>q==='[data-theta]'?{dataset:{theta:'exchange:memoryJewel'}}:null}});
T.importState({...T.exportState(),credits:1000});buyTheta();A.equal(T.exportState().credits,550);A.equal(R.getMemoryJewels(),3);buyTheta();A.equal(T.exportState().credits,100);A.equal(R.getMemoryJewels(),4);buyTheta();A.equal(R.getMemoryJewels(),4);
T.importState({...T.exportState(),credits:1000});blocked='midir-reforge-sandbox-v1';buyTheta();blocked=null;A.equal(T.exportState().credits,1000);A.equal(R.getMemoryJewels(),4);
console.log('PASS Crom Bás Invaders and Theta Containment repeatable purchases, insufficient balances and grant-failure refunds');
