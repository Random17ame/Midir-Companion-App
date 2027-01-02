'use strict';
const assert=require('node:assert/strict');
global.window=global;
for(const f of ['gear-catalog','reforge-data','echostone-talent-map','gear-loadouts'])require('../Companion Files/'+f+'.js');
const g=MIDIR_GEAR;
const options=[{value:'Unknown',label:'Unknown'},{value:'Allegro',label:'Allegro · +3'},{value:'Solo',label:'Solo · +2 Music Buff Effect'},{value:'Sonata',label:'Sonata · +4-6'},{value:'__custom__',label:'Custom override'}];
assert.deepEqual(g.equipmentMatches(options,'so').map(x=>x.value),['Solo','Sonata']);
assert.equal(g.equipmentMatches(options,'SONATA')[0].value,'Sonata');
assert.equal(g.equipmentMatches(options,'music buff')[0].value,'Solo');
assert.equal(g.equipmentMatches(options,'custom')[0].value,'__custom__');
assert.deepEqual(g.equipmentMatches(options,''),options);
assert.equal(g.equipmentMatches(options,'zzzz').length,0);
assert(g.searchableEquipmentField('catalogName'));assert(g.searchableEquipmentField('reforge-0'));assert(g.searchableEquipmentField('prefix'));assert(!g.searchableEquipmentField('level-0'));assert(!g.searchableEquipmentField('suffix-roll-0'));
// Instrumented DOM for production enhancer, including dropdown click, type-ahead,
// Tab/Enter acceptance, arrow navigation, cancellation, and underlying form value.
class El{
 constructor(tag,doc){this.tagName=tag.toUpperCase();this.ownerDocument=doc;this.children=[];this.dataset={};this.attrs={};this.listeners={};this.hidden=false;this.value='';this.isConnected=true;this.offsetTop=0;this.offsetHeight=24;this.clientHeight=100;this.scrollTop=0;}
 append(...nodes){this.children.push(...nodes);for(const n of nodes)n.parent=this;}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 after(n){this.wrapper=n;}
 setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k]??null;}removeAttribute(k){delete this.attrs[k];}
 addEventListener(k,fn){(this.listeners[k]||=[]).push(fn);}
 emit(k,o={}){const e={target:this,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;},...o};for(const fn of this.listeners[k]||[])fn(e);return e;}
 dispatchEvent(e){this.emit(e.type);return true;}
 closest(n){if(n==='.gear-field')return {querySelector(){return {textContent:'Prefix enchant'}}};if(n==='[data-gear-option]'&&this.dataset.gearOption!==undefined)return this;return null;}
 focus(){this.emit('focus');} select(){this.selection=[0,this.value.length];}
 setSelectionRange(a,b){this.selection=[a,b];}
}
const doc={createElement:t=>new El(t,doc)},sel=new El('select',doc);
sel.name='prefix';sel.options=options.map(o=>({value:o.value,textContent:o.label}));sel.value='Unknown';Object.defineProperty(sel,'selectedOptions',{get(){return sel.options.filter(o=>o.value===sel.value)}});
const root={querySelectorAll:()=>[sel]};let changes=0;sel.addEventListener('change',()=>changes++);
g.enhanceEquipmentSelects(root);assert(sel.hidden);assert.equal(sel.tabIndex,-1);
const [field,list]=sel.wrapper.children,[input,arrow]=field.children;
assert.equal(input.value,'Unknown');assert.equal(input.getAttribute('role'),'combobox');assert.equal(list.hidden,true);
input.focus();input.value='so';input.emit('input',{inputType:'insertText'});assert.equal(input.value,'solo · +2 Music Buff Effect');assert.deepEqual(input.selection,[2,input.value.length]);assert.equal(list.children.length,2);
const tab=input.emit('keydown',{key:'Tab'});assert(!tab.prevented);assert.equal(sel.value,'Solo');assert.equal(changes,1);assert(list.hidden);
arrow.emit('click');assert.equal(list.children.length,options.length);assert.equal(input.getAttribute('aria-expanded'),'true');list.emit('click',{target:list.children[1]});assert.equal(sel.value,'Allegro');assert.equal(changes,2);
input.value='so';input.emit('input',{inputType:'insertText'});input.emit('keydown',{key:'ArrowDown'});assert.equal(list.children[1].getAttribute('aria-selected'),'true');assert(input.emit('keydown',{key:'Enter'}).prevented);assert.equal(sel.value,'Sonata');
input.value='sol';input.emit('input',{inputType:'insertText'});const escape=input.emit('keydown',{key:'Escape'});assert(escape.prevented&&escape.stopped);assert.equal(sel.value,'Sonata');assert(list.hidden);
input.value='custom';input.emit('input',{inputType:'insertText'});input.emit('keydown',{key:'Tab'});assert.equal(sel.value,'__custom__');
input.value='al';input.emit('input',{inputType:'insertText'});const backwards=input.emit('keydown',{key:'Tab',shiftKey:true});assert(!backwards.prevented);assert.equal(sel.value,'__custom__');
input.value='zzzz';input.emit('input',{inputType:'insertText'});assert(list.children[0].textContent.startsWith('No matches'));input.emit('keydown',{key:'Tab'});assert.equal(sel.value,'__custom__');
input.value='al';input.emit('input',{inputType:'insertText'});input.emit('blur');assert(list.hidden);assert.equal(sel.value,'__custom__');
g.enhanceEquipmentSelects(root);assert.equal(sel.wrapper.children[0],field);
console.log('PASS ranked typeahead, inline completion, native value synchronization, Tab, dropdown, keyboard controls, custom selection, unmatched and cancelled search');
