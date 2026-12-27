'use strict';
const A=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const source=fs.readFileSync(__dirname+'/../Companion Files/reforge-simulator.js','utf8');
const stored=new Map(),listeners=new Map();
const node={innerHTML:'',querySelector(q){return {addEventListener(event,fn){listeners.set(q+':'+event,fn)},focus(){}}},querySelectorAll(q){if(q==='[data-reforge-withdraw]')return [{dataset:{reforgeWithdraw:'item-1'},addEventListener(event,fn){listeners.set(q+':'+event,fn)}}];return []}};
const cx={window:{MIDIR_ICON_URL:x=>x},document:{querySelector:()=>node},localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},console,Math,JSON,Date};vm.createContext(cx);vm.runInContext(source,cx);
const R=cx.window.MIDIR_REFORGE,click=q=>listeners.get(q+':click')();R.render();
A.equal(R.muriasEffects.length,40);let n=0;
for(const e of R.muriasEffects){for(let v=1;v<=e.max;v++,n++){const x=R.rollMurias(()=> (n+.5)/R.muriasOutcomes);A.equal(x.id,e.id);A.equal(x.value,v);}}
A.equal(n,R.muriasOutcomes);A.equal(R.muriasEffects.find(x=>x.name==='Max HP').max,500);A.equal(R.muriasEffects.find(x=>x.name==='Music Buff Effect').max,1);
A(node.innerHTML.includes('>Bless</button>'));click('#murias-bless');let blessed=R.getState().muriasWater;A(blessed);A.equal(R.getState().attempts,0);A.equal(R.getState().muriasAttempts,1);A(node.innerHTML.includes('Untradeable'));
click('#reforge-save-item');A(!node.innerHTML.includes('id="reforge-to-auction"'));click('#reforge-to-auction');A.equal(R.getState().chest.length,0);click('#reforge-to-chest');A.equal(R.getState().chest.length,1);A.equal(R.getState().chest[0].muriasWater.id,blessed.id);A.equal(R.getState().muriasWater,null);
click('[data-reforge-withdraw]');A.equal(R.getState().activeErgItem.category,'Hat');A.equal(R.getState().muriasWater.id,blessed.id);click('#murias-cleanse');A.equal(R.getState().muriasWater,null);
const backup=R.exportState();R.importState(backup);A.equal(R.getState().muriasWater,null);R.render();click('#reforge-to-chest');A.equal(R.getState().chest[0].category,'Hat');A.equal(R.getState().chest[0].muriasWater,null);
R.importState({...R.exportState(),category:'Echostone'});A.equal(R.bless(),false);
R.importState({category:'Weapon',weapon:'Staff',results:[{name:'Magic Attack',value:12}],activeErgItem:{id:'old',name:'Staff',category:'Weapon',subtype:'Staff',erg:{route:'S',level:50},specialUpgrade:{step:8},lines:[]}});A(R.bless());R.render();click('#reforge-to-chest');let item=R.getState().chest[0];A.equal(item.erg.level,50);A.equal(item.specialUpgrade.step,8);A.equal(item.lines[0].value,12);A(item.muriasWater);
console.log('PASS all '+n+' individual Murias outcomes, independent equipment effect, chest/backup/cleansing, no auction, no Echostone blessing and upgrade preservation');
