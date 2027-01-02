'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),app=read('Companion Files/app.js'),css=read('Companion Files/styles.css');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const cx={window:{},esc,personalLabel:esc,personalTimingClock:t=>String(t)+'s',runComparisonOptions:m=>m.attempts.map((a,i)=>({a,i})).filter(x=>x.i!==m.selected&&x.a.group==='g1'),Date};
vm.runInNewContext(read('Companion Files/rotation-skill-icons.js'),cx);
vm.runInNewContext(read('Companion Files/gear-item-icons.js'),cx);
vm.runInNewContext(read('Companion Files/icon-packed-data.js'),cx);
vm.runInNewContext(read('Companion Files/icon-packed.js'),cx);
vm.runInNewContext(app.slice(app.indexOf('const ARCANA_NAV='),app.indexOf('referencePage=function(){return arcanaNavigationMarkup'))+';this.nav=arcanaNavigationMarkup;this.entries=ARCANA_NAV;',cx);
const nav=cx.nav('ev');assert.equal((nav.match(/data-arcana-tab=/g)||[]).length,10);assert.equal((nav.match(/aria-pressed="true"/g)||[]).length,1);assert.match(nav,/data-arcana-tab="ev" aria-pressed="true"/);assert.match(nav,/data-frames="4"/);assert(nav.includes(cx.window.MIDIR_ICON_URL('assets/icons/utility/holy-water-of-murias-user.png')));assert(nav.includes(cx.window.MIDIR_ICON_URL('assets/reforging-tool-user.png')));assert.doesNotMatch(nav,/<select/);
for(const row of cx.entries){assert(cx.window.MIDIR_ROTATION_ICONS[row[2]],row[2]);for(const asset of row.slice(4))assert(fs.existsSync(path.join(root,'Companion Files',asset))||cx.window.MIDIR_ICON_URL(asset)!==asset,asset);}
assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('repeat(5,minmax(0,1fr))'));assert(css.includes('repeat(10,minmax(0,1fr))'));
vm.runInNewContext(app.slice(app.indexOf('function personalPickerOptions('),app.indexOf('function runComparisonWindowLabel('))+';this.groups=personalPickerGroups;this.body=personalPickerBody;this.trigger=personalPickerTrigger;',cx);
const entry=(id,clear,attempt,group='g1')=>({reportId:id,sessionName:'Report '+id,sessionDate:Number(id.replace(/\D/g,'')),encounterName:'Boss '+group,attempt,clear,group,duration:90});
const m={selected:0,compareWith:1,attempts:[entry('r20',true,2),entry('r20',false,1),entry('r19',true,1,'g2'),...Array.from({length:18},(_,i)=>entry('r'+(i+1),false,1))]};
const groups=cx.groups(m.attempts.map((a,i)=>({a,i})));assert.equal(groups.length,20);assert.equal(groups[0].id,'r20');assert.equal(groups[0].items.length,2);
let html=cx.body(m,{mode:'primary',session:null,page:0});assert.match(html,/Choose session/);assert.match(html,/1 Clears/);assert.match(html,/1 Not cleared/);assert.equal((html.match(/data-picker-session=/g)||[]).length,12);assert.doesNotMatch(html,/data-picker-session="r1"/);
html=cx.body(m,{mode:'primary',session:'r20',page:0});assert.match(html,/Choose encounter/);assert.match(html,/is-clear.*data-picker-index="0"/);assert.match(html,/is-attempt.*data-picker-index="1"/);assert.equal((html.match(/data-picker-index=/g)||[]).length,2);assert.match(html,/aria-pressed="true"/);
html=cx.body(m,{mode:'comparison',session:'r20',page:0});assert.doesNotMatch(html,/data-picker-index="0"/);assert.match(html,/data-picker-index="1"/);
assert.match(cx.trigger(m,'primary'),/Report r20/);assert.match(cx.trigger(m,'primary'),/Clear/);assert.doesNotMatch(cx.trigger(m,'primary'),/<select/);
assert.match(read('index.html'),/data-page="content">Brí Leith Training/);
console.log('PASS all ten icon tabs and animation assets, responsive and reduced-motion CSS, session grouping/paging, result colors, same-session comparison filtering, and renamed training route.');
// Exercise the actual dialog controller, including session paging, selected report
// scoping, comparison compatibility, cancellation and invalid selection rejection.
const controller={...cx,m,personalTiming:m,personalTimingValid:()=>true,personalPickerOptions:cx.personalPickerOptions,personalPickerGroups:cx.groups,personalPickerBody:cx.body,personalTimingRefresh(){this.refreshes=(this.refreshes||0)+1;}};
m.status='ready';m.view='comparison';let selected=-1,refreshes=0;
const dlg={open:false,innerHTML:'',querySelector:()=>({focus(){}}),showModal(){this.open=true;},close(){this.open=false;}};
controller.$=id=>id==='personal-record-picker'?dlg:null;controller.personalTimingSelect=i=>{selected=i;};controller.personalTimingRefresh=()=>{refreshes++;};
vm.runInNewContext(app.slice(app.indexOf('function personalPickerAction('),app.indexOf("document.addEventListener('click',e=>{const pick="))+';this.action=personalPickerAction;',controller);
const act=(personalPicker,attrs={})=>controller.action({dataset:{personalPicker,...attrs}});
act('open',{pickerMode:'primary'});assert(dlg.open);assert.match(dlg.innerHTML,/Choose session/);
act('next');assert.equal(m.picker.page,1);act('previous');assert.equal(m.picker.page,0);
act('session',{pickerSession:'r20'});assert.match(dlg.innerHTML,/Choose encounter/);act('encounter',{pickerIndex:'2'});assert.equal(selected,-1);assert(dlg.open);
act('encounter',{pickerIndex:'1'});assert.equal(selected,1);assert(!dlg.open);
act('open',{pickerMode:'comparison'});act('session',{pickerSession:'r20'});act('encounter',{pickerIndex:'0'});assert(dlg.open);act('encounter',{pickerIndex:'1'});assert.equal(m.compareWith,1);assert.equal(refreshes,1);assert(!dlg.open);
act('open',{pickerMode:'comparison'});act('none');assert.equal(m.compareWith,null);assert.equal(refreshes,2);assert(!dlg.open);
act('open',{pickerMode:'primary'});act('close');assert(!dlg.open);assert.equal(selected,1);
console.log('PASS native-dialog controller actions, paging, invalid cross-session selection, compatible comparison and cancel.');
