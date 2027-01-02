'use strict';
const assert=require('node:assert/strict');global.window=global;
for(const f of ['gear-catalog','gear-item-icons','equipment-icons','reforge-data','echostone-talent-map','gear-loadouts'])require('../Companion Files/'+f+'.js');
const g=MIDIR_GEAR,p=g.normalize(),a=p.base,b=p.sets[0];a.arcana='sg';a.role='oath';b.name='Combat DPS';b.arcana='sg';b.role='dps';
const item=(type,name,slot,build=a,props={})=>{const i={...g.blankItem(type),name,...props};p.items.push(i);build.slots[slot]=i.id;return i;};
item('One-handed Axe','Nightbringer Raider Axe','main',a,{prefix:'Custom enchant',suffix:'Custom suffix',reforges:[{name:'Max HP',level:10}],murias:'Max HP +50'});
item('Headgear','Forest Ranger Hat','head',a,{reforges:[{name:'A very long custom reforge line with additional descriptive text',level:25}]});
item('Shield','Nightbringer Vanguard','off',a);
item('One-handed Axe','Soul Liberator Axe','main',b,{spiritLevel:100,reforges:[{name:'Max Damage',level:20}]});b.slots.head=null;
const one=g.showcaseData(p,'base'),two=g.showcaseData(p,b.id,null,true);
const ctx={measureText(t){return {width:[...String(t)].length*10};}};
for(const format of ['vertical','horizontal','square'])for(const sets of [[one],[one,two]]){
 const l=g.showcaseLayout(ctx,sets,format);assert(l.width>0&&l.height>0);assert(l.height>=l.usedHeight);assert(l.cw>=300);if(format==='horizontal')assert.equal(l.width/l.height,16/9);if(format==='square')assert.equal(l.width,l.height);if(format==='vertical')assert(l.height>l.width);
 for(const row of l.rows)for(const panel of row.cards)for(const c of panel)if(c&&!c.empty){assert(c.height<=row.height);for(const text of c.lines)assert(ctx.measureText(text).width<=l.cw-28+10);for(const text of c.nameLines)assert(ctx.measureText(text).width<=l.cw-88+10);}
 if(sets.length===2){assert(l.rows.some(r=>r.cards[0].some((c,n)=>c?.key==='head'&&r.cards[1][n]?.empty)));assert(l.rows.some(r=>r.cards[0].some((c,n)=>c?.key==='main'&&r.cards[1][n]?.key==='main')));}
}
g.selectSet(p,b.id);p.retained.head=null;const before=JSON.stringify(p);assert(g.showcaseData(p,'base',null,true).entries.some(c=>c.key==='head'));assert(!g.showcaseData(p,b.id,null,true).entries.some(c=>c.key==='head'));assert.equal(JSON.stringify(p),before);
const single=g.showcaseData(p,'base','main');for(const format of ['vertical','square','horizontal'])assert(g.showcaseLayout(ctx,[single],format).height>0);
assert.match(g.previewView(p),/Share set \(PNG\)/);
console.log('PASS layout ratios, measured wrapping, matching-slot comparison, missing equipment, retained slots, no active-set mutation, all item formats');

// Exercise dialog selection and download callbacks with DOM doubles.
const handlers=(target={})=>Object.assign(target,{events:{},addEventListener(n,fn){this.events[n]=fn;}});
let saved='',closed=false,filename='',dialogRef=null;
global.localStorage={getItem(){return saved;},setItem(k,v){saved=v;}};
global.URL={createObjectURL:()=> 'blob:test',revokeObjectURL(){}};
global.setTimeout=fn=>{fn();return 0;};
global.Image=class {width=32;height=32;async decode(){}};
const status={textContent:''},note={hidden:true},download={disabled:false};
const first={value:'base'},second={value:'',options:[{value:''},{value:'base'},{value:'set-1'}]},format={value:'square'};
const form=handlers({elements:{first,second,format},querySelector:()=>download});
const dialog=handlers({dataset:{},querySelector(q){return q==='form'?form:q==='[data-showcase-status]'?status:note;},showModal(){dialogRef=this;},close(){closed=true;this.events.close?.();},remove(){dialogRef=null;}});
const paint={...ctx,fillRect(){},strokeRect(){},fillText(){},drawImage(){}};
global.document={documentElement:{},querySelector:()=>null,body:{append(){}},createElement(tag){if(tag==='dialog')return dialog;if(tag==='canvas')return {getContext:()=>paint,toBlob(cb){cb(new Blob(['mock'],{type:'image/png'}));}};if(tag==='a')return {click(){filename=this.download;},remove(){}};throw Error(tag);}};
(async()=>{
 let focused=false;g.openShowcaseExport(p,'base',null,null,{focus(){focused=true;}});assert.equal(dialogRef,dialog);assert.match(dialog.innerHTML,/Horizontal · 16:9/);assert.match(dialog.innerHTML,/Compare with/);assert(second.options[1].disabled);
 second.value='set-1';form.events.change();assert.equal(note.hidden,false);await form.events.submit({preventDefault(){}});assert(closed&&focused);assert.equal(saved,'square');assert.match(filename,/-vs-.*-square\.png$/);console.log('PASS export dialog options, compare selection, preference and download callback');
})().catch(e=>{console.error(e);process.exitCode=1;});
